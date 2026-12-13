// Tests for Tide Ledger's pure logic: bite reading, the fight, odds, shop, determinism.
// Run: node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';

import { bobberAt, judgeStrike, planBite } from '../game/src/bite.js';
import { chargePower, landCast } from '../game/src/cast.js';
import { SPECIES, SPOTS } from '../game/src/config.js';
import { startFight, stepFight, tensionZone } from '../game/src/fight.js';
import { makeRng } from '../game/src/rng.js';
import { buyGear, createGame, dayTotal, makeCatch, recordCatch, speciesWeights, verdict } from '../game/src/state.js';

test('nibbles lie: striking a nibble or still water never hooks', () => {
  const rng = makeRng(7);
  const plan = planBite(rng, SPECIES[4]);
  assert.ok(plan.nibbles.length >= 1 && plan.nibbles.length <= 3);
  assert.equal(judgeStrike(plan, 0.1).hooked, false);
  assert.equal(judgeStrike(plan, plan.nibbles[0].at + 0.2).reason, 'nibble');
  assert.equal(bobberAt(plan, plan.nibbles[0].at + 0.2).kind, 'nibble');
});

test('the true dip hooks, and only inside its window', () => {
  const plan = planBite(makeRng(11), SPECIES[8]);
  assert.equal(bobberAt(plan, plan.trueAt + 0.2).kind, 'true');
  assert.ok(bobberAt(plan, plan.trueAt + 0.2).dip > 0.7, 'true dip is deeper than any nibble');
  assert.equal(judgeStrike(plan, plan.trueAt + 0.2).hooked, true);
  assert.equal(judgeStrike(plan, plan.trueAt + plan.window + 0.1).reason, 'too-late');
});

test('holding the reel through a run snaps the line', () => {
  const rng = makeRng(3);
  const fight = startFight(SPECIES[10], 0.9, 0); // Lantern Eel, twine line
  for (let i = 0; i < 60 * 30 && !fight.done; i++) stepFight(fight, 1 / 60, true, rng);
  assert.equal(fight.done, 'snapped');
});

test('never reeling lets the fish slip away slack', () => {
  const rng = makeRng(5);
  const fight = startFight(SPECIES[2], 0.7, 0);
  for (let i = 0; i < 60 * 30 && !fight.done; i++) stepFight(fight, 1 / 60, false, rng);
  assert.equal(fight.done, 'escaped');
});

test('reading the tension — reel in the green, ease on runs — lands the fish', () => {
  const rng = makeRng(9);
  const fight = startFight(SPECIES[4], 0.6, 1); // Mangrove Jack, nylon
  for (let i = 0; i < 60 * 60 && !fight.done; i++) {
    const reel = fight.running <= 0 && fight.tension < 72;
    stepFight(fight, 1 / 60, reel, rng);
  }
  assert.equal(fight.done, 'caught');
  assert.ok(['green', 'amber', 'slack', 'red'].includes(tensionZone(fight)));
});

test('spots and phases change the species table', () => {
  const share = (g, id) => {
    const weights = speciesWeights(g, 0.7);
    const total = weights.reduce((s, e) => s + e.weight, 0);
    return weights.find((e) => e.item.id === id).weight / total;
  };
  const jettyDay = createGame(makeRng(1));
  jettyDay.spotIndex = 0; jettyDay.castsUsed = 0;
  const channelNight = createGame(makeRng(1));
  channelNight.spotIndex = 2; channelNight.castsUsed = 15;
  assert.ok(share(jettyDay, 'mudskipper') > share(channelNight, 'mudskipper') * 5);
  assert.ok(share(channelNight, 'eel') > share(jettyDay, 'eel') * 20, 'the eel is a night fish');
  assert.ok(share(channelNight, 'trevally') > share(jettyDay, 'trevally'));
});

test('bait and distance pull rarer fish', () => {
  const plain = createGame(makeRng(1));
  plain.spotIndex = 2; plain.castsUsed = 8;
  const lured = createGame(makeRng(1));
  lured.spotIndex = 2; lured.castsUsed = 8; lured.baitIndex = 2; lured.gear.baitkit = 3;
  const rareShare = (g, d) => {
    const w = speciesWeights(g, d);
    const total = w.reduce((s, e) => s + e.weight, 0);
    return w.filter((e) => e.item.base >= 70).reduce((s, e) => s + e.weight, 0) / total;
  };
  assert.ok(rareShare(lured, 0.95) > rareShare(plain, 0.3) * 1.45, 'lure + distance measurably raises rare share');
});

test('shop: buying costs coins, levels up, and refuses what you cannot afford', () => {
  const g = createGame(makeRng(1));
  assert.equal(buyGear(g, 'rod').ok, false, 'start coins cannot buy a Glass Rod');
  g.coins = 500;
  const bought = buyGear(g, 'rod');
  assert.equal(bought.ok, true);
  assert.equal(g.gear.rod, 1);
  assert.equal(g.coins, 440);
  g.gear.rod = 3;
  assert.equal(buyGear(g, 'rod').ok, false, 'already the best');
});

test('a better rod casts farther; 45 degrees flies furthest', () => {
  const near = landCast(1, 45, 0, SPOTS[0]);
  const far = landCast(1, 45, 3, SPOTS[2]);
  assert.ok(far.distance01 > near.distance01);
  assert.ok(landCast(1, 45, 1, SPOTS[1]).distance01 > landCast(1, 25, 1, SPOTS[1]).distance01);
  assert.equal(chargePower(0), 0);
  assert.ok(chargePower(2) < chargePower(1), 'charge ping-pongs back down');
});

test('catches bank coins, fill the day log, and decide the verdict', () => {
  const g = createGame(makeRng(42));
  const caught = makeCatch(g, SPECIES[7]);
  assert.ok(caught.value > 0 && caught.kg >= SPECIES[7].kg[0]);
  recordCatch(g, caught);
  assert.equal(dayTotal(g), caught.value);
  assert.equal(verdict(g).won, false);
  g.coins = 999;
  assert.equal(verdict(g).won, true);
});

test('the same seed deals the same evening', () => {
  const deal = () => {
    const rng = makeRng(7);
    const g = createGame(rng);
    g.spotIndex = 1; g.castsUsed = 7;
    return Array.from({ length: 8 }, () => {
      const plan = planBite(rng, SPECIES[4]);
      return [plan.trueAt.toFixed(4), makeCatch(g, SPECIES[4]).value];
    });
  };
  assert.deepEqual(deal(), deal());
});
