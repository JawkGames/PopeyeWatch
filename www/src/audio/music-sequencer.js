/**
 * audio/music-sequencer.js
 * Neşeli denizci havasında, modern chiptune + hafif orkestra karışımı 3+1 kanallı
 * (melodi, bas, davul + ıspanak modu ekstra arpej katmanı) Web Audio sekanslayıcı.
 * Menü ve oyun temaları ayrıdır; ıspanak modunda tempo hızlanır.
 */

// MIDI notadan frekansa dönüşüm
function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 16 adımlık (2 ölçü, sekizlik) özgün neşeli denizci temaları (C Majör / A Minör dokunuşlu)
const TRACKS = {
  menu: {
    bpm: 112,
    melody: [
      72, 0, 76, 79, 76, 0, 74, 72,
      74, 0, 79, 76, 74, 0, 72, 0,
      72, 74, 76, 79, 81, 0, 79, 76,
      74, 76, 74, 72, 71, 0, 72, 0
    ],
    bass: [
      48, 0, 55, 0, 48, 0, 55, 0,
      50, 0, 55, 0, 48, 0, 55, 0,
      53, 0, 57, 0, 48, 0, 55, 0,
      50, 0, 55, 0, 48, 55, 48, 0
    ],
    drums: [
      'k', '.', 'h', '.', 's', '.', 'h', '.',
      'k', '.', 'h', '.', 's', '.', 'h', 'h',
      'k', '.', 'h', '.', 's', '.', 'h', '.',
      'k', 'k', 'h', '.', 's', '.', 'h', '.'
    ]
  },
  game: {
    bpm: 136,
    melody: [
      76, 79, 84, 79, 76, 74, 72, 74,
      76, 79, 76, 74, 72, 0, 67, 0,
      72, 76, 79, 81, 79, 76, 74, 79,
      81, 79, 76, 74, 72, 74, 72, 0
    ],
    bass: [
      48, 0, 55, 0, 48, 0, 52, 55,
      48, 0, 55, 0, 50, 0, 55, 0,
      53, 0, 57, 0, 48, 0, 55, 0,
      50, 55, 50, 55, 48, 0, 55, 0
    ],
    drums: [
      'k', 'h', 's', 'h', 'k', 'h', 's', 'h',
      'k', 'h', 's', 'h', 'k', 'k', 's', 'h',
      'k', 'h', 's', 'h', 'k', 'h', 's', 'h',
      'k', 'h', 's', 'k', 's', 'h', 'k', 'h'
    ],
    powerArp: [
      84, 88, 91, 88, 84, 88, 91, 96,
      86, 89, 91, 89, 84, 88, 91, 88,
      89, 93, 96, 93, 84, 88, 91, 88,
      86, 91, 95, 91, 84, 88, 91, 96
    ]
  }
};

export class MusicSequencer {
  constructor() {
    this.ctx = null;
    this.outputNode = null;
    this.noiseBuffer = null;
    this.currentTrackKey = null;
    this.isPlaying = false;
    this.isSpinachBoost = false;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.timerId = null;
  }

  attach(audioCtx, outputNode) {
    this.ctx = audioCtx;
    this.outputNode = outputNode;
    // Hi-hat / trampet için tek seferlik kısa gürültü tamponu
    const len = Math.floor(audioCtx.sampleRate * 0.12);
    this.noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  play(trackKey) {
    if (!TRACKS[trackKey]) return;
    if (this.isPlaying && this.currentTrackKey === trackKey) return;

    this.currentTrackKey = trackKey;
    this.stepIndex = 0;
    this.isPlaying = true;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.06;
    }
    this._startLoop();
  }

  stop() {
    this.isPlaying = false;
    this.currentTrackKey = null;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  setSpinachMode(enabled) {
    this.isSpinachBoost = Boolean(enabled);
  }

  _startLoop() {
    if (this.timerId) clearInterval(this.timerId);
    this.timerId = setInterval(() => this._scheduler(), 35);
  }

  _scheduler() {
    if (!this.isPlaying || !this.ctx || !this.outputNode) return;
    if (this.ctx.state !== 'running') return;

    const track = TRACKS[this.currentTrackKey];
    if (!track) return;

    const bpm = this.isSpinachBoost && this.currentTrackKey === 'game'
      ? track.bpm * 1.24
      : track.bpm;
    const stepDur = (60 / bpm) * 0.5; // sekizlik nota

    if (this.nextNoteTime < this.ctx.currentTime - 0.2) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }

    while (this.nextNoteTime < this.ctx.currentTime + 0.16) {
      this._scheduleStep(track, this.stepIndex, this.nextNoteTime, stepDur);
      this.stepIndex = (this.stepIndex + 1) % track.melody.length;
      this.nextNoteTime += stepDur;
    }
  }

  _scheduleStep(track, idx, time, dur) {
    // 1) Melodi (parlak chiptune + yumuşak akordeon/üflemeli tınısı)
    const mNote = track.melody[idx];
    if (mNote > 0) {
      this._playVoice(midiToFreq(mNote), time, dur * 0.86, 'square', 0.11, 2100);
      this._playVoice(midiToFreq(mNote), time, dur * 0.9, 'triangle', 0.12, 3200);
    }

    // 2) Bas (sıcak orkestral pizzicato/tuba)
    const bNote = track.bass[idx];
    if (bNote > 0) {
      this._playVoice(midiToFreq(bNote), time, dur * 0.85, 'triangle', 0.22, 650);
    }

    // 3) Davul
    const dHit = track.drums[idx];
    if (dHit === 'k') this._playKick(time);
    else if (dHit === 's') this._playSnare(time);
    else if (dHit === 'h') this._playHat(time);

    // 4) Ispanak Modu ekstra yüksek enerji arpej katmanı
    if (this.isSpinachBoost && track.powerArp) {
      const aNote = track.powerArp[idx];
      if (aNote > 0) {
        this._playVoice(midiToFreq(aNote), time, dur * 0.45, 'sawtooth', 0.075, 3400);
      }
    }
  }

  _playVoice(freq, time, dur, type, vol, cutoff) {
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(flt);
    flt.connect(gain);
    gain.connect(this.outputNode);

    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  _playKick(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);

    osc.connect(gain);
    gain.connect(this.outputNode);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  _playSnare(time) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.setValueAtTime(1200, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);

    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.outputNode);
    src.start(time);
    src.stop(time + 0.1);
  }

  _playHat(time) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.setValueAtTime(5200, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.055, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.outputNode);
    src.start(time);
    src.stop(time + 0.05);
  }
}
