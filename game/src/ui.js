// ui.js — broadcast-clean interface: big numerals, the day log, shop and title cards.
// Panels sit in the sky and on the jetty side, never over the fishing water.

import { BAITS, GEAR, RARITY_COLORS, SPOTS, TARGET_COINS, TOTAL_CASTS } from './config.js';
import { drawFish } from './fish-art.js';
import { GREEN } from './fight.js';
import { baitOf, castsLeft, dayTotal, nextPrice, phaseOf, spotOf, verdict } from './state.js';

const INK = '#fff6e3';
const PANEL = 'rgba(16,18,40,0.82)';
const GOLD = '#ffd24f';

export function panel(ctx, x, y, w, h, r = 16) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,130,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700, font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function coin(ctx, x, y, r = 13) {
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, '¢', x, y + 1, r * 1.15, '#7a5410', 'center', 900);
}

function lanternIcon(ctx, x, y, lit) {
  ctx.fillStyle = lit ? '#ffd98a' : 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lit ? '#8c5a20' : 'rgba(255,255,255,0.25)';
  ctx.fillRect(x - 7, y - 13, 14, 3.4);
  ctx.fillRect(x - 7, y + 10, 14, 3.4);
}

export function drawHud(ctx, g) {
  ctx.fillStyle = 'rgba(12,14,34,0.78)';
  ctx.fillRect(0, 0, 1280, 78);
  ctx.fillStyle = 'rgba(255,210,130,0.5)';
  ctx.fillRect(0, 78, 1280, 2);
  text(ctx, 'TIDE LEDGER', 26, 30, 27, GOLD, 'left', 900, 'Georgia, serif');
  text(ctx, `${phaseOf(g).name}  ·  ${spotOf(g).name}`, 27, 59, 17, '#d8e2f2', 'left', 600);
  // coins + target progress, centre stage
  coin(ctx, 520, 32, 15);
  text(ctx, `${g.coins}`, 545, 33, 38, INK, 'left', 900);
  text(ctx, `target ${TARGET_COINS}`, 545, 62, 15, '#aebad4', 'left', 600);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(660, 22, 210, 16, 8); ctx.fill();
  ctx.fillStyle = g.coins >= TARGET_COINS ? '#7fe0a8' : GOLD;
  ctx.beginPath(); ctx.roundRect(660, 22, Math.min(210, (g.coins / TARGET_COINS) * 210), 16, 8); ctx.fill();
  text(ctx, 'coins to win the evening', 765, 56, 14, '#aebad4', 'center', 600);
  // catch count, big
  text(ctx, `${g.catches.length}`, 940, 32, 38, INK, 'center', 900);
  text(ctx, 'FISH CAUGHT', 940, 62, 14, '#aebad4', 'center', 700);
  // lanterns = casts left
  for (let i = 0; i < TOTAL_CASTS; i++) {
    lanternIcon(ctx, 1012 + (i % 9) * 27, i < 9 ? 26 : 56, i < castsLeft(g));
  }
  // gear chips, under the bar on the jetty side
  const chips = [`Rod: ${GEAR.rod.levels[g.gear.rod]}`, `Line: ${GEAR.line.levels[g.gear.line]}`, `Bait: ${baitOf(g).name}`];
  let cx = 22;
  for (const chip of chips) {
    ctx.font = '700 16px system-ui, sans-serif';
    const w = ctx.measureText(chip).width + 26;
    ctx.beginPath(); ctx.roundRect(cx, 92, w, 34, 17);
    ctx.fillStyle = 'rgba(16,18,40,0.72)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,210,130,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, chip, cx + w / 2, 110, 16, INK, 'center', 700);
    cx += w + 10;
  }
}

export function drawDayLog(ctx, g, x = 966, y = 92, w = 292, maxRows = 6) {
  const rows = g.catches.slice(-maxRows);
  const h = 64 + Math.max(1, rows.length) * 34 + 46;
  panel(ctx, x, y, w, h);
  text(ctx, 'DAY LOG', x + 20, y + 28, 20, GOLD, 'left', 900);
  text(ctx, `${g.catches.length} fish`, x + w - 20, y + 28, 17, '#aebad4', 'right', 700);
  if (!rows.length) text(ctx, 'No fish yet — the river waits.', x + 20, y + 66, 16, '#aebad4', 'left', 600);
  rows.forEach((c, i) => {
    const ry = y + 66 + i * 34;
    ctx.fillStyle = RARITY_COLORS[c.rarity] ?? INK;
    ctx.beginPath(); ctx.arc(x + 28, ry, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, c.name, x + 44, ry, 18, INK, 'left', 700);
    if (w > 400) text(ctx, `${c.kg} kg`, x + w - 86, ry, 16, '#aebad4', 'right', 600);
    text(ctx, `+${c.value}`, x + w - 20, ry, 19, GOLD, 'right', 900);
  });
  const ty = y + h - 24;
  ctx.fillStyle = 'rgba(255,210,130,0.4)';
  ctx.fillRect(x + 18, ty - 20, w - 36, 1.6);
  text(ctx, "Day's worth", x + 20, ty, 18, INK, 'left', 700);
  coin(ctx, x + w - 104, ty, 11);
  text(ctx, `${dayTotal(g)}`, x + w - 20, ty, 24, GOLD, 'right', 900);
  return h;
}

function bottomBar(ctx, main, hint, color = INK) {
  ctx.fillStyle = 'rgba(12,14,34,0.82)';
  ctx.fillRect(0, 712, 1280, 88);
  ctx.fillStyle = 'rgba(255,210,130,0.5)';
  ctx.fillRect(0, 712, 1280, 2);
  text(ctx, main, 640, 742, 30, color, 'center', 900);
  text(ctx, hint, 640, 776, 17, '#aebad4', 'center', 600);
}

export function drawPlayUi(ctx, g) {
  drawHud(ctx, g);
  if (g.mode !== 'title') drawDayLog(ctx, g);
  const c = g.cast;
  if (g.mode === 'aim') {
    // spot + bait chips above the bottom bar, jetty side
    SPOTS.forEach((s, i) => chip(ctx, 22 + i * 196, 652, 186, 46, `${i + 1}  ${s.name}`, i === g.spotIndex));
    BAITS.forEach((b, i) => chip(ctx, 640 + i * 196, 652, 186, 46, `${b.name}${b.cost ? ` · ${b.cost}¢` : ''}`, i === g.baitIndex));
    if (g.charging) {
      // power meter
      panel(ctx, 440, 592, 400, 44, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath(); ctx.roundRect(456, 606, 368, 16, 8); ctx.fill();
      const grad = ctx.createLinearGradient(456, 0, 824, 0);
      grad.addColorStop(0, '#7fe0a8'); grad.addColorStop(0.7, GOLD); grad.addColorStop(1, '#ff6b5e');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(456, 606, 368 * g.aimPower, 16, 8); ctx.fill();
    }
    bottomBar(ctx, g.charging ? 'Release to cast!' : 'Hold SPACE or mouse to charge your cast',
      '1/2/3 spot · Q/E bait · ↑/↓ angle · farther water, rarer fish · H help · M mute');
  } else if (g.mode === 'casting') {
    bottomBar(ctx, 'The bobber flies…', 'Watch it. Nibbles lie — only the deep dip is real.');
  } else if (g.mode === 'waiting') {
    if (c?.bobberKind === 'true') {
      const pulse = 1 + Math.sin(g.time * 18) * 0.05;
      ctx.save();
      ctx.translate(640, 238);
      ctx.scale(pulse, pulse);
      text(ctx, 'STRIKE!', 0, 0, 92, GOLD, 'center', 900, 'Georgia, serif');
      ctx.restore();
      bottomBar(ctx, 'STRIKE NOW — SPACE or click!', 'That deep dip is the true bite.', GOLD);
    } else if (c?.bobberKind === 'nibble') {
      bottomBar(ctx, 'A nibble… hold your nerve.', 'Striking now scares the fish. Wait for the deep dip.');
    } else {
      bottomBar(ctx, 'Watch the bobber…', 'Small dips are lies. The deep dip + rings = strike.');
    }
  } else if (g.mode === 'fight' && c?.fight) {
    const f = c.fight;
    panel(ctx, 390, 614, 500, 86, 14);
    text(ctx, f.running > 0 ? `${f.species.name} RUNS!` : `Fighting: ${f.species.name}`, 640, 634, 22, f.running > 0 ? '#ff9a8a' : INK, 'center', 900);
    // tension meter with the green zone painted in
    const mx = 420, mw = 440;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.roundRect(mx, 652, mw, 20, 10); ctx.fill();
    ctx.fillStyle = 'rgba(127,224,168,0.55)';
    ctx.fillRect(mx + (GREEN[0] / 112) * mw, 652, ((GREEN[1] - GREEN[0]) / 112) * mw, 20);
    ctx.fillStyle = 'rgba(255,80,60,0.6)';
    ctx.fillRect(mx + (f.snapLimit / 112) * mw, 652, mw - (f.snapLimit / 112) * mw, 20);
    const tx = mx + Math.min(1, f.tension / 112) * mw;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(tx - 5, 646, 10, 32, 5); ctx.fill();
    text(ctx, 'SLACK', mx + 4, 688, 13, '#aebad4', 'left', 700);
    text(ctx, 'TENSION — keep it in the green', 640, 688, 14, INK, 'center', 800);
    text(ctx, 'SNAP', mx + mw - 4, 688, 13, '#ff9a8a', 'right', 700);
    // stamina readout inside the tension panel
    text(ctx, `stamina ${Math.max(0, Math.round(f.stamina))}`, 852, 634, 15, '#aebad4', 'right', 700);
    bottomBar(ctx, 'HOLD to reel — release when it runs', 'Green tires the fish · red snaps the line · slack lets it slip away');
  }
  if (g.message && g.mode !== 'waiting') {
    text(ctx, g.message, 640, 176, 24, GOLD, 'center', 800);
  }
}

function chip(ctx, x, y, w, h, label, active) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12);
  ctx.fillStyle = active ? 'rgba(255,210,79,0.92)' : 'rgba(16,18,40,0.78)';
  ctx.fill();
  ctx.strokeStyle = active ? '#fff0c0' : 'rgba(255,210,130,0.4)';
  ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2, 18, active ? '#3a2a10' : INK, 'center', 800);
}

export function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(10,10,30,0.34)';
  ctx.fillRect(0, 0, 1280, 800);
  text(ctx, 'TIDE LEDGER', 640, 168, 104, GOLD, 'center', 900, 'Georgia, serif');
  text(ctx, 'One evening. Eighteen casts. Read the bobber, fight the fish, balance the ledger.', 640, 240, 25, INK, 'center', 700);
  text(ctx, `Reach ${TARGET_COINS} coins before the lanterns burn out — golden hour, dusk, then lantern night.`, 640, 278, 21, '#d8e2f2', 'center', 600);
  // spot cards
  SPOTS.forEach((s, i) => {
    const x = 140 + i * 348, y = 478;
    panel(ctx, x, y, 320, 132);
    if (i === g.spotIndex) { ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, 320, 132, 16); ctx.stroke(); }
    text(ctx, `${i + 1} · ${s.name}`, x + 160, y + 34, 26, i === g.spotIndex ? GOLD : INK, 'center', 900);
    text(ctx, s.desc, x + 160, y + 72, 17, '#c6d2e8', 'center', 600);
    text(ctx, i === 0 ? 'safe · common fish' : i === 1 ? 'snags · hunters' : 'giants · snapped lines', x + 160, y + 104, 16, '#8fa0c0', 'center', 700);
  });
  // phase strip
  const phases = [['Golden Hour', '#ffb84f'], ['Dusk', '#e86a8a'], ['Lantern Night', '#7fa8ff']];
  phases.forEach(([name, color], i) => {
    const x = 290 + i * 250;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, 356, 15, 0, Math.PI * 2); ctx.fill();
    text(ctx, name, x + 26, 357, 22, INK, 'left', 800);
    if (i < 2) text(ctx, '→', x + 196, 357, 24, '#aebad4', 'center', 800);
  });
  text(ctx, 'Different fish bite in each light. Gear from the shop changes every cast.', 640, 404, 19, '#d8e2f2', 'center', 600);
  // start button
  ctx.beginPath(); ctx.roundRect(490, 648, 300, 64, 16);
  ctx.fillStyle = GOLD; ctx.fill();
  text(ctx, '▶  START FISHING', 640, 681, 28, '#3a2a10', 'center', 900);
  text(ctx, 'Keyboard + mouse · H for how to play · M mute', 640, 744, 17, '#c6d2e8', 'center', 600);
}

export function drawLedger(ctx, g) {
  drawHud(ctx, g);
  ctx.fillStyle = 'rgba(10,10,30,0.45)';
  ctx.fillRect(0, 80, 1280, 720);
  // catch card, left
  panel(ctx, 56, 116, 470, 356);
  const caught = g.lastResult?.kind === 'catch' ? g.lastCatch : null;
  if (caught) {
    text(ctx, 'CAUGHT!', 291, 150, 30, GOLD, 'center', 900, 'Georgia, serif');
    const species = g.lastSpecies;
    if (species) drawFish(ctx, species, 291, 254, 262, 1, 0.4);
    text(ctx, caught.name, 291, 348, 36, INK, 'center', 900);
    text(ctx, `${caught.rarity} · ${caught.kg} kg · ${caught.phase}`, 291, 388, 20, RARITY_COLORS[caught.rarity] ?? INK, 'center', 800);
    coin(ctx, 226, 432, 15);
    text(ctx, `+${caught.value} coins`, 250, 433, 30, GOLD, 'left', 900);
  } else {
    text(ctx, 'THE ONE THAT GOT AWAY', 291, 160, 27, '#ff9a8a', 'center', 900, 'Georgia, serif');
    text(ctx, g.lastResult?.text ?? '', 291, 250, 22, INK, 'center', 700);
    text(ctx, 'The ledger records it anyway.', 291, 300, 19, '#aebad4', 'center', 600);
    if (g.lastSpecies) drawFish(ctx, g.lastSpecies, 291, 392, 210, 1, 0.2, 0.55);
  }
  // day log, right
  drawDayLog(ctx, g, 586, 116, 638, 7);
  // shop row
  text(ctx, 'SHOP — gear changes the next cast', 56, 512, 22, GOLD, 'left', 900);
  Object.entries(GEAR).forEach(([key, item], i) => {
    const x = 56 + i * 312, y = 536;
    panel(ctx, x, y, 292, 128);
    text(ctx, item.name.toUpperCase(), x + 22, y + 28, 18, '#aebad4', 'left', 800);
    text(ctx, item.levels[g.gear[key]], x + 22, y + 60, 25, INK, 'left', 900);
    text(ctx, item.desc, x + 22, y + 92, 16, '#c6d2e8', 'left', 600);
    text(ctx, '●'.repeat(g.gear[key] + 1) + '○'.repeat(3 - g.gear[key]), x + 22, y + 114, 14, GOLD, 'left', 700);
    const price = nextPrice(g, key);
    if (price === null) text(ctx, 'BEST ✓', x + 270, y + 34, 19, '#7fe0a8', 'right', 900);
    else {
      const afford = g.coins >= price;
      ctx.beginPath(); ctx.roundRect(x + 176, y + 76, 96, 40, 10);
      ctx.fillStyle = afford ? GOLD : 'rgba(255,255,255,0.16)'; ctx.fill();
      text(ctx, `${price}¢`, x + 224, y + 97, 21, afford ? '#3a2a10' : '#8fa0c0', 'center', 900);
    }
  });
  // next cast
  ctx.beginPath(); ctx.roundRect(1006, 536, 218, 128, 16);
  ctx.fillStyle = GOLD; ctx.fill();
  text(ctx, castsLeft(g) > 0 ? 'NEXT CAST →' : 'SEE THE', 1115, 586, 27, '#3a2a10', 'center', 900);
  text(ctx, castsLeft(g) > 0 ? `${castsLeft(g)} lanterns left` : 'VERDICT →', 1115, 624, 19, '#6e5410', 'center', 800);
  bottomBar(ctx, g.message || 'Spend the day’s worth, then cast again', 'Click a price to buy · SPACE / Enter for next cast · 1/2/3 spot · Q/E bait');
}

export function drawEnd(ctx, g) {
  drawHud(ctx, g);
  ctx.fillStyle = 'rgba(10,10,30,0.55)';
  ctx.fillRect(0, 80, 1280, 720);
  const v = verdict(g);
  panel(ctx, 290, 150, 700, 420);
  text(ctx, v.won ? '★' : '☾', 640, 216, 54, GOLD, 'center', 900);
  text(ctx, v.headline, 640, 282, 44, GOLD, 'center', 900, 'Georgia, serif');
  text(ctx, v.detail, 640, 338, 22, INK, 'center', 700);
  coin(ctx, 520, 402, 16);
  text(ctx, `${g.coins} coins`, 545, 403, 34, INK, 'left', 900);
  text(ctx, `${g.catches.length} fish · day's worth ${dayTotal(g)}¢`, 640, 452, 22, '#c6d2e8', 'center', 700);
  const best = [...g.catches].sort((a, b) => b.value - a.value)[0];
  if (best) text(ctx, `Best catch: ${best.name}, ${best.kg} kg, +${best.value}¢`, 640, 492, 20, RARITY_COLORS[best.rarity] ?? INK, 'center', 800);
  ctx.beginPath(); ctx.roundRect(490, 610, 300, 64, 16);
  ctx.fillStyle = GOLD; ctx.fill();
  text(ctx, '↻  FISH TOMORROW', 640, 643, 26, '#3a2a10', 'center', 900);
}

export function drawOverlays(ctx, g) {
  if (g.showHelp) {
    ctx.fillStyle = 'rgba(8,8,26,0.72)';
    ctx.fillRect(0, 0, 1280, 800);
    panel(ctx, 240, 96, 800, 600);
    text(ctx, 'HOW TO PLAY', 640, 142, 38, GOLD, 'center', 900, 'Georgia, serif');
    const lines = [
      '1 · Pick a spot (1/2/3) and bait (Q/E). Spots trade safety for rarer fish.',
      '2 · Hold SPACE / mouse to charge, release to cast. ↑/↓ sets the angle.',
      '    Farther water holds rarer fish — a better rod reaches it.',
      '3 · Read the bobber: small nibble dips are LIES. Strike only on the',
      '    deep dip with wide rings — SPACE or click, fast!',
      '4 · Fight: HOLD to reel, release when the fish runs. Keep tension',
      '    in the green to tire it. Red snaps the line; slack frees it.',
      '5 · Sell the catch, buy rod / line / bait in the shop, cast again.',
      `Goal: ${TARGET_COINS} coins in ${TOTAL_CASTS} casts, before the lanterns burn out.`,
      'Golden hour, dusk and lantern night each bring different fish.',
      'P pause · M mute · H close this help',
    ];
    lines.forEach((line, i) => text(ctx, line, 300, 200 + i * 42, 21, INK, 'left', 600));
  } else if (g.paused) {
    ctx.fillStyle = 'rgba(8,8,26,0.6)';
    ctx.fillRect(0, 0, 1280, 800);
    text(ctx, 'PAUSED', 640, 380, 64, GOLD, 'center', 900, 'Georgia, serif');
    text(ctx, 'P or Esc to keep fishing', 640, 440, 22, INK, 'center', 700);
  }
}

// Clickable regions, shared by the draw code above and input.js.
export function buttonsFor(g) {
  const buttons = [];
  if (g.mode === 'title') {
    SPOTS.forEach((s, i) => buttons.push({ id: `spot${i}`, x: 140 + i * 348, y: 478, w: 320, h: 132 }));
    buttons.push({ id: 'start', x: 490, y: 648, w: 300, h: 64 });
  } else if (g.mode === 'aim') {
    SPOTS.forEach((s, i) => buttons.push({ id: `spot${i}`, x: 22 + i * 196, y: 652, w: 186, h: 46 }));
    BAITS.forEach((b, i) => buttons.push({ id: `bait${i}`, x: 640 + i * 196, y: 652, w: 186, h: 46 }));
  } else if (g.mode === 'ledger') {
    Object.keys(GEAR).forEach((key, i) => buttons.push({ id: `buy-${key}`, x: 56 + i * 312 + 176, y: 612, w: 96, h: 40 }));
    buttons.push({ id: 'next', x: 1006, y: 536, w: 218, h: 128 });
  } else if (g.mode === 'end') {
    buttons.push({ id: 'restart', x: 490, y: 610, w: 300, h: 64 });
  }
  return buttons;
}
