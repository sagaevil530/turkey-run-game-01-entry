// All sound is synthesised with WebAudio: no audio files, nothing fetched.
// The context is created on the first user gesture, so browsers allow it.
let context = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// A short, cheerful bass line that walks under the run.
const MUSIC_NOTES = [110, 0, 131, 0, 98, 0, 123, 0, 110, 0, 147, 131, 98, 0, 123, 0];

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

function tone(freq, startAt, seconds, type, volume) {
  if (!context || muted) return;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, context.currentTime + startAt);
  gain.gain.setValueAtTime(0.0001, context.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + startAt + seconds);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(context.currentTime + startAt);
  osc.stop(context.currentTime + startAt + seconds + 0.02);
}

function noiseBurst(startAt, seconds, volume) {
  if (!context || muted) return;
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, context.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + startAt + seconds);
  source.connect(gain);
  gain.connect(context.destination);
  source.start(context.currentTime + startAt);
}

export const sfx = {
  unlock() {
    const ctx = ensureContext();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  },
  jump() {
    if (!ensureContext()) return;
    tone(280, 0, 0.14, 'square', 0.08);
    tone(520, 0.05, 0.12, 'square', 0.06);
  },
  slide() {
    noiseBurst(0, 0.12, 0.05);
  },
  corn() {
    if (!ensureContext()) return;
    tone(880, 0, 0.09, 'sine', 0.12);
    tone(1318, 0.07, 0.12, 'sine', 0.1);
  },
  gold() {
    if (!ensureContext()) return;
    tone(659, 0, 0.1, 'sine', 0.12);
    tone(880, 0.08, 0.1, 'sine', 0.12);
    tone(1318, 0.16, 0.18, 'sine', 0.12);
  },
  stumble() {
    noiseBurst(0, 0.2, 0.14);
    if (!ensureContext()) return;
    tone(160, 0, 0.22, 'sawtooth', 0.1);
  },
  gobble() {
    if (!ensureContext()) return;
    // A turkey gobble: five fast low blips, falling.
    for (let i = 0; i < 5; i += 1) tone(240 - i * 28, i * 0.07, 0.07, 'square', 0.09);
  },
  caught() {
    if (!ensureContext()) return;
    tone(392, 0, 0.25, 'sawtooth', 0.1);
    tone(311, 0.22, 0.25, 'sawtooth', 0.1);
    tone(233, 0.44, 0.5, 'sawtooth', 0.1);
  },
  escaped() {
    if (!ensureContext()) return;
    [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.12, 0.22, 'triangle', 0.12));
  },
  startMusic() {
    if (!ensureContext() || musicTimer) return;
    musicTimer = window.setInterval(() => {
      if (muted || !context) return;
      const note = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
      musicStep += 1;
      if (note > 0) tone(note, 0, 0.22, 'triangle', 0.05);
    }, 170);
  },
  stopMusic() {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() {
    return muted;
  },
};
