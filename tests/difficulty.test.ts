import { describe, expect, it } from 'vitest';
import { GAME } from '../src/game/constants';
import { difficultyFor, durationForLevel } from '../src/game/systems/DifficultyDirector';

describe('DifficultyDirector', () => {
  it('covers 100 levels with rising pressure', () => {
    expect(difficultyFor(1).hazardCount).toBe(1);
    expect(difficultyFor(100).hazardCount).toBe(GAME.maxHazards);
    expect(difficultyFor(100).playerAngularSpeed).toBeGreaterThan(difficultyFor(1).playerAngularSpeed);
    expect(difficultyFor(100).hazardAngularSpeed).toBeGreaterThan(difficultyFor(1).hazardAngularSpeed);
  });

  it('names chapters across the campaign', () => {
    expect(difficultyFor(1).stageName).toBe('SEEDLING');
    expect(difficultyFor(25).stageName).toBe('AWAKENING');
    expect(difficultyFor(45).stageName).toBe('WILDBLOOM');
    expect(difficultyFor(100).stageName).toBe('ETERNAL');
  });

  it('adds a mid-run hazard bump when room remains', () => {
    const early = difficultyFor(10, 0);
    const mid = difficultyFor(10, Math.ceil(GAME.lightsToWin * 0.5));
    expect(mid.hazardCount).toBeGreaterThanOrEqual(early.hazardCount);
  });

  it('shortens the timer on later levels', () => {
    expect(durationForLevel(100)).toBeLessThan(durationForLevel(1));
  });

  it.each([
    [1, 'SEEDLING', 1],
    [11, 'SPROUT', 1],
    [51, 'SOLARIS', 3],
    [100, 'ETERNAL', 5],
  ])('maps level %i to %s with %i base hazards', (level, stageName, hazardCount) => {
    expect(difficultyFor(level, 0)).toMatchObject({ stageName, hazardCount });
  });
});
