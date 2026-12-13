// audio.js — every sound is synthesised with WebAudio: cast, plip, strike, reel, splash, coin.
// No audio files, no network. M toggles mute; sounds only start after a user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, filterFreq, gain = 0.1, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 1400, 0.05); tone(520, 0.3, 'sine', 0.03, 900); },
  plip() { tone(640, 0.16, 'sine', 0.12, 180); noise(0.12, 900, 0.05); },
  nibble() { tone(880, 0.07, 'sine', 0.05, 700); },
  bite() { tone(1180, 0.14, 'triangle', 0.16, 1560); tone(1560, 0.18, 'triangle', 0.14, 1180, 0.1); },
  strike() { noise(0.18, 2200, 0.09); tone(300, 0.2, 'triangle', 0.1, 620); },
  reel() { tone(1900, 0.03, 'square', 0.018); },
  run() { noise(0.5, 700, 0.09); },
  splash(big = false) { noise(big ? 0.7 : 0.4, 600, big ? 0.16 : 0.1); tone(220, 0.35, 'sine', 0.06, 90); },
  snap() { noise(0.08, 3200, 0.16); tone(1400, 0.25, 'sawtooth', 0.05, 300); },
  coin() { tone(1320, 0.1, 'triangle', 0.1); tone(1760, 0.22, 'triangle', 0.1, null, 0.08); },
  buy() { tone(990, 0.09, 'triangle', 0.1); tone(1320, 0.09, 'triangle', 0.1, null, 0.07); tone(1760, 0.2, 'triangle', 0.1, null, 0.14); },
  denied() { tone(220, 0.18, 'square', 0.05, 180); },
  win() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, null, i * 0.14)); },
  lose() { [520, 440, 360, 300].forEach((f, i) => tone(f, 0.4, 'triangle', 0.09, null, i * 0.17)); },
};
