// fight.js — the fight on the line: reel to gain, ease off to survive the runs.
// Pure logic, no DOM. Tension in the green tires the fish; red snaps, slack frees it.

export const GREEN = [32, 76]; // tension zone that drains stamina fastest

export function startFight(species, distance01, lineLevel) {
  return {
    species,
    distance: 26 + distance01 * 62, // metres of line out
    stamina: 55 + species.strength * 45,
    tension: 42,
    snapLimit: 90 + lineLevel * 3, // better line, more headroom
    redTime: 0,
    slackTime: 0,
    runTimer: 1.6,
    running: 0, // seconds left in a surge
    elapsed: 0,
    done: null, // 'caught' | 'snapped' | 'escaped'
  };
}

// Advance the fight. reeling = player holds; rng drives the fish's runs.
// Returns event strings for sound/particles: 'run', 'splash', 'caught', 'snapped', 'escaped'.
export function stepFight(f, dt, reeling, rng) {
  if (f.done) return [];
  const events = [];
  f.elapsed += dt;
  const s = f.species.strength;

  f.runTimer -= dt;
  if (f.runTimer <= 0 && f.running <= 0) {
    f.running = rng.range(0.7, 1.4);
    f.runTimer = rng.range(1.8, 3.4) / Math.max(0.6, s);
    events.push('run');
  }
  const running = f.running > 0;
  if (running) f.running -= dt;

  if (reeling) {
    const gain = (running ? 2.2 : 9.5) * (f.stamina > 25 ? 1 : 1.5);
    f.distance -= gain * dt;
    f.tension += (16 + s * 13 + (running ? 30 : 0)) * dt;
    const inGreen = f.tension >= GREEN[0] && f.tension <= GREEN[1];
    f.stamina -= (inGreen ? 13 : 6) * dt;
  } else {
    f.tension -= 46 * dt;
    if (running) f.distance += (7 + s * 5) * dt;
    else f.distance += 1.1 * dt;
    f.stamina -= 1.2 * dt;
  }
  f.tension = Math.max(0, Math.min(112, f.tension));
  f.stamina = Math.max(0, f.stamina);
  f.distance = Math.max(0, Math.min(105, f.distance));

  if (f.tension > f.snapLimit) {
    f.redTime += dt;
    if (f.redTime > 0.45) { f.done = 'snapped'; events.push('snapped'); }
  } else f.redTime = Math.max(0, f.redTime - dt * 2);

  if (f.tension < 11 && f.distance > 18) {
    f.slackTime += dt;
    if (f.slackTime > 1.6) { f.done = 'escaped'; events.push('escaped'); }
  } else f.slackTime = Math.max(0, f.slackTime - dt * 2);

  if (!f.done && (f.distance <= 7 || (f.stamina <= 0 && f.distance <= 34))) {
    f.done = 'caught';
    events.push('caught');
  }
  if (!f.done && f.distance >= 104) { f.done = 'escaped'; events.push('escaped'); }
  return events;
}

export function tensionZone(f) {
  if (f.tension > f.snapLimit) return 'red';
  if (f.tension >= GREEN[0] && f.tension <= GREEN[1]) return 'green';
  if (f.tension < 11) return 'slack';
  return 'amber';
}
