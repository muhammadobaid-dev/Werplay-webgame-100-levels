import { GAME } from '../constants';

const STORAGE_KEY = 'bloomshift.progress.v1';

export interface LevelProgressData {
  readonly highestUnlocked: number;
  readonly bestScores: Readonly<Record<string, number>>;
}

function emptyProgress(): LevelProgressData {
  return { highestUnlocked: 1, bestScores: {} };
}

function readStorage(): string | null {
  try {
    if (typeof globalThis.localStorage === 'undefined') return null;
    return globalThis.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStorage(value: string): void {
  try {
    if (typeof globalThis.localStorage === 'undefined') return;
    globalThis.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Playable containers may block storage; ignore quietly.
  }
}

export function loadProgress(): LevelProgressData {
  const raw = readStorage();
  if (!raw) return emptyProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<LevelProgressData>;
    const highestUnlocked = Math.max(1, Math.min(GAME.totalLevels, Math.floor(Number(parsed.highestUnlocked) || 1)));
    const bestScores: Record<string, number> = {};
    if (parsed.bestScores && typeof parsed.bestScores === 'object') {
      for (const [key, value] of Object.entries(parsed.bestScores)) {
        const score = Math.floor(typeof value === 'number' ? value : Number(value));
        if (Number.isFinite(score) && score > 0) bestScores[key] = score;
      }
    }
    return { highestUnlocked, bestScores };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(data: LevelProgressData): void {
  writeStorage(JSON.stringify(data));
}

export function unlockNext(level: number): LevelProgressData {
  const current = loadProgress();
  const nextUnlock = Math.min(GAME.totalLevels, Math.max(current.highestUnlocked, level + 1));
  const updated = { ...current, highestUnlocked: nextUnlock };
  saveProgress(updated);
  return updated;
}

export function recordLevelScore(level: number, score: number): { progress: LevelProgressData; newBest: boolean } {
  const current = loadProgress();
  const key = String(level);
  const previous = current.bestScores[key] ?? 0;
  const newBest = score > previous;
  const bestScores = newBest ? { ...current.bestScores, [key]: score } : current.bestScores;
  const progress = { highestUnlocked: current.highestUnlocked, bestScores };
  if (newBest) saveProgress(progress);
  return { progress, newBest };
}

export function bestForLevel(level: number): number {
  return loadProgress().bestScores[String(level)] ?? 0;
}
