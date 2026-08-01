import { afterEach, describe, expect, it, vi } from 'vitest';
import { MraidBridge } from '../src/platform/MraidBridge';

describe('MraidBridge', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('runs normally outside an ad container', async () => {
    vi.stubGlobal('window', { mraid: undefined });
    await expect(new MraidBridge().waitUntilReady()).resolves.toBeUndefined();
  });

  it('waits for MRAID readiness and forwards viewability', async () => {
    const listeners = new Map<string, (...args: never[]) => void>();
    const open = vi.fn();
    const mraid = {
      getState: vi.fn(() => 'loading'),
      addEventListener: vi.fn((event: string, listener: (...args: never[]) => void) => listeners.set(event, listener)),
      open,
    };
    vi.stubGlobal('window', { mraid });
    const bridge = new MraidBridge();
    const ready = bridge.waitUntilReady();
    listeners.get('ready')?.();
    await ready;

    const onViewable = vi.fn();
    bridge.onViewabilityChange(onViewable);
    listeners.get('viewableChange')?.(false as never);
    expect(onViewable).toHaveBeenCalledWith(false);

    bridge.open('https://example.com');
    expect(open).toHaveBeenCalledWith('https://example.com');
  });
});
