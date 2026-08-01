import { GAME } from '../constants';

export interface Difficulty {
  readonly tier: number;
  readonly level: number;
  readonly stageName: string;
  readonly chapter: number;
  readonly playerAngularSpeed: number;
  readonly hazardAngularSpeed: number;
  readonly hazardCount: number;
}

const CHAPTERS = [
  'SEEDLING',
  'SPROUT',
  'AWAKENING',
  'DEWDROP',
  'WILDBLOOM',
  'SOLARIS',
  'TEMPEST',
  'RADIANT',
  'NEBULA',
  'ETERNAL',
] as const;

/** Level 1–100 difficulty curve with a light mid-run pressure bump. */
export function difficultyFor(level: number, lightsCollected = 0): Difficulty {
  const clampedLevel = Math.max(1, Math.min(GAME.totalLevels, Math.floor(level)));
  const progress = (clampedLevel - 1) / (GAME.totalLevels - 1);
  const micro = Math.max(0, Math.min(1, lightsCollected / GAME.lightsToWin));
  const chapter = Math.min(CHAPTERS.length - 1, Math.floor((clampedLevel - 1) / 10));
  const stageName = CHAPTERS[chapter] ?? 'ETERNAL';

  const baseHazards = 1 + Math.floor(progress * (GAME.maxHazards - 1));
  const midRunBump = micro >= 0.5 && baseHazards < GAME.maxHazards ? 1 : 0;
  const hazardCount = Math.min(GAME.maxHazards, baseHazards + midRunBump);

  return {
    tier: chapter,
    level: clampedLevel,
    stageName,
    chapter,
    playerAngularSpeed: 0.9 + progress * 0.58 + micro * 0.1,
    hazardAngularSpeed: 0.4 + progress * 0.62 + micro * 0.12,
    hazardCount,
  };
}

export function durationForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(GAME.totalLevels, level));
  const progress = (clamped - 1) / (GAME.totalLevels - 1);
  return Math.round(GAME.durationSeconds * 1_000 - progress * 6_000);
}

export function chapterLabel(level: number): string {
  return difficultyFor(level).stageName;
}
