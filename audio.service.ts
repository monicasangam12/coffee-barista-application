import { Injectable } from '@angular/core';
@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  constructor() {
    // AudioContext will be initialized on first user interaction due to browser policies
  }
  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    return this.soundEnabled;
  }
  isSoundEnabled() {
    return this.soundEnabled;
  }
  // Chime: order placed (C5 -> E5 -> G5 -> C6)
  playOrderPlaced() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      const ctx = this.ctx!;
      const now = ctx.currentTime;
      
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.45);
      });
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }
  // Steam/Brew sound: preparing order
  playBrewing() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      const ctx = this.ctx!;
      const now = ctx.currentTime;
      const duration = 1.5; // duration in seconds
      
      // We will generate brief steam hiss using filtered white noise
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + duration);
      filter.Q.setValueAtTime(1.5, now);
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.2);
      gain.gain.linearRampToValueAtTime(0.08, now + duration - 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      // Add a low bubbling espresso pump oscillator
      const pump = ctx.createOscillator();
      const pumpGain = ctx.createGain();
      pump.type = 'sawtooth';
      pump.frequency.setValueAtTime(55, now); // Low hum
      
      // Modulate volume slightly to sound like bubbles / pump
      const modulator = ctx.createOscillator();
      const modulatorGain = ctx.createGain();
      modulator.frequency.setValueAtTime(12, now); // 12Hz wobble
      modulatorGain.gain.setValueAtTime(15, now);
      
      pumpGain.gain.setValueAtTime(0, now);
      pumpGain.gain.linearRampToValueAtTime(0.06, now + 0.1);
      pumpGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      modulator.connect(modulatorGain);
      modulatorGain.connect(pump.frequency); // Frequency modulation
      
      pump.connect(pumpGain);
      pumpGain.connect(ctx.destination);
      
      noise.start(now);
      noise.stop(now + duration);
      
      pump.start(now);
      pump.stop(now + duration);
      
      modulator.start(now);
      modulator.stop(now + duration);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }
  // Ding: order completed
  playOrderCompleted() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      const ctx = this.ctx!;
      const now = ctx.currentTime;
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      
      // High clean chime note + overtone
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1567.98, now); // G6
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.18, now + 0.01);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(2093.00, now); // C7 overtone
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.linearRampToValueAtTime(0.06, now + 0.01);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      
      osc1.start(now);
      osc1.stop(now + 0.85);
      
      osc2.start(now);
      osc2.stop(now + 0.45);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }
  // Alert: low stock warning
  playAlert() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      const ctx = this.ctx!;
      const now = ctx.currentTime;
      
      // Soft double beep
      [0, 0.25].forEach(delay => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now + delay); // A4
        
        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.1, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.12);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + delay);
        osc.stop(now + delay + 0.15);
      });
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }
}
