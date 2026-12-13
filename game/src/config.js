// config.js — every tunable table for Tide Ledger: species, spots, phases, bait and gear.
// Pure data, no DOM, so node tests can import the same tables the game plays with.

export const TARGET_COINS = 420;
export const TOTAL_CASTS = 18;
export const START_COINS = 40;

export const PHASES = [
  { id: 'golden', name: 'Golden Hour', sky: ['#ffd98a', '#ff9e64', '#c65d7b'], water: ['#e8875a', '#7a4a63', '#2e2a4a'], sun: '#fff3c4', sunY: 0.52, dark: 0 },
  { id: 'dusk', name: 'Dusk', sky: ['#f7a56b', '#b84a6e', '#3d2b5c'], water: ['#a24e68', '#4a2f5e', '#1c1a3a'], sun: '#ffd9a0', sunY: 0.72, dark: 0.45 },
  { id: 'night', name: 'Lantern Night', sky: ['#2b3a6e', '#1b2450', '#0b102e'], water: ['#27356b', '#141c44', '#070b24'], sun: '#f4ecd8', sunY: 0.3, dark: 1 },
];

export function phaseForCast(castIndex) {
  const third = Math.ceil(TOTAL_CASTS / 3);
  return PHASES[Math.min(2, Math.floor(castIndex / third))];
}

export const SPOTS = [
  { id: 'jetty', name: 'The Jetty', tag: 'shallow', risk: 0.04, desc: 'Safe water, small fish, steady coins.', far: 0.82 },
  { id: 'mangrove', name: 'Mangrove Bend', tag: 'mangrove', risk: 0.12, desc: 'Roots hide jacks — and snag lines.', far: 1.0 },
  { id: 'channel', name: 'Deep Channel', tag: 'deep', risk: 0.2, desc: 'Strong current, giants, snapped lines.', far: 1.14 },
];

export const BAITS = [
  { id: 'worm', name: 'River Worm', cost: 0, rarity: 0, desc: 'Free. Honest.' },
  { id: 'prawn', name: 'Prawn', cost: 6, rarity: 0.55, desc: '6 coins a cast. Tempts hunters.' },
  { id: 'glow', name: 'Glow Lure', cost: 14, rarity: 1.15, desc: '14 coins a cast. Night magic.' },
];

// shape: body depth, tail fork, snout point, fin size — fish-art.js turns these into silhouettes.
export const SPECIES = [
  { id: 'mudskipper', name: 'Mudskipper', rarity: 'Common', base: 9, kg: [0.1, 0.4], strength: 0.25, tags: { shallow: 3, mangrove: 1.4, deep: 0.2 }, phases: { golden: 1.6, dusk: 1, night: 0.4 }, shape: { depth: 0.34, tail: 0.3, snout: 0.2, fin: 0.9 }, colors: ['#8a7a52', '#5e5136', '#c9b47e'], pattern: 'spots' },
  { id: 'archer', name: 'Archerfish', rarity: 'Common', base: 16, kg: [0.3, 0.9], strength: 0.4, tags: { shallow: 2.2, mangrove: 2, deep: 0.4 }, phases: { golden: 1.8, dusk: 1, night: 0.3 }, shape: { depth: 0.52, tail: 0.45, snout: 0.85, fin: 0.5 }, colors: ['#cfd6cf', '#7d8b84', '#2e3a36'], pattern: 'bands' },
  { id: 'bream', name: 'Silver Bream', rarity: 'Common', base: 22, kg: [0.5, 1.6], strength: 0.55, tags: { shallow: 2.6, mangrove: 1.2, deep: 0.7 }, phases: { golden: 1.5, dusk: 1.2, night: 0.6 }, shape: { depth: 0.62, tail: 0.6, snout: 0.35, fin: 0.6 }, colors: ['#dfe7ea', '#93a8b4', '#4d6472'], pattern: 'sheen' },
  { id: 'catfish', name: 'Eel Catfish', rarity: 'Uncommon', base: 34, kg: [1.2, 3.4], strength: 0.8, tags: { shallow: 0.8, mangrove: 1.8, deep: 1.4 }, phases: { golden: 0.5, dusk: 1.3, night: 1.9 }, shape: { depth: 0.4, tail: 0.25, snout: 0.5, fin: 0.35 }, colors: ['#5a5e6e', '#33364a', '#9aa0b8'], pattern: 'whiskers' },
  { id: 'jack', name: 'Mangrove Jack', rarity: 'Uncommon', base: 48, kg: [1.5, 4.2], strength: 1.05, tags: { shallow: 0.5, mangrove: 3, deep: 0.9 }, phases: { golden: 0.9, dusk: 1.6, night: 1.1 }, shape: { depth: 0.55, tail: 0.55, snout: 0.55, fin: 0.8 }, colors: ['#c96a4a', '#8c3d2c', '#f2c184'], pattern: 'sheen' },
  { id: 'threadfin', name: 'Threadfin', rarity: 'Rare', base: 72, kg: [2, 5.5], strength: 1.15, tags: { shallow: 0.4, mangrove: 1.2, deep: 2.2 }, phases: { golden: 1.2, dusk: 1.4, night: 0.7 }, shape: { depth: 0.48, tail: 0.95, snout: 0.7, fin: 1.3 }, colors: ['#e8d9a8', '#b39b5e', '#6e5a33'], pattern: 'threads' },
  { id: 'cod', name: 'Estuary Cod', rarity: 'Rare', base: 88, kg: [3, 8], strength: 1.35, tags: { shallow: 0.2, mangrove: 1.6, deep: 2 }, phases: { golden: 0.4, dusk: 1.2, night: 1.8 }, shape: { depth: 0.66, tail: 0.35, snout: 0.3, fin: 0.7 }, colors: ['#7a6a4e', '#4c3f2a', '#d8c49a'], pattern: 'spots' },
  { id: 'snapper', name: 'Golden Snapper', rarity: 'Rare', base: 105, kg: [2.5, 6.5], strength: 1.25, tags: { shallow: 0.3, mangrove: 1, deep: 2.6 }, phases: { golden: 1.6, dusk: 1.1, night: 0.5 }, shape: { depth: 0.47, tail: 0.7, snout: 0.5, fin: 0.9 }, colors: ['#f2b64f', '#c47a26', '#ffe3a1'], pattern: 'sheen' },
  { id: 'trevally', name: 'Giant Trevally', rarity: 'Epic', base: 150, kg: [6, 16], strength: 1.7, tags: { shallow: 0.1, mangrove: 0.6, deep: 3 }, phases: { golden: 1, dusk: 1.5, night: 0.8 }, shape: { depth: 0.6, tail: 1, snout: 0.45, fin: 1.1 }, colors: ['#9fb4c4', '#5a7186', '#e8f2f8'], pattern: 'bands' },
  { id: 'barra', name: 'Barramundi', rarity: 'Epic', base: 175, kg: [5, 14], strength: 1.55, tags: { shallow: 0.2, mangrove: 2.2, deep: 1.8 }, phases: { golden: 0.7, dusk: 1.7, night: 1.2 }, shape: { depth: 0.33, tail: 0.6, snout: 0.9, fin: 0.7 }, colors: ['#c8d4c2', '#7e937f', '#3f5548'], pattern: 'sheen' },
  { id: 'eel', name: 'Lantern Eel', rarity: 'Legendary', base: 320, kg: [4, 9], strength: 1.9, tags: { shallow: 0.05, mangrove: 1.4, deep: 2.4 }, phases: { golden: 0.05, dusk: 0.5, night: 3.2 }, shape: { depth: 0.3, tail: 0.2, snout: 0.65, fin: 0.4 }, colors: ['#3ee6c4', '#127a72', '#d8fff4'], pattern: 'glow' },
];

export const GEAR = {
  rod: { name: 'Rod', levels: ['Bamboo Rod', 'Glass Rod', 'Carbon Rod', 'Tide Rod'], prices: [0, 60, 140, 260], desc: 'Farther casts.' },
  line: { name: 'Line', levels: ['Twine', 'Nylon', 'Braided', 'Spider Silk'], prices: [0, 50, 120, 220], desc: 'Tension headroom.' },
  baitkit: { name: 'Bait Kit', levels: ['Tin', 'Scented', 'Fermented', 'Moon Oil'], prices: [0, 45, 110, 200], desc: 'Rarer fish bite.' },
};

export const RARITY_COLORS = { Common: '#cfe3d8', Uncommon: '#7fe0a8', Rare: '#5ec8f2', Epic: '#c792ff', Legendary: '#ffd24f' };
