// main.js — the evening's conductor: title, cast, read the bobber, fight, ledger, repeat.
// Owns the clock and the mode switches; every rule lives in the module named for it.

import { BAITS, SPOTS, SPECIES } from './config.js';
import { bobberAt, judgeStrike, planBite, STRIKE_TEXT } from './bite.js';
import { chargePower, landCast, WATER } from './cast.js';
import { stageShot } from './demo.js';
import { startFight, stepFight } from './fight.js';
import { attachInput } from './input.js';
import { drawScene, rodTip, STAGE } from './render.js';
import { makeRng } from './rng.js';
import { buyGear, createGame, eveningOver, makeCatch, payForBait, recordCatch, rollSpecies, spotOf } from './state.js';
import { buttonsFor, drawEnd, drawLedger, drawOverlays, drawPlayUi, drawTitle } from './ui.js';
import { isMuted, setMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

let g = shot ? stageShot(shot, makeRng(seed)) : freshGame();
let held = false;
let chargeStart = 0;
let reelTick = 0;

function freshGame() {
  const game = createGame(makeRng(seed));
  game.aimPower = 0;
  game.aimAngle = 45;
  game.charging = false;
  game.previewX = 800;
  game.particles = [];
  game.ripples = [];
  game.lastSpecies = null;
  return game;
}

function say(message) {
  g.message = message;
  if (status) status.textContent = message;
}

function splash(x, y, n = 22, color = '#eaf6ff') {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (g.rng.next() - 0.5) * 1.8;
    const speed = g.rng.range(70, 320);
    g.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life: g.rng.range(0.4, 0.9), max: 0.9, size: g.rng.range(2, 5),
      color: i % 4 ? color : '#ffd98a',
    });
  }
  g.ripples.push({ x, y: y + 4, r: 14, alpha: 0.6 });
}

function beginCast() {
  const paid = payForBait(g);
  if (!paid.ok) say('Not enough coins for that bait — River Worm it is.');
  const landed = landCast(g.aimPower, g.aimAngle, g.gear.rod, spotOf(g));
  g.castsUsed += 1;
  g.cast = {
    bobberX: landed.x, distance01: landed.distance01, flightT: 0,
    species: null, plan: null, waitT: 0, dip: 0, bobberKind: 'still', fight: null,
    fishX: landed.x, fishY: WATER.surface + 30, fishAngle: 0, fishSize: 200,
  };
  g.mode = 'casting';
  g.charging = false;
  sfx.cast();
}

function splashdown() {
  const c = g.cast;
  // Roots and current claim some casts before a fish ever sees the bait.
  if (g.rng.chance(spotOf(g).risk * (1 - c.distance01 * 0.4))) {
    g.lastSpecies = null;
    finishCast('snagged', `Snagged in the ${spotOf(g).name} roots. The line comes back empty.`);
    sfx.snap();
    return;
  }
  c.species = rollSpecies(g, c.distance01);
  c.plan = planBite(g.rng, c.species);
  c.waitT = 0;
  g.mode = 'waiting';
  splash(c.bobberX, WATER.surface + 24, 16);
  sfx.plip();
  say('');
}

function strike() {
  const c = g.cast;
  if (!c || g.mode !== 'waiting') return;
  const verdict = judgeStrike(c.plan, c.waitT);
  sfx.strike();
  if (!verdict.hooked) {
    g.lastSpecies = c.species;
    splash(c.bobberX, WATER.surface + 24, 20);
    finishCast(verdict.reason === 'too-late' ? 'missed' : 'scared', STRIKE_TEXT[verdict.reason]);
    return;
  }
  c.fight = startFight(c.species, c.distance01, g.gear.line);
  c.fishSize = 150 + Math.min(150, c.species.base * 0.55);
  g.mode = 'fight';
  splash(c.bobberX, WATER.surface + 24, 30);
  sfx.splash(true);
  say(`Hooked — ${c.species.name}!`);
}

function finishCast(kind, text) {
  g.lastResult = { kind, text };
  g.mode = 'ledger';
  held = false;
}

function landFish() {
  const c = g.cast;
  const caught = makeCatch(g, c.species);
  recordCatch(g, caught);
  g.lastSpecies = c.species;
  splash(430, WATER.surface + 20, 36);
  sfx.splash(true);
  sfx.coin();
  finishCast('catch', `${caught.name}, ${caught.kg} kg — +${caught.value} coins.`);
  say(finishText(caught));
}

function finishText(caught) {
  return caught.rarity === 'Legendary' ? 'THE LANTERN EEL! The whole river glows.'
    : caught.rarity === 'Epic' ? `${caught.name}! A story for the jetty.`
    : `${caught.name} in the log. +${caught.value} coins.`;
}

function nextCast() {
  if (eveningOver(g)) {
    g.mode = 'end';
    const won = g.coins >= 420;
    if (won) sfx.win(); else sfx.lose();
    return;
  }
  g.cast = null;
  g.mode = 'aim';
  say('');
}

function pressButton(id) {
  if (id.startsWith('spot')) { g.spotIndex = Number(id.slice(4)); sfx.plip(); return true; }
  if (id.startsWith('bait')) { g.baitIndex = Number(id.slice(4)); sfx.plip(); return true; }
  if (id.startsWith('buy-')) {
    const result = buyGear(g, id.slice(4));
    if (result.ok) { sfx.buy(); say(`${result.name} — yours. The next cast will feel it.`); }
    else { sfx.denied(); say(result.reason); }
    return true;
  }
  if (id === 'start') { g.mode = 'aim'; say(''); return true; }
  if (id === 'next') { nextCast(); return true; }
  if (id === 'restart') { g = freshGame(); g.mode = 'aim'; return true; }
  return false;
}

function onPress(point) {
  if (g.showHelp || g.paused) return;
  const button = buttonsFor(g).find((b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h);
  if (button && pressButton(button.id)) return;
  held = true;
  if (g.mode === 'aim') { g.charging = true; chargeStart = g.time; }
  else if (g.mode === 'waiting') strike();
}

function onRelease() {
  if (g.mode === 'aim' && g.charging) beginCast();
  held = false;
}

function onKey(code, down) {
  if (down && (code === 'KeyM')) { setMuted(!isMuted()); say(isMuted() ? 'Sound off.' : 'Sound on.'); return; }
  if (down && code === 'KeyH') { g.showHelp = !g.showHelp; return; }
  if (down && (code === 'KeyP' || code === 'Escape')) { g.paused = !g.paused; return; }
  if (g.showHelp || g.paused) return;
  if (down && ['Digit1', 'Digit2', 'Digit3'].includes(code) && (g.mode === 'aim' || g.mode === 'title' || g.mode === 'ledger')) {
    g.spotIndex = Number(code.slice(5)) - 1;
  }
  if (down && (code === 'KeyQ' || code === 'KeyE') && (g.mode === 'aim' || g.mode === 'ledger')) {
    g.baitIndex = (g.baitIndex + (code === 'KeyE' ? 1 : BAITS.length - 1)) % BAITS.length;
  }
  if (down && code === 'ArrowUp') g.aimAngle = Math.min(65, (g.aimAngle ?? 45) + 5);
  if (down && code === 'ArrowDown') g.aimAngle = Math.max(25, (g.aimAngle ?? 45) - 5);
  if (code === 'Space') {
    if (down) {
      held = true;
      if (g.mode === 'title') g.mode = 'aim';
      else if (g.mode === 'aim') { g.charging = true; chargeStart = g.time; }
      else if (g.mode === 'waiting') strike();
      else if (g.mode === 'ledger') nextCast();
      else if (g.mode === 'end') { g = freshGame(); g.mode = 'aim'; }
    } else onRelease();
  }
  if (down && code === 'Enter') {
    if (g.mode === 'title') g.mode = 'aim';
    else if (g.mode === 'ledger') nextCast();
    else if (g.mode === 'end') { g = freshGame(); g.mode = 'aim'; }
  }
}

attachInput(canvas, { press: onPress, release: onRelease, key: onKey });

function update(dt) {
  if (g.paused || g.showHelp || shot) return;
  g.time += dt;
  for (const p of g.particles) {
    p.life -= dt;
    p.vy += 620 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  g.particles = g.particles.filter((p) => p.life > 0);
  for (const r of g.ripples) { r.r += 46 * dt; r.alpha -= 0.5 * dt; }
  g.ripples = g.ripples.filter((r) => r.alpha > 0);

  if (g.mode === 'aim' && g.charging) {
    g.aimPower = chargePower(g.time - chargeStart);
    g.previewX = landCast(g.aimPower, g.aimAngle, g.gear.rod, spotOf(g)).x;
  }
  const c = g.cast;
  if (!c) return;
  if (g.mode === 'casting') {
    c.flightT += dt / 0.85;
    if (c.flightT >= 1) splashdown();
  } else if (g.mode === 'waiting') {
    const before = c.bobberKind;
    c.waitT += dt;
    const bob = bobberAt(c.plan, c.waitT);
    c.dip = bob.dip;
    c.bobberKind = bob.kind;
    if (bob.kind === 'nibble' && before !== 'nibble') sfx.nibble();
    if (bob.kind === 'true' && before !== 'true') { sfx.bite(); splash(c.bobberX, WATER.surface + 22, 14); }
    if (bob.kind === 'gone') {
      g.lastSpecies = c.species;
      finishCast('missed', STRIKE_TEXT['too-late']);
    }
  } else if (g.mode === 'fight' && c.fight) {
    const events = stepFight(c.fight, dt, held, g.rng);
    if (held) {
      reelTick -= dt;
      if (reelTick <= 0) { sfx.reel(); reelTick = 0.09; }
    }
    // The fish surges and leaps as the line shortens; near the jetty it breaks the surface.
    const near = 1 - c.fight.distance / 95;
    c.fishX = 452 + (1 - near) * 470;
    const leap = Math.max(0, Math.sin(g.time * 2.6)) * (c.fight.running > 0 ? 1 : 0.45);
    c.fishY = WATER.surface + 26 - leap * (70 + near * 90);
    c.fishAngle = -0.5 + leap * 0.75;
    if (leap > 0.92 && g.rng.chance(0.3)) splash(c.fishX, WATER.surface + 26, 10);
    for (const event of events) {
      if (event === 'run') { sfx.run(); splash(c.fishX, WATER.surface + 24, 18); say(`${c.species.name} runs — ease off!`); }
      if (event === 'caught') landFish();
      if (event === 'snapped') {
        g.lastSpecies = c.species;
        sfx.snap();
        finishCast('snapped', `The line snapped! A ${c.species.name} keeps the hook — buy stronger line.`);
      }
      if (event === 'escaped') {
        g.lastSpecies = c.species;
        finishCast('escaped', `Slack line — the ${c.species.name} slipped away. Keep tension in the green.`);
      }
    }
  }
}

function draw() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const scale = Math.min(w / STAGE.w, h / STAGE.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b102e';
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(scale, 0, 0, scale, (w - STAGE.w * scale) / 2, (h - STAGE.h * scale) / 2);
  drawScene(ctx, g);
  if (g.mode === 'title') drawTitle(ctx, g);
  else if (g.mode === 'ledger') drawLedger(ctx, g);
  else if (g.mode === 'end') drawEnd(ctx, g);
  else drawPlayUi(ctx, g);
  drawOverlays(ctx, g);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for finalist review / debugging; the game needs nothing from it.
window.tideLedger = { get state() { return g; }, species: SPECIES, spots: SPOTS };
