import type { LangCode } from '@/i18n/types';

class RadioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private staticGain: GainNode | null = null;
  private carrierGain: GainNode | null = null;
  private staticFilter: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private carrierOsc: OscillatorNode | null = null;
  private running = false;

  public start(lockStrength: number): void {
    if (typeof window === 'undefined' || this.running) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.24, ctx.currentTime + 0.35);
      master.connect(ctx.destination);

      // Radio band static noise
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1400, ctx.currentTime);
      bandpass.Q.setValueAtTime(1.1, ctx.currentTime);

      const staticGain = ctx.createGain();
      staticGain.gain.setValueAtTime(
        Math.max(0.015, 0.14 * (1 - lockStrength * 0.88)),
        ctx.currentTime,
      );

      noise.connect(bandpass);
      bandpass.connect(staticGain);
      staticGain.connect(master);

      // 58Hz night-booth carrier hum (rises gently when locked on dead mark)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(58, ctx.currentTime);

      const carrierGain = ctx.createGain();
      carrierGain.gain.setValueAtTime(0.02 + lockStrength * 0.12, ctx.currentTime);

      osc.connect(carrierGain);
      carrierGain.connect(master);

      noise.start();
      osc.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.staticGain = staticGain;
      this.carrierGain = carrierGain;
      this.staticFilter = bandpass;
      this.noiseSource = noise;
      this.carrierOsc = osc;
      this.running = true;
    } catch {
      this.running = false;
    }
  }

  public updateTuning(freqMhz: number, lockStrength: number): void {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    try {
      this.staticFilter?.frequency.setTargetAtTime(750 + (freqMhz - 88) * 90, now, 0.04);
      this.staticGain?.gain.setTargetAtTime(
        Math.max(0.012, 0.14 * (1 - lockStrength * 0.9)),
        now,
        0.05,
      );
      this.carrierGain?.gain.setTargetAtTime(0.015 + lockStrength * 0.13, now, 0.06);
    } catch {
      // ignore
    }
  }

  public playLockPing(): void {
    if (!this.ctx || !this.masterGain || !this.running) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1046, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch {
      // ignore
    }
  }

  public speak(text: string, lang: LangCode): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.pitch = 0.72;
      utter.rate = 0.85;
      utter.volume = 0.8;
      utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'es' ? 'es-ES' : 'en-US';
      window.speechSynthesis.speak(utter);
    } catch {
      // Safe fallback: full transcript stays on screen
    }
  }

  public stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    try {
      this.noiseSource?.stop();
      this.carrierOsc?.stop();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close();
      }
    } catch {
      // ignore
    } finally {
      this.ctx = null;
      this.masterGain = null;
      this.staticGain = null;
      this.carrierGain = null;
      this.staticFilter = null;
      this.noiseSource = null;
      this.carrierOsc = null;
      this.running = false;
    }
  }
}

export const radioAudio = new RadioAudioEngine();
