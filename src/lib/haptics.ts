/**
 * Haptic feedback and sound effects for touch devices.
 */

// ── Haptic feedback ──
export function hapticLight() {
  if ('vibrate' in navigator) navigator.vibrate(10);
}

export function hapticMedium() {
  if ('vibrate' in navigator) navigator.vibrate(25);
}

export function hapticSuccess() {
  if ('vibrate' in navigator) navigator.vibrate([15, 50, 15]);
}

export function hapticError() {
  if ('vibrate' in navigator) navigator.vibrate([50, 30, 50, 30, 50]);
}

// ── Sound effects using Web Audio API ──
let audioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Audio not available
  }
}

export function soundTap() {
  playTone(800, 0.06, 'sine', 0.08);
}

export function soundSuccess() {
  playTone(523, 0.12, 'sine', 0.12);
  setTimeout(() => playTone(659, 0.12, 'sine', 0.12), 100);
  setTimeout(() => playTone(784, 0.2, 'sine', 0.15), 200);
}

export function soundError() {
  playTone(300, 0.15, 'square', 0.1);
  setTimeout(() => playTone(250, 0.25, 'square', 0.1), 150);
}

export function soundCheckIn() {
  hapticSuccess();
  soundSuccess();
}

export function soundCheckOut() {
  hapticMedium();
  playTone(784, 0.12, 'sine', 0.12);
  setTimeout(() => playTone(659, 0.12, 'sine', 0.12), 100);
  setTimeout(() => playTone(523, 0.2, 'sine', 0.12), 200);
}

export function soundButtonPress() {
  hapticLight();
  soundTap();
}
