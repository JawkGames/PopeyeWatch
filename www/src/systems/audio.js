/**
 * systems/audio.js
 * Merkezi Web Audio yöneticisi: önceden render edilmiş SFX buffer'larını çalar,
 * MusicSequencer'ı kontrol eder, ilk kullanıcı dokunuşunda AudioContext'i açar.
 */

import { CONFIG } from '../config.js';
import { saveSystem } from './save.js';
import { renderAllSfxBuffers } from '../audio/sfx-synth.js';
import { MusicSequencer } from '../audio/music-sequencer.js';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.buffers = {};
    this.sequencer = new MusicSequencer();
    this.unlocked = false;
    this.pendingTrack = null;
    this._bindUnlockEvents();
  }

  _bindUnlockEvents() {
    const unlock = () => {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      if (this.pendingTrack) {
        const track = this.pendingTrack;
        this.pendingTrack = null;
        this.playMusic(track);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.sequencer.attach(this.ctx, this.musicGain);
      this.syncVolumes();
    } catch (err) {
      console.warn('[audio] AudioContext başlatılamadı:', err);
    }
    return this.ctx;
  }

  async initBuffers() {
    this.buffers = await renderAllSfxBuffers();
  }

  syncVolumes() {
    if (!this.masterGain) return;
    const now = this.ctx.currentTime;
    const musicOn = saveSystem.getSetting('music');
    const sfxOn = saveSystem.getSetting('sfx');
    this.masterGain.gain.setValueAtTime(CONFIG.audio.masterVolume, now);
    this.musicGain.gain.setValueAtTime(musicOn ? CONFIG.audio.defaultMusicVolume : 0, now);
    this.sfxGain.gain.setValueAtTime(sfxOn ? CONFIG.audio.defaultSfxVolume : 0, now);
  }

  playSfx(id, pitchMult = 1) {
    if (!saveSystem.getSetting('sfx')) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const buf = this.buffers[id];
    if (!buf) return;

    const meta = CONFIG.audio.sfx[id] || { volume: 0.75, pitchJitter: 0 };
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const jitter = meta.pitchJitter ? (Math.random() * 2 - 1) * meta.pitchJitter : 0;
    src.playbackRate.value = Math.max(0.5, Math.min(2.0, pitchMult + jitter));

    const g = this.ctx.createGain();
    g.gain.value = meta.volume;

    src.connect(g);
    g.connect(this.sfxGain);
    src.start(0);
  }

  playMusic(trackKey) {
    this.ensureContext();
    if (!this.ctx) {
      this.pendingTrack = trackKey;
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.pendingTrack = trackKey;
      this.ctx.resume().then(() => {
        this.sequencer.play(trackKey);
      }).catch(() => {});
    }
    this.syncVolumes();
    this.sequencer.play(trackKey);
  }

  stopMusic() {
    this.sequencer.stop();
  }

  setSpinachMode(active) {
    this.sequencer.setSpinachMode(active);
  }
}

export const audioSystem = new AudioManager();
