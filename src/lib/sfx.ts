"use client";

/**
 * Tiny synthesized sound effects (Web Audio) — no audio files needed.
 * Only ever called from click handlers, so autoplay rules are respected.
 */
let ctx: AudioContext | null = null;
let muted = false;

export function setSfxMuted(value: boolean) {
  muted = value;
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

/** One dhol hit: a deep "dhum" with a slap on top. */
function dholHit(c: AudioContext, t: number, low = true, gain = 0.9) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(low ? 140 : 260, t);
  osc.frequency.exponentialRampToValueAtTime(low ? 45 : 120, t + 0.25);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (low ? 0.45 : 0.18));
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.5);

  const n = c.createBufferSource();
  n.buffer = noiseBuffer(c, 0.08);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = low ? 900 : 2400;
  const ng = c.createGain();
  ng.gain.setValueAtTime(low ? 0.25 : 0.4, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  n.connect(f).connect(ng).connect(c.destination);
  n.start(t);
}

/** Classic bhangra "dha-dhin-dha" roll. */
export function playDhol() {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + 0.02;
  const pattern: [number, boolean][] = [
    [0, true], [0.18, false], [0.27, false], [0.36, true], [0.54, false], [0.63, true], [0.72, false], [0.81, false], [0.9, true],
  ];
  pattern.forEach(([dt, low]) => dholHit(c, t + dt, low, low ? 0.9 : 0.5));
}

/** Camera shutter click. */
export function playShutter() {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + 0.01;
  [0, 0.07].forEach((dt, i) => {
    const n = c.createBufferSource();
    n.buffer = noiseBuffer(c, 0.05);
    const f = c.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = i ? 3000 : 1800;
    const g = c.createGain();
    g.gain.setValueAtTime(0.5, t + dt);
    g.gain.exponentialRampToValueAtTime(0.001, t + dt + 0.045);
    n.connect(f).connect(g).connect(c.destination);
    n.start(t + dt);
  });
}

/** Firework whistle + pop, repeated. */
export function playFireworks(count = 6) {
  const c = getCtx();
  if (!c) return;
  for (let i = 0; i < count; i++) {
    const t = c.currentTime + i * 0.45 + Math.random() * 0.2;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(600 + Math.random() * 300, t);
    osc.frequency.exponentialRampToValueAtTime(1800 + Math.random() * 600, t + 0.35);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.4);

    const n = c.createBufferSource();
    n.buffer = noiseBuffer(c, 0.6);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1800;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.7, t + 0.4);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 1);
    n.connect(f).connect(ng).connect(c.destination);
    n.start(t + 0.4);
  }
}
