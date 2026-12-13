// input.js — keyboard and mouse, translated into game verbs: press, release, key, click.
// Coordinates are converted to the 1280x800 stage so buttons line up at any window size.

import { STAGE } from './render.js';

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / STAGE.w, rect.height / STAGE.h);
  const ox = (rect.width - STAGE.w * scale) / 2;
  const oy = (rect.height - STAGE.h * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture?.(event.pointerId);
    handlers.press(stagePoint(canvas, event));
  });
  canvas.addEventListener('pointerup', (event) => handlers.release(stagePoint(canvas, event)));
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    handlers.key(event.code, true);
  });
  window.addEventListener('keyup', (event) => handlers.key(event.code, false));
}
