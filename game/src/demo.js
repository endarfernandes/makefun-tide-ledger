// demo.js — screenshot staging (?shot=cover|bite|ledger|title&seed=7).
// Each shot builds a real game state with real catches and lets the real renderer draw it,
// frozen at the most readable moment. Nothing here is a mockup.

import { SPECIES } from './config.js';
import { planBite } from './bite.js';
import { startFight } from './fight.js';
import { createGame, recordCatch } from './state.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

// An evening already worth something: five catches in the log, coins banked, gear upgraded.
function eveningSoFar(rng) {
  const g = createGame(rng);
  g.spotIndex = 1; // Mangrove Bend
  g.baitIndex = 1; // Prawn
  g.gear = { rod: 1, line: 1, baitkit: 1 };
  g.castsUsed = 7; // dusk
  const landed = [
    { speciesId: 'bream', name: 'Silver Bream', rarity: 'Common', kg: 1.2, value: 26, phase: 'Golden Hour' },
    { speciesId: 'archer', name: 'Archerfish', rarity: 'Common', kg: 0.7, value: 19, phase: 'Golden Hour' },
    { speciesId: 'jack', name: 'Mangrove Jack', rarity: 'Uncommon', kg: 3.1, value: 58, phase: 'Golden Hour' },
    { speciesId: 'catfish', name: 'Eel Catfish', rarity: 'Uncommon', kg: 2.4, value: 41, phase: 'Dusk' },
    { speciesId: 'threadfin', name: 'Threadfin', rarity: 'Rare', kg: 4.2, value: 84, phase: 'Dusk' },
  ];
  for (const c of landed) recordCatch(g, c);
  g.coins -= 96; // bait + shop spending along the way
  g.time = 12.4;
  g.aimPower = 0; g.aimAngle = 45; g.charging = false;
  g.particles = []; g.ripples = [];
  return g;
}

function splashParticles(g, x, y, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n - 0.5) * 1.9;
    const speed = 90 + (i % 7) * 34;
    g.particles.push({
      x: x + Math.cos(a) * 30, y: y + 6 + (i % 3) * 8,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life: 0.7, max: 0.9, size: 2.6 + (i % 4), color: i % 3 ? '#eaf6ff' : '#ffd98a',
    });
  }
  g.ripples = [0, 1, 2].map((i) => ({ x, y: y + 34, r: 60 + i * 44, alpha: 0.55 - i * 0.16 }));
}

export function stageShot(shot, rng) {
  const g = eveningSoFar(rng);
  if (shot === 'title') {
    g.mode = 'title';
    g.castsUsed = 3; // late golden hour behind the title
    g.spotIndex = 1;
    return g;
  }
  if (shot === 'bite') {
    g.mode = 'waiting';
    const species = byId('jack');
    const plan = planBite(rng, species);
    g.cast = {
      bobberX: 812, species, plan,
      waitT: plan.trueAt + 0.32, // mid true-dip: rings wide, STRIKE up
      dip: 1, bobberKind: 'true', distance01: 0.68,
    };
    splashParticles(g, 812, 452, 12);
    return g;
  }
  if (shot === 'ledger') {
    g.mode = 'ledger';
    const species = byId('snapper');
    const caught = { speciesId: 'snapper', name: 'Golden Snapper', rarity: 'Rare', kg: 4.8, value: 118, phase: 'Dusk' };
    recordCatch(g, caught);
    g.lastSpecies = species;
    g.lastResult = { kind: 'catch', text: '' };
    g.message = 'Golden Snapper! The shopkeeper nods at the log.';
    return g;
  }
  // cover: mid-fight, a barramundi leaping on a taut line, log + coins + count in frame
  g.mode = 'fight';
  const species = byId('barra');
  const fight = startFight(species, 0.72, g.gear.line);
  fight.tension = 68; // in the green, line singing
  fight.stamina = 46;
  fight.distance = 38;
  fight.running = 0.6;
  g.cast = {
    bobberX: 760, species, fight, distance01: 0.72,
    fishX: 742, fishY: 404, fishAngle: -0.22, fishSize: 224,
  };
  splashParticles(g, 742, 452, 54);
  return g;
}
