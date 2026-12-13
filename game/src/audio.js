// Emberfin Lake sound: every noise is synthesized with WebAudio — cast
// whoosh, bobber plop, the bite bell, reel clicks, splash, coin and a
// small catch arpeggio. No audio files, nothing loaded, M mutes.

class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  wake() {
    // Only open the audio device after a real user gesture, so the page
    // stays silent (and console-clean) until the player first acts.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.context = new AudioCtor();
    this.master = this.context.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.context.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freqFrom, freqTo, seconds, type = 'sine', volume = 0.2, delay = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  noise(seconds, filterFrom, filterTo, volume = 0.18, delay = 0) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const frames = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, frames, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFrom, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, filterTo), start + seconds);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(start);
  }

  castWhoosh() { this.noise(0.35, 500, 2400, 0.14); }
  bobberPlop() { this.tone(420, 140, 0.16, 'sine', 0.22); this.noise(0.12, 900, 300, 0.08); }
  biteBell() { this.tone(1560, 1560, 0.14, 'triangle', 0.2); this.tone(2090, 2090, 0.2, 'triangle', 0.16, 0.09); }
  hookSet() { this.noise(0.18, 700, 2600, 0.16); this.tone(300, 620, 0.14, 'triangle', 0.14); }
  reelClick() { this.noise(0.03, 3200, 3200, 0.05); }
  splash(big = false) { this.noise(big ? 0.5 : 0.28, 1100, 350, big ? 0.24 : 0.14); }
  lineSnap() { this.tone(900, 120, 0.22, 'sawtooth', 0.12); this.noise(0.1, 4000, 800, 0.1); }
  coin() { this.tone(1320, 1320, 0.09, 'square', 0.07); this.tone(1760, 1760, 0.16, 'square', 0.07, 0.07); }
  denied() { this.tone(220, 180, 0.18, 'triangle', 0.14); }
  catchFanfare(rarityStars = 1) {
    const notes = [523, 659, 784, 1047, 1319];
    const count = Math.min(notes.length, 2 + rarityStars);
    for (let i = 0; i < count; i += 1) this.tone(notes[i], notes[i], 0.22, 'triangle', 0.16, i * 0.09);
    this.splash(true);
  }
  birdsong() {
    const base = 2400 + Math.random() * 900;
    this.tone(base, base * 1.25, 0.09, 'sine', 0.035);
    this.tone(base * 1.1, base * 0.9, 0.11, 'sine', 0.03, 0.13);
  }
}
