// fish-art.js — each species drawn as its own silhouette: deep bream, forked trevally,
// whiskered catfish, glowing eel. Canvas paths only, no image assets.

function bodyPath(ctx, len, depth, snout) {
  const h = len * depth;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0); // nose
  ctx.quadraticCurveTo(len * (0.28 - snout * 0.1), -h * 0.62, -len * 0.08, -h * 0.5);
  ctx.quadraticCurveTo(-len * 0.34, -h * 0.34, -len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.34, h * 0.34, -len * 0.08, h * 0.5);
  ctx.quadraticCurveTo(len * 0.3, h * 0.58, len * 0.5, 0);
  ctx.closePath();
}

function tailPath(ctx, len, depth, fork, flap) {
  const h = len * depth, sway = flap * len * 0.05;
  const spread = h * (0.36 + fork * 0.24); // forked tails splay, round tails stay modest
  const reach = len * (0.56 + fork * 0.1);
  ctx.beginPath();
  ctx.moveTo(-len * 0.4, 0);
  ctx.quadraticCurveTo(-len * 0.52, -spread * 0.7 + sway, -reach, -spread + sway);
  ctx.quadraticCurveTo(-len * 0.5, sway * 0.6, -reach, spread + sway);
  ctx.quadraticCurveTo(-len * 0.52, spread * 0.7 + sway, -len * 0.4, 0);
  ctx.closePath();
}

// Draw a fish centred at (x, y), head pointing +x when dir=1. size = body length in px.
export function drawFish(ctx, species, x, y, size, dir = 1, flap = 0, alpha = 1) {
  const { depth, tail, snout, fin } = species.shape;
  const [light, dark, accent] = species.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  if (species.pattern === 'glow') {
    ctx.shadowColor = '#3ee6c4';
    ctx.shadowBlur = 34;
  }
  // tail fin
  tailPath(ctx, size, depth, tail, flap);
  ctx.fillStyle = dark;
  ctx.fill();
  // dorsal + pectoral fins
  ctx.beginPath();
  ctx.moveTo(size * 0.16, -size * depth * 0.48);
  ctx.quadraticCurveTo(-size * 0.05, -size * depth * (0.48 + fin * 0.3), -size * 0.3, -size * depth * 0.36);
  ctx.quadraticCurveTo(-size * 0.05, -size * depth * 0.3, size * 0.16, -size * depth * 0.48);
  ctx.fillStyle = dark;
  ctx.fill();
  // body with a belly-to-back gradient
  bodyPath(ctx, size, depth, snout);
  const grad = ctx.createLinearGradient(0, -size * depth * 0.6, 0, size * depth * 0.6);
  grad.addColorStop(0, dark);
  grad.addColorStop(0.45, light);
  grad.addColorStop(1, accent);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  // pattern clipped to the body
  ctx.save();
  bodyPath(ctx, size, depth, snout);
  ctx.clip();
  ctx.fillStyle = accent;
  if (species.pattern === 'bands') {
    ctx.globalAlpha = alpha * 0.55;
    for (let i = 0; i < 4; i++) ctx.fillRect(size * (0.3 - i * 0.19), -size * depth * 0.7, size * 0.07, size * depth * 1.4);
  } else if (species.pattern === 'spots') {
    ctx.globalAlpha = alpha * 0.5;
    for (let i = 0; i < 14; i++) {
      const px = size * (0.35 - (i % 5) * 0.17), py = size * depth * (Math.sin(i * 2.7) * 0.34);
      ctx.beginPath(); ctx.arc(px, py, size * 0.035, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'sheen') {
    ctx.globalAlpha = alpha * 0.35;
    ctx.beginPath();
    ctx.ellipse(size * 0.05, -size * depth * 0.18, size * 0.34, size * depth * 0.16, -0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (species.pattern === 'glow') {
    ctx.globalAlpha = alpha * 0.9;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(size * (0.34 - i * 0.14), Math.sin(i * 1.4) * size * 0.05, size * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // pectoral fin
  ctx.globalAlpha = alpha * 0.85;
  ctx.beginPath();
  ctx.moveTo(size * 0.18, size * depth * 0.12);
  ctx.quadraticCurveTo(size * 0.02, size * depth * (0.3 + fin * 0.4), -size * 0.08, size * depth * 0.42);
  ctx.quadraticCurveTo(size * 0.08, size * depth * 0.2, size * 0.18, size * depth * 0.12);
  ctx.fillStyle = dark;
  ctx.fill();
  // threadfin filaments
  if (species.pattern === 'threads') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.5, size * 0.012);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(size * 0.1, size * depth * 0.3);
      ctx.quadraticCurveTo(-size * 0.3, size * (0.28 + i * 0.09), -size * (0.62 + i * 0.05), size * (0.34 + i * 0.1));
      ctx.stroke();
    }
  }
  // catfish whiskers
  if (species.pattern === 'whiskers') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.5, size * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(size * 0.47, s * size * 0.03);
      ctx.quadraticCurveTo(size * 0.66, s * size * 0.16, size * 0.58, s * size * 0.34);
      ctx.stroke();
    }
  }
  // gill curve + eye + mouth
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = dark;
  ctx.lineWidth = Math.max(1.5, size * 0.016);
  ctx.beginPath();
  ctx.arc(size * 0.22, 0, size * depth * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#10131f';
  ctx.beginPath(); ctx.arc(size * 0.36, -size * depth * 0.14, Math.max(2, size * 0.026), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(size * 0.372, -size * depth * 0.165, Math.max(1, size * 0.01), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = dark;
  ctx.beginPath();
  ctx.arc(size * 0.47, size * depth * 0.06, size * 0.045, 0.4, 2.4);
  ctx.stroke();
  ctx.restore();
}
