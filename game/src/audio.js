// audio.js — tiny synthesised sound effects with WebAudio.
// No audio files: every sound is a few oscillator notes, so the game
// stays fully offline. The context is created on the first user gesture.

let context = null;
let master = null;

function ensureContext() {
  if (context) {
    if (context.state === "suspended") context.resume();
    return true;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return false;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  return true;
}

/** One enveloped note. */
function note(freq, start, length, type = "sine", volume = 0.5) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

const SOUNDS = {
  // A bright two-note chime, rising with the combo.
  find(combo = 1) {
    const base = 660 * Math.pow(2, Math.min(combo - 1, 7) / 12);
    const t = context.currentTime;
    note(base, t, 0.22, "sine", 0.55);
    note(base * 1.5, t + 0.07, 0.3, "sine", 0.5);
    note(base * 2, t + 0.14, 0.34, "triangle", 0.3);
  },
  // A soft low thud for a wrong click.
  wrong() {
    const t = context.currentTime;
    note(160, t, 0.2, "triangle", 0.6);
    note(118, t + 0.03, 0.26, "sine", 0.55);
  },
  // Sparkle arpeggio for a hint.
  hint() {
    const t = context.currentTime;
    [880, 1174, 1568].forEach((f, i) => note(f, t + i * 0.07, 0.24, "sine", 0.32));
  },
  tick() {
    note(1046, context.currentTime, 0.07, "square", 0.12);
  },
  win() {
    const t = context.currentTime;
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      note(f, t + i * 0.11, 0.42, "triangle", 0.45));
  },
  lose() {
    const t = context.currentTime;
    [392, 330, 262].forEach((f, i) => note(f, t + i * 0.16, 0.4, "triangle", 0.4));
  },
  click() {
    note(740, context.currentTime, 0.06, "triangle", 0.25);
  },
};

/** Play a named effect unless muted. Safe before any user gesture. */
export function playSound(name, muted, combo) {
  if (muted || !SOUNDS[name]) return;
  if (!ensureContext()) return;
  SOUNDS[name](combo);
}

/** Warm up the audio context from a pointer or key handler. */
export function unlockAudio() {
  ensureContext();
}
