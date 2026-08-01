import { describe, expect, it } from 'vitest';
import { GAME } from '../src/game/constants';
import { alignmentError, isPerfectAlignment } from '../src/game/core/Precision';

describe('precision timing', () => {
  it('uses either side of the orbital dash line', () => {
    expect(alignmentError(0, Math.PI)).toBeCloseTo(0);
    expect(alignmentError(Math.PI - 0.02, -0.02)).toBeCloseTo(0);
  });

  it('keeps the perfect window narrow and predictable', () => {
    expect(isPerfectAlignment(0, GAME.perfectToleranceRadians * 0.9)).toBe(true);
    expect(isPerfectAlignment(0, GAME.perfectToleranceRadians * 1.1)).toBe(false);
  });
});
