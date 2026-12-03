// Web Audio API Synthesizer - zero external asset dependencies
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
    this.ambientNode = null;
    this.gainNode = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      if (this.gainNode) {
        this.gainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      this.stopAmbient();
    } else {
      if (this.gainNode) {
        this.gainNode.gain.setTargetAtTime(0.35, this.ctx.currentTime, 0.05);
      }
      this.startAmbient();
      this.playChime(587.33); // D5 welcome chime
    }
    return !this.isMuted;
  }

  startAmbient() {
    if (this.isMuted || !this.ctx || this.ambientNode) return;

    // Create soothing ocean wash / synth pad
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;

    // Pink noise generation
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // Gentle ocean wave filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);

    // LFO to simulate rolling ocean waves
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.18, this.ctx.currentTime); // ~5.5s wave cycle
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(260, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const ambientGain = this.ctx.createGain();
    ambientGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

    noise.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(this.gainNode);

    lfo.start();
    noise.start();

    this.ambientNode = { noise, lfo, ambientGain };
  }

  stopAmbient() {
    if (this.ambientNode) {
      try {
        this.ambientNode.noise.stop();
        this.ambientNode.lfo.stop();
      } catch (e) {
        // ignore already stopped
      }
      this.ambientNode = null;
    }
  }

  playChime(freq = 523.25) { // C5
    if (this.isMuted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, this.ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(this.gainNode);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.4);
    } catch (e) {
      // Audio context policy
    }
  }

  playFirework() {
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // 1. Launch Whistle
      const whistle = this.ctx.createOscillator();
      const whistleGain = this.ctx.createGain();
      whistle.type = 'triangle';
      whistle.frequency.setValueAtTime(300, now);
      whistle.frequency.exponentialRampToValueAtTime(1400, now + 0.35);

      whistleGain.gain.setValueAtTime(0.08, now);
      whistleGain.gain.linearRampToValueAtTime(0.01, now + 0.35);
      whistle.connect(whistleGain);
      whistleGain.connect(this.gainNode);
      whistle.start(now);
      whistle.stop(now + 0.35);

      // 2. Explosion Boom
      const boomTime = now + 0.35;
      const bufferSize = this.ctx.sampleRate * 0.8;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.18));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, boomTime);
      filter.frequency.exponentialRampToValueAtTime(120, boomTime + 0.7);

      const boomGain = this.ctx.createGain();
      boomGain.gain.setValueAtTime(0.3, boomTime);
      boomGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.8);

      noise.connect(filter);
      filter.connect(boomGain);
      boomGain.connect(this.gainNode);

      noise.start(boomTime);
    } catch (e) {
      // Audio context policy
    }
  }

  playCelebrationChord() {
    if (this.isMuted || !this.ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    chord.forEach((freq, idx) => {
      setTimeout(() => {
        this.playChime(freq);
      }, idx * 60);
    });
  }
}

export const sound = new SoundEngine();
