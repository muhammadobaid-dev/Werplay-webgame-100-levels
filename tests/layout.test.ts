import { describe, expect, it } from 'vitest';
import { calculateLayout } from '../src/game/core/ResponsiveLayout';

describe('responsive layout', () => {
  it.each([
    [320, 568],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1366, 768],
    [1920, 1080],
  ])('keeps the arena and controls in bounds at %ix%i', (width, height) => {
    const layout = calculateLayout(width, height);
    expect(layout.centerX - layout.arenaRadius).toBeGreaterThanOrEqual(0);
    expect(layout.centerX + layout.arenaRadius).toBeLessThanOrEqual(width);
    expect(layout.centerY - layout.arenaRadius).toBeGreaterThan(layout.hudY);
    expect(layout.instructionY).toBeLessThan(height);
  });

  it('selects orientation-specific composition', () => {
    expect(calculateLayout(390, 844).isPortrait).toBe(true);
    expect(calculateLayout(844, 390).isPortrait).toBe(false);
  });
});
