import { describe, expect, it } from 'vitest';
import { distanceToSegmentSquared, shortestAngleDelta } from '../src/game/core/geometry';

describe('geometry', () => {
  it('measures distance to the closest point on a segment', () => {
    expect(distanceToSegmentSquared({ x: 5, y: 3 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(9);
    expect(distanceToSegmentSquared({ x: 15, y: 0 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(25);
  });

  it('wraps angular differences across the -PI/PI seam', () => {
    expect(shortestAngleDelta(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
  });
});
