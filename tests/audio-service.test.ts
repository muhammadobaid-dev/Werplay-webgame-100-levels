import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioService } from '../src/platform/AudioService';

describe('AudioService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts, adapts, pauses, and resumes procedural music', async () => {
    let state: AudioContextState = 'running';
    const start = vi.fn();
    const stop = vi.fn();
    const createOscillator = vi.fn(() => ({
      type: 'sine',
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn((target: unknown) => target),
      start,
      stop,
    }));
    const createGain = vi.fn(() => ({
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn((target: unknown) => target),
    }));
    const context = {
      get state(): AudioContextState { return state; },
      currentTime: 0,
      destination: {},
      createOscillator,
      createGain,
      resume: vi.fn(() => {
        state = 'running';
        return Promise.resolve();
      }),
      suspend: vi.fn(() => {
        state = 'suspended';
        return Promise.resolve();
      }),
    } as unknown as AudioContext;
    const setIntervalMock = vi.fn(() => 17);
    const clearIntervalMock = vi.fn();
    vi.stubGlobal('AudioContext', vi.fn(() => context));
    vi.stubGlobal('window', {
      setInterval: setIntervalMock,
      clearInterval: clearIntervalMock,
    });

    const audio = new AudioService();
    audio.unlock();

    expect(createOscillator).toHaveBeenCalledOnce();
    expect(setIntervalMock).toHaveBeenCalledOnce();
    expect(setIntervalMock).toHaveBeenLastCalledWith(expect.any(Function), 480);

    audio.setMusicIntensity(3);
    expect(clearIntervalMock).toHaveBeenCalledWith(17);
    expect(setIntervalMock).toHaveBeenLastCalledWith(expect.any(Function), 350);

    expect(audio.toggleMuted()).toBe(true);
    expect(clearIntervalMock).toHaveBeenCalledWith(17);

    expect(audio.toggleMuted()).toBe(false);
    await Promise.resolve();
    expect(setIntervalMock).toHaveBeenCalledTimes(3);
  });
});
