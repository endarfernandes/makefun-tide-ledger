// render.js — the painted river: sky, mangroves, lantern light, jetty, fisher, line.
// Everything is canvas gradients and paths; the interface lives in ui.js, out of the water.

import { WATER, flightPoint } from './cast.js';
import { drawFish } from './fish-art.js';
import { hash01 } from './rng.js';
import { phaseOf } from './state.js';

export const STAGE = { w: 1280, h: 800 };
export const ROD_BASE = { x: 318, y: 452 };

export function rodTip(g) {
  const bend = g.mode === 'fight' && g.cast?.fight ? g.cast.fight.tension / 112 : g.charging ? g.aimPower * 0.5 : 0.12;
  return { x: 512 - bend * 58, y: 322 + bend * 66 };
}

function mangroveRow(ctx, baseY, height, color, seed, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < 26; i++) {
    const x = i * 54 + hash01(seed + i) * 30 - 20;
    const h = height * (0.7 + hash01(seed + i * 3) * 0.55);
    // trunk + root fan
    ctx.fillRect(x - 3, baseY - h * 0.55, 6, h * 0.55);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    for (const dx of [-16, -7, 7, 16]) {
      ctx.beginPath();
      ctx.moveTo(x, baseY - h * 0.22);
      ctx.lineTo(x + dx, baseY + 4);
      ctx.stroke();
    }
    // canopy blobs
    for (let b = 0; b < 4; b++) {
      const bx = x + (hash01(seed + i * 7 + b) - 0.5) * 56;
      const by = baseY - h * 0.55 - hash01(seed + i * 5 + b) * h * 0.4;
      ctx.beginPath();
      ctx.ellipse(bx, by, 30 + hash01(seed + b + i) * 26, 17 + hash01(seed + b * 3 + i) * 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSky(ctx, g, phase) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER.surface);
  grad.addColorStop(0, phase.sky[2]);
  grad.addColorStop(0.55, phase.sky[1]);
  grad.addColorStop(1, phase.sky[0]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE.w, WATER.surface + 2);
  if (phase.dark > 0.2) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = phase.dark * (0.25 + hash01(i * 3) * 0.75);
      ctx.fillRect(hash01(i) * STAGE.w, hash01(i * 7) * 300, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun / moon with a halo
  const sx = 880, sy = 90 + phase.sunY * 300;
  const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, 190);
  halo.addColorStop(0, phase.id === 'night' ? 'rgba(220,230,255,0.5)' : 'rgba(255,214,140,0.75)');
  halo.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = phase.sun;
  ctx.beginPath(); ctx.arc(sx, sy, phase.id === 'night' ? 34 : 46, 0, Math.PI * 2); ctx.fill();
  if (phase.id === 'night') {
    ctx.fillStyle = 'rgba(180,190,215,0.5)';
    ctx.beginPath(); ctx.arc(sx - 12, sy - 8, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 14, sy + 12, 5, 0, Math.PI * 2); ctx.fill();
  }
  // long dusk clouds, layered wisps rather than discs
  for (let i = 0; i < 7; i++) {
    const cx = hash01(i * 11) * 1050 + 110, cy = 80 + hash01(i * 13) * 190;
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = phase.id === 'night' ? `rgba(40,52,96,${0.24 - layer * 0.06})` : `rgba(255,190,150,${0.2 - layer * 0.05})`;
      ctx.beginPath();
      ctx.ellipse(cx + (layer - 1) * 46, cy + layer * 6, 88 + hash01(i + layer) * 66 - layer * 16, 6 + hash01(i * 2 + layer) * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // birds heading home
  ctx.strokeStyle = 'rgba(30,24,48,0.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = 180 + i * 64 + Math.sin(g.time * 0.4 + i) * 8, by = 120 + (i % 3) * 26;
    const flap = Math.sin(g.time * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 13, by + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, g, phase) {
  const grad = ctx.createLinearGradient(0, WATER.surface, 0, STAGE.h);
  grad.addColorStop(0, phase.water[0]);
  grad.addColorStop(0.35, phase.water[1]);
  grad.addColorStop(1, phase.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER.surface, STAGE.w, STAGE.h - WATER.surface);
  // sun/moon reflection column
  for (let i = 0; i < 46; i++) {
    const y = WATER.surface + 8 + i * 7;
    const w = (20 + i * 2.6 + Math.sin(g.time * 2 + i * 1.7) * 16) * (0.55 + hash01(i * 31) * 0.8);
    ctx.globalAlpha = 0.26 - i * 0.004;
    ctx.fillStyle = phase.id === 'night' ? '#cfe0ff' : '#ffd98a';
    ctx.fillRect(880 - w / 2 + Math.sin(g.time * 1.6 + i) * 10, y, w, 3);
  }
  ctx.globalAlpha = 1;
  // drifting shimmer
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const x = hash01(i * 17) * 1240 + Math.sin(g.time * 0.7 + i) * 16;
    const y = WATER.surface + 16 + hash01(i * 19) * 290;
    const len = 22 + hash01(i * 23) * 54;
    ctx.globalAlpha = 0.1 + hash01(i * 29) * 0.22;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // lantern reflections under the jetty posts
  for (const lx of [96, 352]) {
    for (let i = 0; i < 16; i++) {
      const y = WATER.surface + 56 + i * 13;
      const w = 16 + Math.sin(g.time * 3 + i * 2.1 + lx) * 8;
      ctx.globalAlpha = (0.3 - i * 0.016) * (0.35 + phase.dark * 0.65);
      ctx.fillStyle = '#ffb84f';
      ctx.fillRect(lx - w / 2, y, w, 3.4);
    }
  }
  ctx.globalAlpha = 1;
}

function lantern(ctx, x, y, phase, time, scale = 1) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 74 * scale);
  glow.addColorStop(0, `rgba(255,196,92,${0.55 + phase.dark * 0.4})`);
  glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 80 * scale, y - 80 * scale, 160 * scale, 160 * scale);
  ctx.fillStyle = '#2a1e2e';
  ctx.fillRect(x - 11 * scale, y - 20 * scale, 22 * scale, 5 * scale);
  ctx.fillRect(x - 11 * scale, y + 15 * scale, 22 * scale, 5 * scale);
  const flicker = 1 + Math.sin(time * 11 + x) * 0.06;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.ellipse(x, y, 10 * scale * flicker, 15 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6da';
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * scale, 4.5 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawJettyAndFisher(ctx, g, phase) {
  // posts
  ctx.fillStyle = '#3a2733';
  for (const px of [40, 150, 262, 352]) ctx.fillRect(px, 512, 15, 210);
  // deck planks
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#5c3d3a' : '#6b4740';
    ctx.fillRect(0, 500 + i * 9, 392, 8);
  }
  ctx.fillStyle = 'rgba(255,205,150,0.25)';
  ctx.fillRect(0, 500, 392, 3);
  // lantern posts
  ctx.fillStyle = '#2e2130';
  ctx.fillRect(92, 402, 8, 102);
  ctx.fillRect(348, 414, 8, 90);
  lantern(ctx, 96, 392, phase, g.time);
  lantern(ctx, 352, 404, phase, g.time + 2);
  // tackle box + bucket of the day's worth
  ctx.fillStyle = '#175e63';
  ctx.fillRect(196, 468, 62, 34);
  ctx.fillStyle = '#0f454a';
  ctx.fillRect(196, 468, 62, 8);
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(118, 466); ctx.lineTo(158, 466); ctx.lineTo(152, 502); ctx.lineTo(124, 502); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb6c9';
  ctx.beginPath(); ctx.ellipse(138, 467, 19, 4, 0, 0, Math.PI * 2); ctx.fill();

  // the fisher, side-on, hat against the dusk
  const fx = 300, fy = 500;
  ctx.strokeStyle = '#24303e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 4, fy - 62); ctx.lineTo(fx - 14, fy - 2); ctx.stroke(); // back leg
  ctx.beginPath(); ctx.moveTo(fx + 6, fy - 62); ctx.lineTo(fx + 18, fy - 2); ctx.stroke(); // front leg
  ctx.fillStyle = '#14666b'; // shirt
  ctx.beginPath();
  ctx.moveTo(fx - 17, fy - 118);
  ctx.quadraticCurveTo(fx + 4, fy - 128, fx + 17, fy - 112);
  ctx.lineTo(fx + 13, fy - 58);
  ctx.lineTo(fx - 13, fy - 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8a878'; // head
  ctx.beginPath(); ctx.arc(fx + 3, fy - 134, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a84f'; // straw hat
  ctx.beginPath(); ctx.ellipse(fx + 3, fy - 144, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 3, fy - 150, 15, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle = '#14666b';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(fx + 12, fy - 108); ctx.quadraticCurveTo(fx + 34, fy - 88, ROD_BASE.x - 6, ROD_BASE.y + 16); ctx.stroke();
  ctx.strokeStyle = '#0f5257';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(fx + 8, fy - 96); ctx.quadraticCurveTo(fx + 24, fy - 76, ROD_BASE.x - 18, ROD_BASE.y + 32); ctx.stroke();
  // rod, bent by tension or the charge
  const tip = rodTip(g);
  ctx.strokeStyle = '#2b1d26';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ROD_BASE.x - 26, ROD_BASE.y + 46);
  ctx.quadraticCurveTo(ROD_BASE.x + 96, ROD_BASE.y - 86, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.arc(ROD_BASE.x - 2, ROD_BASE.y + 26, 8, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, g) {
  const tip = rodTip(g);
  const c = g.cast;
  ctx.strokeStyle = 'rgba(255,246,220,0.92)';
  ctx.lineWidth = 2;
  if (g.mode === 'aim') {
    // slack line to a resting bobber by the jetty + dashed cast preview while charging
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 30, tip.y + 110, 428, WATER.surface + 26);
    ctx.stroke();
    drawBobber(ctx, 428, WATER.surface + 26, 0, g.time);
    if (g.charging) {
      ctx.save();
      ctx.setLineDash([7, 9]);
      ctx.strokeStyle = 'rgba(255,217,138,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const to = { x: g.previewX ?? 800, y: WATER.surface + 24 };
      for (let i = 0; i <= 24; i++) {
        const p = flightPoint(tip, to, i / 24);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,217,138,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(to.x, to.y, 30, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    return;
  }
  if (!c) return;
  if (g.mode === 'casting') {
    const p = flightPoint(tip, { x: c.bobberX, y: WATER.surface + 24 }, c.flightT);
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo((tip.x + p.x) / 2, Math.min(tip.y, p.y) - 26, p.x, p.y); ctx.stroke();
    drawBobber(ctx, p.x, p.y, 0, g.time);
    return;
  }
  if (g.mode === 'waiting') {
    const dip = c.dip ?? 0;
    const by = WATER.surface + 24 + dip * 17 + Math.sin(g.time * 2.4) * 2;
    // the fish's shadow slides under the bobber as it commits
    if (c.species && dip > 0.08) {
      drawFish(ctx, c.species, c.bobberX - 40, WATER.surface + 66, 118, 1, Math.sin(g.time * 7) * 0.6, 0.16 + dip * 0.2);
    }
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + c.bobberX) / 2, tip.y + 90, c.bobberX, by - 12);
    ctx.stroke();
    // rings: small for a nibble, wide and bright for the true bite
    if (dip > 0.05) {
      const rings = c.bobberKind === 'true' ? 3 : 1;
      for (let i = 0; i < rings; i++) {
        ctx.strokeStyle = c.bobberKind === 'true' ? `rgba(255,224,140,${0.85 - i * 0.25})` : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = c.bobberKind === 'true' ? 3.4 : 2;
        ctx.beginPath();
        ctx.ellipse(c.bobberX, WATER.surface + 26, 18 + dip * 34 + i * 22, 5 + dip * 8 + i * 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    drawBobber(ctx, c.bobberX, by, dip, g.time);
    return;
  }
  if (g.mode === 'fight' && c.fight) {
    const fx = c.fishX, fy = c.fishY;
    // taut line, humming with tension
    const shake = c.fight.tension > 76 ? Math.sin(g.time * 46) * 2.4 : 0;
    ctx.strokeStyle = c.fight.tension > c.fight.snapLimit ? '#ff6b5e' : 'rgba(255,246,220,0.96)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, (tip.y + fy) / 2 - 34 + shake, fx - (c.fishSize ?? 200) * 0.485, fy + 10);
    ctx.stroke();
    // gold hook marker where the line meets the mouth, readable at thumbnail size
    ctx.beginPath();
    ctx.arc(fx - (c.fishSize ?? 200) * 0.485, fy + 10, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd24f';
    ctx.fill();
    ctx.strokeStyle = '#1c1a3a';
    ctx.lineWidth = 2;
    ctx.stroke();
    // shadow + wake where it will land
    ctx.fillStyle = 'rgba(6,10,28,0.4)';
    ctx.beginPath(); ctx.ellipse(fx, WATER.surface + 34, 96, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(fx, WATER.surface + 30, 52 + i * 34 + Math.sin(g.time * 5 + i) * 6, 9 + i * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(c.fishAngle ?? -0.35);
    drawFish(ctx, c.fight.species, 0, 0, c.fishSize ?? 230, -1, Math.sin(g.time * 13) * 0.9);
    ctx.restore();
  }
}

function drawBobber(ctx, x, y, dip, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 2.2) * 0.08 + dip * 0.35);
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e23b3b';
  ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2, -30, 4, 19);
  ctx.fillStyle = '#ffd24f';
  ctx.beginPath(); ctx.arc(0, -32, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, g) {
  const phase = phaseOf(g);
  drawSky(ctx, g, phase);
  mangroveRow(ctx, WATER.surface + 6, 150, phase.id === 'night' ? '#131c3e' : '#6e3a55', 31, 0.75);
  mangroveRow(ctx, WATER.surface + 10, 104, phase.id === 'night' ? '#0b122c' : '#40263f', 97, 0.96);
  drawWater(ctx, g, phase);
  // ripples + splash particles
  for (const r of g.ripples ?? []) {
    ctx.strokeStyle = `rgba(255,255,255,${r.alpha})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawJettyAndFisher(ctx, g, phase);
  drawLineAndBobber(ctx, g);
  for (const p of g.particles ?? []) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // vignette for the painted feel
  const v = ctx.createRadialGradient(640, 400, 420, 640, 400, 900);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(8,6,24,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
}
