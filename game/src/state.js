// state.js — the evening's ledger: coins, casts, gear, catches, shop and win/lose.
// Pure logic, no DOM; the renderer only reads this, the input only asks it to change.

import { BAITS, GEAR, SPECIES, SPOTS, START_COINS, TARGET_COINS, TOTAL_CASTS, phaseForCast } from './config.js';
import { pickWeighted } from './rng.js';

export function createGame(rng) {
  return {
    rng,
    mode: 'title', // title | aim | casting | waiting | fight | ledger | end
    paused: false,
    showHelp: false,
    spotIndex: 1,
    baitIndex: 0,
    gear: { rod: 0, line: 0, baitkit: 0 },
    coins: START_COINS,
    castsUsed: 0,
    catches: [], // {speciesId, name, kg, value, rarity, phase}
    totalEarned: 0,
    message: '',
    lastCatch: null,
    lastResult: null, // {kind: 'catch'|'scared'|'missed'|'snapped'|'escaped'|'snagged', text}
    cast: null, // live cast/bite/fight objects, owned by cast.js, bite.js, fight.js
    time: 0,
  };
}

export const spotOf = (g) => SPOTS[g.spotIndex];
export const baitOf = (g) => BAITS[g.baitIndex];
export const phaseOf = (g) => phaseForCast(g.castsUsed);
export const castsLeft = (g) => TOTAL_CASTS - g.castsUsed;
export const dayTotal = (g) => g.catches.reduce((s, c) => s + c.value, 0);

// How strongly each species is drawn to this spot, phase, bait and cast distance.
// Rarity is priced in: a 320-coin eel is never as likely as a 9-coin mudskipper.
export function speciesWeights(g, distance01 = 0.6) {
  const spot = spotOf(g), phase = phaseOf(g), bait = baitOf(g);
  const lure = bait.rarity + g.gear.baitkit * 0.55 + distance01 * 0.8;
  return SPECIES.map((sp) => {
    const rarityPull = Math.pow(45 / sp.base, 1.35);
    const rareBoost = sp.base >= 70 ? 1 + lure * 1.6 : sp.base >= 34 ? 1 + lure * 0.6 : 1;
    return { item: sp, weight: rarityPull * (sp.tags[spot.tag] ?? 0.3) * (sp.phases[phase.id] ?? 0.5) * rareBoost };
  });
}

export function rollSpecies(g, distance01) {
  return pickWeighted(g.rng, speciesWeights(g, distance01));
}

// A landed fish: weight inside the species range, value scaled by size.
export function makeCatch(g, species) {
  const t = Math.pow(g.rng.next(), 1.4); // big ones are rare
  const kg = species.kg[0] + t * (species.kg[1] - species.kg[0]);
  const value = Math.max(2, Math.round(species.base * (0.55 + t * 1.15)));
  return { speciesId: species.id, name: species.name, rarity: species.rarity, kg: Math.round(kg * 10) / 10, value, phase: phaseOf(g).name };
}

export function recordCatch(g, caught) {
  g.catches.push(caught);
  g.coins += caught.value;
  g.totalEarned += caught.value;
  g.lastCatch = caught;
  return caught;
}

// Shop: one level at a time, paid from coins; returns a readable refusal instead of failing silently.
export function buyGear(g, key) {
  const item = GEAR[key];
  if (!item) return { ok: false, reason: 'No such gear.' };
  const level = g.gear[key];
  if (level >= item.levels.length - 1) return { ok: false, reason: `${item.name} is already the best.` };
  const price = item.prices[level + 1];
  if (g.coins < price) return { ok: false, reason: `Need ${price} coins for ${item.levels[level + 1]}.` };
  g.coins -= price;
  g.gear[key] = level + 1;
  return { ok: true, price, name: item.levels[level + 1] };
}

export function nextPrice(g, key) {
  const item = GEAR[key];
  return g.gear[key] >= item.levels.length - 1 ? null : item.prices[g.gear[key] + 1];
}

// Pay for the chosen bait when a cast is actually thrown.
export function payForBait(g) {
  const bait = baitOf(g);
  if (g.coins < bait.cost) { g.baitIndex = 0; return { ok: false, bait: BAITS[0] }; }
  g.coins -= bait.cost;
  return { ok: true, bait };
}

export function eveningOver(g) {
  return castsLeft(g) <= 0;
}

export function verdict(g) {
  const won = g.coins >= TARGET_COINS;
  return {
    won,
    headline: won ? 'THE LEDGER BALANCES' : 'THE LANTERNS BURN OUT',
    detail: won
      ? `${g.coins} coins — past the ${TARGET_COINS} target with ${g.catches.length} fish in the log.`
      : `${g.coins} of ${TARGET_COINS} coins. The river keeps the rest — cast again tomorrow.`,
  };
}
