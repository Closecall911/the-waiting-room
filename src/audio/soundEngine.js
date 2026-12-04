import { gameState } from '../state/gameState.js';

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

const SOUND_PRESETS = {
  click: [180, 0.04, 'square'],
  print: [90, 0.34, 'sawtooth'],
  step: [65, 0.03, 'sine'],
  good: [520, 0.28, 'sine'],
  bad: [105, 0.25, 'square'],
  radio: [240, 0.35, 'sawtooth'],
  unlock: [160, 0.8, 'triangle'],
};

/**
 * Plays synthesized Web Audio feedback matching the prototype sound effects.
 */
export function playSound(kind) {
  if (gameState.muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const preset = SOUND_PRESETS[kind];
  if (!preset) return;

  const [freq, duration, type] = preset;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (kind === 'good') {
    osc.frequency.exponentialRampToValueAtTime(880, now + duration);
  }
  if (kind === 'unlock') {
    osc.frequency.exponentialRampToValueAtTime(70, now + duration);
  }

  gain.gain.setValueAtTime(Math.max(0.001, gameState.volume * 0.14), now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}
