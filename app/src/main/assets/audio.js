/* Süper Futbol 2.0 — Çevrimdışı Web Audio Stadyum ve Maç Ses Motoru */
(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.crowdNode = null;
      this.crowdGain = null;
    }

    unlock() {
      if (!this.enabled) return;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this._startAmbientCrowd();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
    }

    _startAmbientCrowd() {
      if (!this.ctx || this.crowdNode) return;
      const sr = this.ctx.sampleRate;
      const len = sr * 2.5;
      const buffer = this.ctx.createBuffer(1, len, sr);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.04 * white) / 1.04;
        data[i] = last * 1.8;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 540;
      filter.Q.value = 0.8;

      const gain = this.ctx.createGain();
      gain.gain.value = this.enabled ? 0.032 : 0.0;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();

      this.crowdNode = src;
      this.crowdGain = gain;
    }

    toggle(buttonEl) {
      this.enabled = !this.enabled;
      if (buttonEl) buttonEl.textContent = this.enabled ? '🔊' : '🔇';
      if (this.crowdGain && this.ctx) {
        this.crowdGain.gain.setTargetAtTime(
          this.enabled ? 0.032 : 0.0,
          this.ctx.currentTime,
          0.08
        );
      }
      if (this.enabled) {
        this.unlock();
        this.playClick();
      }
    }

    playClick() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(560, t);
      osc.frequency.exponentialRampToValueAtTime(840, t + 0.055);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    }

    playWhistle(longMode) {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const dur = longMode ? 0.65 : 0.28;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const master = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(2860, t);
      osc2.frequency.setValueAtTime(2990, t);

      lfo.frequency.setValueAtTime(35, t);
      lfoGain.gain.setValueAtTime(115, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      master.gain.setValueAtTime(0.001, t);
      master.gain.linearRampToValueAtTime(0.17, t + 0.025);
      master.gain.setValueAtTime(0.15, t + dur - 0.06);
      master.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc1.connect(master);
      osc2.connect(master);
      master.connect(this.ctx.destination);

      osc1.start(t);
      osc2.start(t);
      lfo.start(t);
      osc1.stop(t + dur + 0.02);
      osc2.stop(t + dur + 0.02);
      lfo.stop(t + dur + 0.02);
    }

    playPass() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.085);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    }

    playSkillDash() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(920, t + 0.16);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    }

    playTackle() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const bufSize = Math.floor(this.ctx.sampleRate * 0.18);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(t);
      src.stop(t + 0.19);
    }

    playKick(power, superShot) {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = superShot ? 'sawtooth' : 'sine';
      const baseFreq = superShot ? 250 : 130 + (power || 0.6) * 55;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + (superShot ? 0.24 : 0.13));
      gain.gain.setValueAtTime(superShot ? 0.34 : 0.24 + (power || 0.6) * 0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (superShot ? 0.26 : 0.14));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + (superShot ? 0.27 : 0.15));
    }

    playPostHit() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(205, t + 0.26);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.29);
    }

    playSave() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(86, t + 0.12);
      gain.gain.setValueAtTime(0.23, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    }

    playGoalFanfare(isBlueGoal) {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const notes = isBlueGoal ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 349.23, 311.13];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        const start = t + idx * 0.11;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.4);
      });

      // Stadyum gol coşkusu
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.25);
      const buf = this.ctx.createBuffer(1, len, sr);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * 0.45;
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 1.28);
    }
  }

  global.SuperFutbolAudio = new SoundEngine();
})(window);
