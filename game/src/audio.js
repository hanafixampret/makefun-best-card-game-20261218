// Synthesized sound: every noise is WebAudio oscillators and filtered
// noise made here — no audio files, no network.
let ctx = null;
let muted = false;
let musicNodes = null;

export function setMuted(value) {
  muted = value;
  if (muted) stopMusic();
  return muted;
}
export const isMuted = () => muted;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slideTo = null, delay = 0 } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.2, freq = 900, delay = 0 } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  draw: () => noiseBurst(0.12, { gain: 0.07, freq: 2400 }),
  play: () => { tone(180, 0.16, { type: 'triangle', gain: 0.22, slideTo: 90 }); noiseBurst(0.08, { gain: 0.1, freq: 700 }); },
  cast: () => { tone(660, 0.3, { type: 'sine', gain: 0.12, slideTo: 1320 }); tone(990, 0.36, { gain: 0.07, delay: 0.07 }); },
  attack: () => noiseBurst(0.16, { gain: 0.22, freq: 480 }),
  hit: () => { tone(120, 0.2, { type: 'square', gain: 0.1, slideTo: 55 }); noiseBurst(0.12, { gain: 0.16, freq: 350 }); },
  death: () => tone(320, 0.45, { type: 'sawtooth', gain: 0.07, slideTo: 60 }),
  heal: () => { tone(523, 0.25, { gain: 0.1 }); tone(784, 0.35, { gain: 0.1, delay: 0.1 }); },
  freeze: () => tone(1560, 0.4, { type: 'sine', gain: 0.08, slideTo: 2100 }),
  resonance: () => { tone(880, 0.22, { gain: 0.11 }); tone(1174, 0.3, { gain: 0.11, delay: 0.08 }); },
  turn: () => tone(440, 0.14, { type: 'triangle', gain: 0.09 }),
  error: () => tone(160, 0.18, { type: 'square', gain: 0.07, slideTo: 120 }),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, { type: 'triangle', gain: 0.16, delay: i * 0.14 })),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, { type: 'triangle', gain: 0.14, delay: i * 0.17 })),
};

// A slow candlelit pad: two detuned triangles through a lowpass, breathing.
export function startMusic() {
  const ac = ensureCtx();
  if (!ac || muted || musicNodes) return;
  const gain = ac.createGain();
  gain.gain.value = 0.035;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 620;
  const oscs = [110, 164.8, 220].map((f, i) => {
    const o = ac.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.detune.value = i * 4 - 4;
    o.connect(filter);
    o.start();
    return o;
  });
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.016;
  lfo.connect(lfoGain).connect(gain.gain);
  lfo.start();
  filter.connect(gain).connect(ac.destination);
  musicNodes = { oscs, lfo, gain };
}

export function stopMusic() {
  if (!musicNodes) return;
  for (const o of musicNodes.oscs) { try { o.stop(); } catch { /* already stopped */ } }
  try { musicNodes.lfo.stop(); } catch { /* already stopped */ }
  musicNodes = null;
}
