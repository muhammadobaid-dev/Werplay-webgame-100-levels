import { GAME } from '../constants';

export type RunPhase = 'ready' | 'playing' | 'paused' | 'won' | 'lost';
export type PrecisionRating = 'good' | 'perfect';

export interface RunSnapshot {
  readonly phase: RunPhase;
  readonly lights: number;
  readonly lives: number;
  readonly combo: number;
  readonly bestCombo: number;
  readonly perfects: number;
  readonly grazes: number;
  readonly precisionChain: number;
  readonly bestPrecisionChain: number;
  readonly dashes: number;
  readonly rushRemainingMs: number;
  readonly score: number;
  readonly remainingMs: number;
  readonly level: number;
  readonly lightsToWin: number;
}

export interface RunConfig {
  readonly level?: number;
  readonly durationMs?: number;
  readonly lightsToWin?: number;
}

export class RunState {
  private phaseValue: RunPhase = 'ready';
  private lightsValue: number = 0;
  private livesValue: number = GAME.startingLives;
  private comboValue: number = 0;
  private bestComboValue: number = 0;
  private perfectsValue: number = 0;
  private grazesValue: number = 0;
  private precisionChainValue: number = 0;
  private bestPrecisionChainValue: number = 0;
  private dashesValue: number = 0;
  private rushRemainingMsValue: number = 0;
  private scoreValue: number = 0;
  private remainingMsValue: number;
  private readonly levelValue: number;
  private readonly lightsToWinValue: number;

  public constructor(config: RunConfig = {}) {
    this.levelValue = Math.max(1, Math.min(GAME.totalLevels, Math.floor(config.level ?? 1)));
    this.lightsToWinValue = config.lightsToWin ?? GAME.lightsToWin;
    this.remainingMsValue = config.durationMs ?? GAME.durationSeconds * 1_000;
  }

  public start(): void {
    if (this.phaseValue === 'ready') this.phaseValue = 'playing';
  }

  public pause(): void {
    if (this.phaseValue === 'playing') this.phaseValue = 'paused';
  }

  public resume(): void {
    if (this.phaseValue === 'paused') this.phaseValue = 'playing';
  }

  public tick(deltaMs: number): void {
    if (this.phaseValue !== 'playing') return;
    this.remainingMsValue = Math.max(0, this.remainingMsValue - deltaMs);
    const rushWasActive = this.rushRemainingMsValue > 0;
    this.rushRemainingMsValue = Math.max(0, this.rushRemainingMsValue - deltaMs);
    if (rushWasActive && this.rushRemainingMsValue === 0) this.precisionChainValue = 0;
    if (this.remainingMsValue === 0) this.phaseValue = 'lost';
  }

  public recordDash(): void {
    if (this.phaseValue === 'playing') this.dashesValue += 1;
  }

  public collect(rating: PrecisionRating = 'good'): void {
    if (this.phaseValue !== 'playing') return;
    this.lightsValue += 1;
    this.comboValue += 1;
    this.bestComboValue = Math.max(this.bestComboValue, this.comboValue);
    const comboBonus = Math.min(this.comboValue - 1, 5) * 25;
    if (rating === 'perfect') {
      const rushWasActive = this.rushRemainingMsValue > 0;
      this.perfectsValue += 1;
      this.precisionChainValue += 1;
      this.bestPrecisionChainValue = Math.max(this.bestPrecisionChainValue, this.precisionChainValue);
      this.remainingMsValue = Math.min(GAME.maxRemainingMs, this.remainingMsValue + GAME.perfectTimeBonusMs);
      const perfectScore = 175 + comboBonus + Math.min(this.precisionChainValue - 1, 5) * 20;
      this.scoreValue += rushWasActive ? perfectScore * 2 : perfectScore;
      if (rushWasActive) {
        this.rushRemainingMsValue = Math.min(GAME.maxRushRemainingMs, this.rushRemainingMsValue + GAME.rushExtensionMs);
      } else if (this.precisionChainValue === GAME.perfectsForRush) {
        this.rushRemainingMsValue = GAME.rushDurationMs;
        this.scoreValue += 150;
      }
    } else {
      this.precisionChainValue = 0;
      this.scoreValue += 100 + comboBonus;
    }
    if (this.lightsValue >= this.lightsToWinValue) {
      this.scoreValue += Math.ceil(this.remainingMsValue / 100) * 10;
      this.scoreValue += this.levelValue * 15;
      this.phaseValue = 'won';
    }
  }

  public graze(): void {
    if (this.phaseValue !== 'playing') return;
    this.grazesValue += 1;
    this.scoreValue += GAME.grazeScore;
    this.remainingMsValue = Math.min(GAME.maxRemainingMs, this.remainingMsValue + GAME.grazeTimeBonusMs);
  }

  public miss(): void {
    if (this.phaseValue === 'playing') {
      this.comboValue = 0;
      this.precisionChainValue = 0;
    }
  }

  public hit(): void {
    if (this.phaseValue !== 'playing') return;
    this.livesValue = Math.max(0, this.livesValue - 1);
    this.comboValue = 0;
    this.precisionChainValue = 0;
    if (this.livesValue === 0) this.phaseValue = 'lost';
  }

  public snapshot(): RunSnapshot {
    return {
      phase: this.phaseValue,
      lights: this.lightsValue,
      lives: this.livesValue,
      combo: this.comboValue,
      bestCombo: this.bestComboValue,
      perfects: this.perfectsValue,
      grazes: this.grazesValue,
      precisionChain: this.precisionChainValue,
      bestPrecisionChain: this.bestPrecisionChainValue,
      dashes: this.dashesValue,
      rushRemainingMs: this.rushRemainingMsValue,
      score: this.scoreValue,
      remainingMs: this.remainingMsValue,
      level: this.levelValue,
      lightsToWin: this.lightsToWinValue,
    };
  }
}
