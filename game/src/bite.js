// bite.js — reading the bobber: nibbles are lies, the deep dip is the strike window.
// Pure logic, no DOM. Striking on a nibble scares the fish; waiting too long loses it.

export const STRIKE_WINDOW = 0.95; // seconds the true bite stays strikeable

// A bite plan: 1–3 small nibble dips, then one deep true dip. Times in seconds from splashdown.
export function planBite(rng, species) {
  const nibbles = [];
  let t = rng.range(0.9, 1.8);
  const count = rng.int(1, 3);
  for (let i = 0; i < count; i++) {
    nibbles.push({ at: t, depth: rng.range(0.25, 0.5) });
    t += rng.range(0.8, 1.7);
  }
  // Shy, valuable fish take longer to commit.
  const trueAt = t + rng.range(0.5, 1.3) + Math.min(1.2, species.base / 220);
  return { nibbles, trueAt, window: STRIKE_WINDOW };
}

// What the bobber is doing right now: {kind: 'still'|'nibble'|'true'|'gone', dip: 0..1}
export function bobberAt(plan, elapsed) {
  if (elapsed >= plan.trueAt + plan.window) return { kind: 'gone', dip: 0 };
  if (elapsed >= plan.trueAt) {
    const into = elapsed - plan.trueAt;
    return { kind: 'true', dip: Math.min(1, 0.55 + into * 1.6) };
  }
  for (const n of plan.nibbles) {
    const d = elapsed - n.at;
    if (d >= 0 && d < 0.45) return { kind: 'nibble', dip: n.depth * Math.sin((d / 0.45) * Math.PI) };
  }
  return { kind: 'still', dip: 0 };
}

// Judge a strike: only the true dip hooks the fish.
export function judgeStrike(plan, elapsed) {
  const b = bobberAt(plan, elapsed);
  if (b.kind === 'true') return { hooked: true, reason: 'true-bite' };
  if (b.kind === 'gone') return { hooked: false, reason: 'too-late' };
  if (b.kind === 'nibble') return { hooked: false, reason: 'nibble' };
  return { hooked: false, reason: 'too-early' };
}

export const STRIKE_TEXT = {
  nibble: 'That was only a nibble — the fish bolted.',
  'too-early': 'Struck at still water. Nothing there yet.',
  'too-late': 'The dip came and went. Too slow.',
};
