/**
 * audio/sfx-synth.js
 * Tüm oyun ses efektlerini Web Audio API (OfflineAudioContext) ile prosedürel olarak
 * sentezler ve açılışta AudioBuffer haritasına render eder. Harici ses dosyası kullanmaz.
 */

const SAMPLE_RATE = 44100;

function createNoiseBuffer(ctx, durationSec) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buf = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

async function renderBuffer(durationSec, buildFn) {
  const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OfflineCtx) return null;
  const frames = Math.max(1, Math.ceil(SAMPLE_RATE * durationSec));
  const ctx = new OfflineCtx(1, frames, SAMPLE_RATE);
  buildFn(ctx, durationSec);
  return await ctx.startRendering();
}

function addTone(ctx, {
  type = 'sine',
  freqStart = 440,
  freqEnd = null,
  start = 0,
  dur = 0.2,
  gain = 0.35,
  attack = 0.008,
  filterFreq = null
}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  if (freqEnd !== null && freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + dur);
  }

  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + Math.min(attack, dur * 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

  if (filterFreq) {
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(filterFreq, start);
    osc.connect(flt);
    flt.connect(g);
  } else {
    osc.connect(g);
  }
  g.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function addNoise(ctx, {
  start = 0,
  dur = 0.25,
  gain = 0.3,
  filterType = 'bandpass',
  freqStart = 1200,
  freqEnd = null,
  q = 1.4
}) {
  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, dur + 0.05);

  const flt = ctx.createBiquadFilter();
  flt.type = filterType;
  flt.Q.setValueAtTime(q, start);
  flt.frequency.setValueAtTime(freqStart, start);
  if (freqEnd !== null) {
    flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + dur);
  }

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

  src.connect(flt);
  flt.connect(g);
  g.connect(ctx.destination);
  src.start(start);
  src.stop(start + dur + 0.02);
}

const SFX_RECIPES = {
  throw: () => renderBuffer(0.22, (ctx) => {
    addNoise(ctx, { dur: 0.18, gain: 0.22, filterType: 'bandpass', freqStart: 500, freqEnd: 1700, q: 2.2 });
    addTone(ctx, { type: 'sine', freqStart: 320, freqEnd: 640, dur: 0.15, gain: 0.18 });
  }),

  // Cam şişe: parlak cam tınısı + pop
  catch_bottle: () => renderBuffer(0.28, (ctx) => {
    addTone(ctx, { type: 'sine', freqStart: 1280, freqEnd: 1620, dur: 0.14, gain: 0.32 });
    addTone(ctx, { type: 'triangle', freqStart: 2560, freqEnd: 2480, dur: 0.22, gain: 0.22 });
    addTone(ctx, { type: 'sine', freqStart: 540, freqEnd: 920, dur: 0.09, gain: 0.24 });
  }),

  // Ananas: tok, sıcak tık-pop
  catch_pineapple: () => renderBuffer(0.24, (ctx) => {
    addTone(ctx, { type: 'triangle', freqStart: 280, freqEnd: 520, dur: 0.11, gain: 0.42 });
    addTone(ctx, { type: 'sine', freqStart: 420, freqEnd: 210, dur: 0.14, gain: 0.32 });
    addTone(ctx, { type: 'sine', freqStart: 780, freqEnd: 960, start: 0.05, dur: 0.12, gain: 0.2 });
  }),

  // Çekiç: metalik çınlama
  catch_hammer: () => renderBuffer(0.32, (ctx) => {
    addTone(ctx, { type: 'square', freqStart: 920, freqEnd: 880, dur: 0.18, gain: 0.16, filterFreq: 2800 });
    addTone(ctx, { type: 'triangle', freqStart: 1480, freqEnd: 1420, dur: 0.28, gain: 0.26 });
    addTone(ctx, { type: 'sine', freqStart: 2210, freqEnd: 2180, dur: 0.24, gain: 0.16 });
  }),

  // Çapa: ağır metalik çan + derin vurgu
  catch_anchor: () => renderBuffer(0.38, (ctx) => {
    addTone(ctx, { type: 'triangle', freqStart: 170, freqEnd: 95, dur: 0.22, gain: 0.45 });
    addTone(ctx, { type: 'square', freqStart: 520, freqEnd: 495, dur: 0.28, gain: 0.18, filterFreq: 1800 });
    addTone(ctx, { type: 'sine', freqStart: 1040, freqEnd: 1020, dur: 0.34, gain: 0.24 });
  }),

  // Suya düşme: şlap + yükselen köpük baloncukları
  splash: () => renderBuffer(0.45, (ctx) => {
    addNoise(ctx, { dur: 0.36, gain: 0.38, filterType: 'bandpass', freqStart: 1500, freqEnd: 360, q: 0.9 });
    addTone(ctx, { type: 'sine', freqStart: 220, freqEnd: 95, dur: 0.16, gain: 0.3 });
    addTone(ctx, { type: 'sine', freqStart: 380, freqEnd: 740, start: 0.09, dur: 0.09, gain: 0.16 });
    addTone(ctx, { type: 'sine', freqStart: 480, freqEnd: 920, start: 0.16, dur: 0.11, gain: 0.14 });
  }),

  // Kaçırma uyarısı
  miss: () => renderBuffer(0.46, (ctx) => {
    addTone(ctx, { type: 'sawtooth', freqStart: 310, freqEnd: 230, start: 0, dur: 0.18, gain: 0.24, filterFreq: 1200 });
    addTone(ctx, { type: 'sawtooth', freqStart: 220, freqEnd: 145, start: 0.17, dur: 0.26, gain: 0.26, filterFreq: 950 });
  }),

  // Bomba yakalandı: patlama
  bomb_hit: () => renderBuffer(0.62, (ctx) => {
    addNoise(ctx, { dur: 0.55, gain: 0.55, filterType: 'lowpass', freqStart: 1600, freqEnd: 140, q: 0.8 });
    addTone(ctx, { type: 'sawtooth', freqStart: 160, freqEnd: 38, dur: 0.45, gain: 0.48, filterFreq: 520 });
  }),

  // Bomba denize düştü (bonus)
  dodge_bonus: () => renderBuffer(0.32, (ctx) => {
    addTone(ctx, { type: 'triangle', freqStart: 660, freqEnd: 660, start: 0, dur: 0.11, gain: 0.28 });
    addTone(ctx, { type: 'triangle', freqStart: 990, freqEnd: 1020, start: 0.09, dur: 0.2, gain: 0.32 });
  }),

  // Kombo artışı
  combo_up: () => renderBuffer(0.36, (ctx) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      addTone(ctx, { type: 'triangle', freqStart: f, freqEnd: f * 1.02, start: idx * 0.06, dur: 0.14, gain: 0.26 });
    });
  }),

  // Ispanak modu güç açılışı (denizci kahraman fanfarı)
  spinach_power: () => renderBuffer(0.75, (ctx) => {
    const notes = [
      { f: 392, t: 0.00, d: 0.11 },
      { f: 523.25, t: 0.10, d: 0.11 },
      { f: 659.25, t: 0.20, d: 0.12 },
      { f: 783.99, t: 0.31, d: 0.38 }
    ];
    for (const n of notes) {
      addTone(ctx, { type: 'sawtooth', freqStart: n.f, freqEnd: n.f, start: n.t, dur: n.d, gain: 0.22, filterFreq: 2400 });
      addTone(ctx, { type: 'triangle', freqStart: n.f * 2, freqEnd: n.f * 2, start: n.t, dur: n.d, gain: 0.14 });
    }
  }),

  // Yumruk şok dalgası
  punch_wave: () => renderBuffer(0.45, (ctx) => {
    addTone(ctx, { type: 'sawtooth', freqStart: 560, freqEnd: 110, dur: 0.32, gain: 0.38, filterFreq: 2100 });
    addNoise(ctx, { dur: 0.26, gain: 0.34, filterType: 'bandpass', freqStart: 2200, freqEnd: 420, q: 1.5 });
    addTone(ctx, { type: 'sine', freqStart: 140, freqEnd: 55, dur: 0.25, gain: 0.45 });
  }),

  // Bluto kızarma uyarısı
  bluto_warn: () => renderBuffer(0.42, (ctx) => {
    addTone(ctx, { type: 'sawtooth', freqStart: 135, freqEnd: 185, start: 0, dur: 0.18, gain: 0.28, filterFreq: 750 });
    addTone(ctx, { type: 'sawtooth', freqStart: 165, freqEnd: 220, start: 0.2, dur: 0.19, gain: 0.3, filterFreq: 850 });
  }),

  // Bluto çekiç vuruşu (derin bum!)
  bluto_slam: () => renderBuffer(0.55, (ctx) => {
    addTone(ctx, { type: 'sine', freqStart: 145, freqEnd: 38, dur: 0.42, gain: 0.62 });
    addNoise(ctx, { dur: 0.34, gain: 0.44, filterType: 'lowpass', freqStart: 950, freqEnd: 180, q: 0.8 });
    addTone(ctx, { type: 'triangle', freqStart: 240, freqEnd: 75, dur: 0.24, gain: 0.35 });
  }),

  // Bluto sersemleme
  bluto_stun: () => renderBuffer(0.52, (ctx) => {
    addTone(ctx, { type: 'sine', freqStart: 1180, freqEnd: 1620, start: 0.0, dur: 0.14, gain: 0.25 });
    addTone(ctx, { type: 'sine', freqStart: 1520, freqEnd: 1120, start: 0.14, dur: 0.14, gain: 0.25 });
    addTone(ctx, { type: 'sine', freqStart: 1220, freqEnd: 1740, start: 0.28, dur: 0.18, gain: 0.24 });
  }),

  // 200 / 500 puan TEMİZ SAYFA fanfarı
  clean_slate: () => renderBuffer(0.85, (ctx) => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      addTone(ctx, { type: 'triangle', freqStart: f, freqEnd: f, start: idx * 0.09, dur: 0.34, gain: 0.28 });
      addTone(ctx, { type: 'sine', freqStart: f * 0.5, freqEnd: f * 0.5, start: idx * 0.09, dur: 0.34, gain: 0.16 });
    });
  }),

  // Oyun sonu
  game_over: () => renderBuffer(0.95, (ctx) => {
    const notes = [
      { f: 392, t: 0.0, d: 0.2 },
      { f: 349.23, t: 0.2, d: 0.2 },
      { f: 329.63, t: 0.4, d: 0.2 },
      { f: 261.63, t: 0.6, d: 0.34 }
    ];
    for (const n of notes) {
      addTone(ctx, { type: 'sawtooth', freqStart: n.f, freqEnd: n.f * 0.96, start: n.t, dur: n.d, gain: 0.22, filterFreq: 1300 });
    }
  }),

  // Menü buton tıkı
  ui_click: () => renderBuffer(0.09, (ctx) => {
    addTone(ctx, { type: 'triangle', freqStart: 760, freqEnd: 1180, dur: 0.06, gain: 0.28 });
  }),

  // Kayık hareket sesi (hafif kürek / su yarma)
  move_boat: () => renderBuffer(0.14, (ctx) => {
    addNoise(ctx, { dur: 0.11, gain: 0.16, filterType: 'bandpass', freqStart: 700, freqEnd: 1200, q: 1.8 });
    addTone(ctx, { type: 'sine', freqStart: 190, freqEnd: 270, dur: 0.09, gain: 0.12 });
  })
};

/**
 * Tüm SFX buffer'larını üretip { id: AudioBuffer } sözlüğü döndürür.
 */
export async function renderAllSfxBuffers() {
  const result = {};
  const keys = Object.keys(SFX_RECIPES);
  for (const key of keys) {
    try {
      result[key] = await SFX_RECIPES[key]();
    } catch (err) {
      console.warn(`[sfx-synth] ${key} render edilemedi:`, err);
      result[key] = null;
    }
  }
  return result;
}
