/**
 * Engine tests (spec: event-bus-react, Requirement 3 — Demo Mode).
 * Demo fixtures must pass through the same `detector.feed` pipeline the
 * microphone uses, and detect the same events.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundDetector, framesOf, makeClap, makeFixture } from 'echokit';
import { createEngine } from './engine';
import type { SoundEvent } from 'echokit';

const SR = 16000;
const FRAME = 1024;

describe('createEngine — Demo Mode', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('playing a clap fixture in demo mode detects a clap through the bus (Req 3.1)', () => {
    const engine = createEngine();
    const seen: SoundEvent[] = [];
    engine.bus.subscribe((e) => seen.push(e));
    engine.startDemo('clap');
    // ~2 s of fixture playback (64 ms per frame, looping).
    vi.advanceTimersByTime(2000);
    engine.stop();
    expect(seen.filter((e) => e.type === 'clap').length).toBeGreaterThan(0);
  });

  it('demo events equal events from the same audio fed directly (Req 3.2)', () => {
    // The "equivalent microphone audio" for a clap fixture is the fixture
    // itself, driven frame by frame through the same detector.
    const direct = new SoundDetector(undefined, { sampleRate: SR });
    const frames = framesOf(makeClap(SR), FRAME);
    const directEvents = frames.flatMap((f, i) => direct.feed(f, i * 64));
    expect(directEvents.some((e) => e.type === 'clap')).toBe(true);

    const engine = createEngine();
    engine.startDemo('clap');
    vi.advanceTimersByTime(2000);
    engine.stop();
    const demoTypes = new Set(engine.getEvents().map((e) => e.type));
    const directTypes = new Set(directEvents.map((e) => e.type));
    expect(demoTypes.has('clap')).toBe(true);
    // Every event kind the direct feed produced, the demo produced too.
    for (const t of directTypes) expect(demoTypes.has(t)).toBe(true);
  });

  it('demo mode reports its mode and level, and stop resets them', () => {
    const engine = createEngine();
    engine.startDemo('hum');
    expect(engine.getMode()).toBe('demo');
    vi.advanceTimersByTime(2000);
    expect(engine.getLevel()).toBeGreaterThan(0);
    engine.stop();
    expect(engine.getMode()).toBe('idle');
    expect(engine.getLevel()).toBe(0);
  });

  it('fixtures are generated for every kind (demo never crashes)', () => {
    for (const kind of ['clap', 'shout', 'whisper', 'silence', 'hum'] as const) {
      expect(makeFixture(kind, SR).length).toBeGreaterThan(0);
    }
  });
});
