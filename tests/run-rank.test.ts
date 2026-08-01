import { describe, expect, it } from 'vitest';
import { GAME } from '../src/game/constants';
import { rankFor } from '../src/game/core/RunRank';
import type { RunSnapshot } from '../src/game/core/RunState';

function snapshot(overrides: Partial<RunSnapshot>): RunSnapshot {
  return {
    phase: 'lost', lights: 0, lives: 0, combo: 0, bestCombo: 0, perfects: 0, grazes: 0,
    precisionChain: 0, bestPrecisionChain: 0, dashes: 0, rushRemainingMs: 0,
    score: 0, remainingMs: 0, level: 1, lightsToWin: GAME.lightsToWin, ...overrides,
  };
}

describe('run rank', () => {
  it('reserves the top rank for a precise no-hit win', () => {
    expect(rankFor(snapshot({ phase: 'won', lights: GAME.lightsToWin, lives: 3, perfects: 6 }))).toBe('S');
    expect(rankFor(snapshot({ phase: 'won', lights: GAME.lightsToWin, lives: 2, perfects: 6 }))).toBe('A');
  });

  it('recognizes progress even after a loss', () => {
    expect(rankFor(snapshot({ lights: 6 }))).toBe('B');
    expect(rankFor(snapshot({ lights: 2 }))).toBe('D');
  });
});
