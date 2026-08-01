type Tone = 'dash' | 'collect' | 'perfect' | 'graze' | 'rush' | 'hit' | 'win' | 'lose';

export class AudioService {
  private context?: AudioContext;
  private muted = false;
  private musicTimer?: number;
  private musicStep = 0;
  private musicIntensity = 0;

  private static readonly melody = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66] as const;

  public unlock(): void {
    if (!this.context) {
      this.context = new AudioContext();
    }
    if (this.context.state !== 'running') {
      void this.context.resume().then(() => {
        this.startMusic();
      });
    } else {
      this.startMusic();
    }
  }

  public toggleMuted(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
      if (this.context?.state === 'running') void this.context.suspend();
    }
    if (!this.muted) this.unlock();
    return this.muted;
  }

  public suspend(): void {
    this.stopMusic();
    if (this.context?.state === 'running') void this.context.suspend();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicIntensity(intensity: number): void {
    const nextIntensity = Math.max(0, Math.min(3, Math.floor(intensity)));
    if (nextIntensity === this.musicIntensity) return;
    this.musicIntensity = nextIntensity;
    if (this.musicTimer !== undefined) {
      this.stopMusic();
      this.startMusic();
    }
  }

  public play(tone: Tone, combo = 0): void {
    if (this.muted || !this.context || this.context.state !== 'running') return;
    const now = this.context.currentTime;
    const presets: Record<Tone, readonly [number, number, number, OscillatorType]> = {
      dash: [260, 470, 0.11, 'sine'],
      collect: [520 + Math.min(combo, 5) * 45, 780 + Math.min(combo, 5) * 55, 0.16, 'triangle'],
      perfect: [660 + Math.min(combo, 5) * 35, 1_120 + Math.min(combo, 5) * 45, 0.22, 'sine'],
      graze: [860, 1_120, 0.08, 'triangle'],
      rush: [330, 990, 0.38, 'triangle'],
      hit: [150, 70, 0.2, 'sawtooth'],
      win: [520, 1_040, 0.5, 'triangle'],
      lose: [220, 110, 0.38, 'sine'],
    };
    const [from, to, duration, type] = presets[tone];
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);
    gain.gain.setValueAtTime(tone === 'hit' ? 0.085 : 0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  private startMusic(): void {
    if (this.muted || !this.context || this.context.state !== 'running' || this.musicTimer !== undefined) return;
    this.playMusicNote();
    const intervalMs = [480, 440, 400, 350][this.musicIntensity] ?? 480;
    this.musicTimer = window.setInterval(() => {
      this.playMusicNote();
    }, intervalMs);
  }

  private stopMusic(): void {
    if (this.musicTimer === undefined) return;
    window.clearInterval(this.musicTimer);
    this.musicTimer = undefined;
  }

  private playMusicNote(): void {
    const context = this.context;
    if (!context || context.state !== 'running') return;
    const melodyIndex = (this.musicStep + this.musicIntensity * 2) % AudioService.melody.length;
    const frequency = AudioService.melody[melodyIndex];
    if (frequency === undefined) return;
    const now = context.currentTime;
    this.createMusicVoice(context, frequency, now, 0.028, 'sine');
    if (this.musicIntensity >= 2 && this.musicStep % 4 === 0) {
      this.createMusicVoice(context, frequency / 2, now, 0.012, 'triangle');
    }
    this.musicStep = (this.musicStep + 1) % AudioService.melody.length;
  }

  private createMusicVoice(context: AudioContext, frequency: number, now: number, volume: number, type: OscillatorType): void {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.4);
  }
}

export const audioService = new AudioService();
