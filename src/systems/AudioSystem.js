export class AudioSystem {
  constructor() {
    this.context = null;
    this.master = null;
    this.oscillator = null;
    this.enabled = true; this.volume = 0.16;
  }

  initialize() {
    if (this.context || !this.enabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.context.destination);
    this.oscillator = this.context.createOscillator();
    const thrusterGain = this.context.createGain();
    this.oscillator.type = 'sawtooth';
    this.oscillator.frequency.value = 62;
    thrusterGain.gain.value = 0.018;
    this.oscillator.connect(thrusterGain);
    thrusterGain.connect(this.master);
    this.oscillator.start();
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.master) this.master.gain.value = enabled ? this.volume : 0;
  }

  play(frequency, duration, type = 'sine', volume = 0.12) {
    if (!this.enabled || !this.context || !this.master) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    gain.gain.setValueAtTime(volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }

  collect() {
    this.play(880, 0.2, 'sine', 0.16);
  }

  hit() {
    this.play(95, 0.32, 'triangle', 0.2);
  }

  resume() {
    this.context?.resume();
  }

  dispose() {
    this.oscillator?.stop();
    this.context?.close();
  }
}
