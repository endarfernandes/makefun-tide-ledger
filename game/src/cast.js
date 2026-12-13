// cast.js — the throw: charge power, pick an angle, land the bobber in real water.
// Pure maths, no DOM; rod level and spot stretch how far a full-power cast reaches.

export const WATER = { left: 430, right: 1210, surface: 468 }; // logical 1280x800 stage

export function castReach(rodLevel, spot) {
  return (0.55 + rodLevel * 0.16) * spot.far; // fraction of the water a perfect cast covers
}

// power 0..1, angle degrees. Returns where the bobber lands and how "far" that is (0..1),
// which state.js turns into rarer species odds.
export function landCast(power, angle, rodLevel, spot) {
  const angleBonus = 1 - Math.abs(angle - 45) / 90; // 45 degrees flies furthest
  const distance01 = Math.max(0.06, Math.min(1, power * angleBonus * castReach(rodLevel, spot) + 0.08));
  return { distance01, x: WATER.left + distance01 * (WATER.right - WATER.left) };
}

// Bobber flight: a parabola from rod tip to landing point, t in 0..1.
export function flightPoint(from, to, t) {
  const lift = Math.sin(t * Math.PI) * 190;
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t - lift };
}

// Charging ping-pongs so holding forever is never the answer.
export function chargePower(heldSeconds) {
  const cycle = (heldSeconds * 0.85) % 2;
  return cycle <= 1 ? cycle : 2 - cycle;
}
