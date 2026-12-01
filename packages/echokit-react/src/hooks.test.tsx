import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createEngine } from './engine';
import { useEchoKit, useSoundEvent } from './hooks';
import type { SoundEvent } from 'echokit';

describe('useSoundEvent', () => {
  it('calls the handler only for the subscribed event type', () => {
    const engine = createEngine();
    const seen: SoundEvent[] = [];
    renderHook(() => useSoundEvent(engine, 'clap', (e) => seen.push(e)));
    act(() => {
      engine.bus.emit({ type: 'shout', confidence: 1, timestamp: 1, level: 0.5 });
      engine.bus.emit({ type: 'clap', confidence: 1, timestamp: 2, level: 0.5 });
    });
    expect(seen).toHaveLength(1);
    expect(seen[0].type).toBe('clap');
  });

  it('simulate() delivers through the bus (keyboard fallback path)', () => {
    const engine = createEngine();
    const seen: SoundEvent[] = [];
    renderHook(() => useSoundEvent(engine, 'whisper', (e) => seen.push(e)));
    act(() => {
      engine.simulate('whisper');
    });
    expect(seen).toHaveLength(1);
    expect(seen[0].confidence).toBe(1);
  });

  it('uses the latest handler closure without resubscribing (Req 2.3)', () => {
    const engine = createEngine();
    const first: SoundEvent[] = [];
    const second: SoundEvent[] = [];
    const hook = renderHook(
      ({ handler }: { handler: (e: SoundEvent) => void }) =>
        useSoundEvent(engine, 'clap', handler),
      { initialProps: { handler: (e: SoundEvent) => first.push(e) } },
    );
    hook.rerender({ handler: (e: SoundEvent) => second.push(e) });
    act(() => {
      engine.bus.emit({ type: 'clap', confidence: 1, timestamp: 1, level: 0.5 });
    });
    // Latest handler fired, exactly once (no duplicate subscription)...
    expect(second).toHaveLength(1);
    // ...and the stale closure did not.
    expect(first).toHaveLength(0);
  });
});

describe('useEchoKit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('exposes mode, level, event log, calibration and controls (Req 2.2)', async () => {
    const { result } = renderHook(() => useEchoKit());
    const ek = result.current;
    expect(ek.mode).toBe('idle');
    expect(ek.level).toBe(0);
    expect(ek.events).toEqual([]);
    expect(ek.calibration.noiseFloor).toBeGreaterThan(0);
    expect(ek.calibration.thresholds.clap).toBeGreaterThan(0);
    expect(typeof ek.startMic).toBe('function');
    expect(typeof ek.startDemo).toBe('function');
    expect(typeof ek.stop).toBe('function');
    expect(typeof ek.calibrate).toBe('function');

    // simulate() lands in the polled event log after one poll tick.
    await act(async () => {
      ek.simulate('clap');
      vi.advanceTimersByTime(100);
    });
    expect(result.current.events.some((e) => e.type === 'clap')).toBe(true);
  });

  it('demo mode drives mode + level through the 10 Hz poll', async () => {
    const { result } = renderHook(() => useEchoKit());
    act(() => {
      result.current.startDemo('hum');
    });
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.mode).toBe('demo');
    expect(result.current.level).toBeGreaterThan(0);
    act(() => {
      result.current.stop();
    });
    await act(async () => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.mode).toBe('idle');
  });
});
