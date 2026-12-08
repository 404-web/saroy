// Web Audio sounds — no files. Browsers need a user gesture before audio can play.
let ctx = null;
let unlocked = false;
let muted = typeof localStorage !== 'undefined' && localStorage.getItem('saroy_muted') === '1';
const listeners = new Set();

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export function unlockAudio() {
  const c = getCtx();
  if (!c) return;
  if (c.state === 'suspended') c.resume();
  unlocked = true;
  listeners.forEach((l) => l());
}
export const isAudioUnlocked = () => unlocked;
export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  try { localStorage.setItem('saroy_muted', v ? '1' : '0'); } catch { /* private mode: keep in memory */ }
  listeners.forEach((l) => l());
}
export const onAudioChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

function tone(freq, start, duration, { type = 'sine', gain = 0.18 } = {}) {
  const c = getCtx();
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + duration);
  osc.connect(g).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + duration + 0.05);
}

const SOUNDS = {
  bell: () => { tone(880, 0, 0.5); tone(1320, 0.18, 0.7); },
  doubleBell: () => { tone(880, 0, 0.4); tone(1320, 0.15, 0.5); tone(880, 0.6, 0.4); tone(1320, 0.75, 0.6); },
  ready: () => { tone(660, 0, 0.3); tone(880, 0.15, 0.3); tone(1175, 0.3, 0.6); },
  cash: () => { tone(1568, 0, 0.18, { type: 'triangle' }); tone(2093, 0.08, 0.35, { type: 'triangle', gain: 0.14 }); },
  soft: () => tone(1046, 0, 0.4, { gain: 0.08 }),
  error: () => tone(196, 0, 0.35, { type: 'square', gain: 0.06 }),
};

export function playSound(name) {
  if (muted || !unlocked) return;
  const c = getCtx();
  if (!c || !SOUNDS[name]) return;
  try { SOUNDS[name](); } catch { /* audio device unavailable */ }
}

export const useSound = () => playSound;
