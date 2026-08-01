import { describe, expect, it } from 'vitest';
import { isGrazeDistance } from '../src/game/core/Graze';

describe('isGrazeDistance', () => {
  it('accepts only the narrow safe band outside the collision radius', () => {
    expect(isGrazeDistance(20 * 20, 20, 1.1)).toBe(false);
    expect(isGrazeDistance(21 * 21, 20, 1.1)).toBe(true);
    expect(isGrazeDistance(23 * 23, 20, 1.1)).toBe(false);
  });
});
