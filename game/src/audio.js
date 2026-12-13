// Sonido sintetizado: agua, carrete, salpicadura y una marimba suave de fondo.
// Nada se carga de la red; todo nace de osciladores y ruido filtrado.
let ctx = null;
let muted = false;
let musicTimer = 0;
let noteIndex = 0;
// Escala pentatónica cálida, como marimba de pueblo al atardecer.
const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3];
const MELODY = [0, 2, 4, 2, 3, 4, 5, 4, 2, 1, 2, 0, -1, 0, 2, -1];

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, filterFreq, gain = 0.15, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 1800, 0.06); tone(700, 0.3, 'sine', 0.03, 300); },
  splash(big = false) { noise(big ? 0.5 : 0.28, big ? 900 : 1400, big ? 0.22 : 0.12); },
  plip() { tone(880, 0.12, 'sine', 0.06, 520); },
  bite() { tone(1180, 0.1, 'square', 0.05); tone(1180, 0.12, 'square', 0.05, null, 0.13); },
  hook() { noise(0.2, 2400, 0.1); tone(500, 0.18, 'triangle', 0.1, 900); },
  reel() { tone(1400 + Math.random() * 300, 0.05, 'square', 0.018); },
  snap() { noise(0.15, 3000, 0.18); tone(900, 0.25, 'sawtooth', 0.06, 200); },
  escape() { tone(600, 0.4, 'sine', 0.07, 240); },
  catchFish() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.09)); noise(0.4, 1000, 0.1); },
  coin() { tone(1568, 0.09, 'square', 0.05); tone(2093, 0.16, 'square', 0.05, null, 0.08); },
  buy() { tone(784, 0.12, 'triangle', 0.09); tone(1175, 0.2, 'triangle', 0.09, null, 0.1); },
  denied() { tone(220, 0.2, 'square', 0.05); },
  dayEnd() { [392, 523, 659, 523].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, null, i * 0.16)); },
};

// Marimba tranquila mientras se pesca; se calla en la tienda.
export function updateMusic(dt, playing) {
  if (!ctx || muted || !playing) return;
  musicTimer -= dt;
  if (musicTimer <= 0) {
    musicTimer = 0.46;
    const step = MELODY[noteIndex % MELODY.length];
    noteIndex += 1;
    if (step >= 0) tone(SCALE[step], 0.5, 'triangle', 0.035);
    if (noteIndex % 8 === 0) tone(130.8, 0.9, 'sine', 0.04);
  }
}
