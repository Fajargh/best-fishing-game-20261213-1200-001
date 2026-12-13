// audio.js — every sound is synthesised live: water, wood, line and coin, no audio files.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// Browsers want a gesture first; main.js calls this on the first key or click.
export function wakeAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, lowpass = 1200, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.35, 0.05, 2400); },
  splash(big = false) { noiseBurst(big ? 0.5 : 0.28, big ? 0.16 : 0.09, big ? 900 : 1400); },
  nibble() { tone(660, 0.07, 'sine', 0.05, 520); },
  bite() { tone(880, 0.12, 'triangle', 0.14, 1320); noiseBurst(0.2, 0.08, 1600); },
  strike() { tone(220, 0.18, 'triangle', 0.16, 440); },
  reelClick() { tone(1800, 0.02, 'square', 0.018); },
  surge() { tone(140, 0.3, 'sawtooth', 0.05, 90); },
  snap() { noiseBurst(0.12, 0.18, 4000); tone(1200, 0.25, 'sine', 0.1, 300); },
  landed() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.09)); },
  coin() { tone(1568, 0.09, 'sine', 0.08); tone(2093, 0.16, 'sine', 0.08, null, 0.07); },
  buy() { sfx.coin(); tone(1046, 0.2, 'triangle', 0.1, null, 0.14); },
  denied() { tone(196, 0.18, 'triangle', 0.1, 164); },
  dawnBird() { tone(2400, 0.09, 'sine', 0.03, 2900); tone(2700, 0.08, 'sine', 0.025, 2300, 0.14); },
};
