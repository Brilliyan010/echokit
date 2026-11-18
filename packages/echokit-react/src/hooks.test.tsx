import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createEngine } from './engine';
import { useSoundEvent } from './hooks';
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
});
