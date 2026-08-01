import { describe, expect, it } from 'vitest';
import { GAME } from '../src/game/constants';
import { RunState } from '../src/game/core/RunState';

describe('RunState', () => {
  it('does not consume time before the first interaction', () => {
    const state = new RunState();
    state.tick(5_000);
    expect(state.snapshot().remainingMs).toBe(GAME.durationSeconds * 1_000);
  });

  it('wins after the required number of lights', () => {
    const state = new RunState({ level: 5 });
    state.start();
    for (let index = 0; index < GAME.lightsToWin; index += 1) state.collect();
    expect(state.snapshot().phase).toBe('won');
    expect(state.snapshot().level).toBe(5);
    expect(state.snapshot().score).toBeGreaterThan(1_000);
  });

  it('loses when lives are exhausted', () => {
    const state = new RunState();
    state.start();
    for (let index = 0; index < GAME.startingLives; index += 1) state.hit();
    expect(state.snapshot().phase).toBe('lost');
  });

  it('resets the combo on a miss', () => {
    const state = new RunState();
    state.start();
    state.collect();
    state.collect();
    state.miss();
    expect(state.snapshot().combo).toBe(0);
    expect(state.snapshot().bestCombo).toBe(2);
  });

  it('rewards precise play and starts a rush after three perfects', () => {
    const state = new RunState();
    state.start();
    state.tick(5_000);
    const timeBefore = state.snapshot().remainingMs;
    for (let index = 0; index < GAME.perfectsForRush; index += 1) {
      state.recordDash();
      state.collect('perfect');
    }
    const snapshot = state.snapshot();
    expect(snapshot.perfects).toBe(3);
    expect(snapshot.dashes).toBe(3);
    expect(snapshot.bestPrecisionChain).toBe(3);
    expect(snapshot.rushRemainingMs).toBe(GAME.rushDurationMs);
    expect(snapshot.remainingMs).toBeGreaterThan(timeBefore);
  });

  it('freezes the timer while paused and resumes cleanly', () => {
    const state = new RunState();
    state.start();
    state.pause();
    state.tick(2_000);
    expect(state.snapshot().remainingMs).toBe(GAME.durationSeconds * 1_000);
    state.resume();
    state.tick(1_000);
    expect(state.snapshot().remainingMs).toBe(GAME.durationSeconds * 1_000 - 1_000);
  });

  it('caps time rewards and ends Bloom Rush on schedule', () => {
    const state = new RunState();
    state.start();
    for (let index = 0; index < GAME.perfectsForRush; index += 1) state.collect('perfect');
    expect(state.snapshot().remainingMs).toBeLessThanOrEqual(GAME.maxRemainingMs);
    state.tick(GAME.rushDurationMs);
    expect(state.snapshot().rushRemainingMs).toBe(0);
    expect(state.snapshot().precisionChain).toBe(0);
  });

  it('extends Rush, caps its duration, and doubles Perfect points during Rush', () => {
    const state = new RunState();
    state.start();
    for (let index = 0; index < GAME.perfectsForRush; index += 1) state.collect('perfect');
    const scoreBefore = state.snapshot().score;
    state.collect('perfect');
    const scoreGain = state.snapshot().score - scoreBefore;
    expect(state.snapshot().rushRemainingMs).toBe(GAME.rushDurationMs + GAME.rushExtensionMs);
    expect(scoreGain).toBeGreaterThan(350);
    for (let index = 0; index < 8; index += 1) state.collect('perfect');
    expect(state.snapshot().rushRemainingMs).toBe(GAME.maxRushRemainingMs);
  });

  it('awards a graze without breaking the precision chain', () => {
    const state = new RunState();
    state.start();
    state.tick(2_000);
    state.collect('perfect');
    const before = state.snapshot();
    state.graze();
    const after = state.snapshot();
    expect(after.grazes).toBe(1);
    expect(after.score - before.score).toBe(GAME.grazeScore);
    expect(after.remainingMs - before.remainingMs).toBe(GAME.grazeTimeBonusMs);
    expect(after.precisionChain).toBe(1);
  });

  it('respects a custom lights-to-win target', () => {
    const state = new RunState({ lightsToWin: 3, level: 2 });
    state.start();
    state.collect();
    state.collect();
    expect(state.snapshot().phase).toBe('playing');
    state.collect();
    expect(state.snapshot().phase).toBe('won');
  });
});
