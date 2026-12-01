import { describe, expect, it } from 'vitest';
import { EchoEventBus } from './event-bus';
import type { SoundEvent } from './types';

const ev = (type: SoundEvent['type'], ts: number): SoundEvent => ({
  type,
  confidence: 1,
  timestamp: ts,
  level: 0.5,
});

describe('EchoEventBus', () => {
  it('delivers each event exactly once, in order, to every subscriber', () => {
    const bus = new EchoEventBus();
    const a: SoundEvent[] = [];
    const b: SoundEvent[] = [];
    bus.subscribe((e) => a.push(e));
    bus.subscribe((e) => b.push(e));
    const sent = [ev('clap', 1), ev('shout', 2), ev('whisper', 3)];
    sent.forEach((e) => bus.emit(e));
    expect(a).toEqual(sent);
    expect(b).toEqual(sent);
  });

  it('unsubscribe stops delivery', () => {
    const bus = new EchoEventBus();
    const got: SoundEvent[] = [];
    const off = bus.subscribe((e) => got.push(e));
    bus.emit(ev('clap', 1));
    off();
    bus.emit(ev('clap', 2));
    expect(got).toHaveLength(1);
  });

  it('a throwing subscriber does not break delivery to others', () => {
    const bus = new EchoEventBus();
    bus.subscribe(() => {
      throw new Error('boom');
    });
    const got: SoundEvent[] = [];
    bus.subscribe((e) => got.push(e));
    bus.emit(ev('clap', 1));
    expect(got).toHaveLength(1);
  });

  it('subscribing mid-emit does not affect the current emit (Req 1.4)', () => {
    const bus = new EchoEventBus();
    const late: SoundEvent[] = [];
    let subscribedMidEmit = false;
    bus.subscribe(() => {
      if (!subscribedMidEmit) {
        subscribedMidEmit = true;
        bus.subscribe((e) => late.push(e));
      }
    });
    bus.emit(ev('clap', 1));
    // The late subscriber missed the in-flight event...
    expect(late).toHaveLength(0);
    // ...but receives the next one normally.
    bus.emit(ev('clap', 2));
    expect(late).toEqual([ev('clap', 2)]);
  });

  it('unsubscribing mid-emit does not corrupt the current emit (Req 1.4)', () => {
    const bus = new EchoEventBus();
    const others: SoundEvent[] = [];
    const off = bus.subscribe(() => {
      // First handler unsubscribes itself mid-emit.
      off();
    });
    bus.subscribe((e) => others.push(e));
    bus.emit(ev('clap', 1));
    bus.emit(ev('clap', 2));
    // The handler is gone after the emit...
    expect(bus.subscriberCount).toBe(1);
    // ...but the emit in flight completed: others got both events.
    expect(others).toEqual([ev('clap', 1), ev('clap', 2)]);
  });
});
