/**
 * Property-based tests (fast-check) — the 5 properties from the spec
 * .kiro/specs/testing-pbt/requirements.md.
 */
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { SoundDetector, clapConfidence } from './detector';
import { calibrateFromLevels, defaultCalibration } from './calibration';
import { EchoEventBus } from './event-bus';
import { framesOf, makeClap, makeSilence } from './fixtures';
import { mulberry32, rms } from './features';
import type { SoundEvent } from './types';

const SR = 16000;
const FRAME = 1024; // 64 ms

describe('PBT — the 5 EchoKit properties', () => {
  it('P1: silence never becomes a clap', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0), max: Math.fround(0.009), noNaN: true }),
        fc.integer({ min: 1, max: 20 }),
        fc.integer({ min: 0, max: 2 ** 31 - 1 }),
        (level, frames, seed) => {
          const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
          // Arbitrary sample-level noise, globally rescaled so the buffer's
          // RMS lands at `level` — below the (default 0.01) noise floor.
          const rand = mulberry32(seed);
          const buf = new Float32Array(frames * FRAME);
          for (let i = 0; i < buf.length; i++) buf[i] = rand() * 2 - 1;
          const raw = rms(buf);
          if (raw > 0) {
            const s = level / raw;
            for (let i = 0; i < buf.length; i++) buf[i] *= s;
          }
          expect(rms(buf)).toBeLessThanOrEqual(defaultCalibration().noiseFloor);
          const events = framesOf(buf, FRAME).flatMap((f, i) => d.feed(f, i * 64));
          expect(events.filter((e) => e.type === 'clap')).toHaveLength(0);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('P2: clap confidence is monotonic in burst energy', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.05), max: Math.fround(0.9), noNaN: true }),
        fc.float({ min: Math.fround(0.05), max: Math.fround(0.9), noNaN: true }),
        (e1, e2) => {
          const t = defaultCalibration().thresholds.clap;
          const [lo, hi] = e1 <= e2 ? [e1, e2] : [e2, e1];
          expect(clapConfidence(lo, t)).toBeLessThanOrEqual(clapConfidence(hi, t));
        },
      ),
      { numRuns: 100 },
    );
  });

  it('P3: every clap is preceded by an energy spike within 120 ms', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 40 }),
        fc.integer({ min: 1, max: 3 }),
        (silenceFrames, clapCount) => {
          const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
          const clap = makeClap(SR);
          const total = silenceFrames * FRAME + clap.length * clapCount + FRAME;
          const buf = new Float32Array(total);
          for (let c = 0; c < clapCount; c++) {
            buf.set(clap, silenceFrames * FRAME + c * clap.length);
          }
          const frames = framesOf(buf, FRAME);
          const rmsByTime = frames.map((f) => rms(f));
          const events = frames.flatMap((f, i) => d.feed(f, i * 64));
          for (const e of events.filter((x) => x.type === 'clap')) {
            const idx = Math.round(e.timestamp / 64);
            const window = rmsByTime.slice(Math.max(0, idx - 2), idx + 1);
            expect(Math.max(...window)).toBeGreaterThan(
              defaultCalibration().thresholds.clap,
            );
          }
        },
      ),
      { numRuns: 50 },
    );
  });

  it('P4: calibration is idempotent', () => {
    fc.assert(
      fc.property(
        fc.array(fc.float({ min: Math.fround(0.001), max: Math.fround(0.08), noNaN: true }), {
          minLength: 1,
          maxLength: 50,
        }),
        (levels) => {
          const a = calibrateFromLevels(levels);
          const b = calibrateFromLevels(levels);
          expect(a).toEqual(b);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('P5: the event bus delivers exactly once, in order, to all subscribers', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            type: fc.constantFrom('clap', 'shout', 'whisper', 'silence', 'hum') as fc.Arbitrary<SoundEvent['type']>,
            confidence: fc.float({ min: Math.fround(0), max: Math.fround(1), noNaN: true }),
            timestamp: fc.nat(),
            level: fc.float({ min: Math.fround(0), max: Math.fround(1), noNaN: true }),
          }),
          { minLength: 0, maxLength: 30 },
        ),
        fc.integer({ min: 1, max: 5 }),
        (sent, subscriberCount) => {
          const bus = new EchoEventBus();
          const received: SoundEvent[][] = Array.from({ length: subscriberCount }, () => []);
          for (let i = 0; i < subscriberCount; i++) {
            const bucket = received[i];
            bus.subscribe((e) => bucket.push(e));
          }
          sent.forEach((e) => bus.emit(e as SoundEvent));
          for (const bucket of received) {
            expect(bucket).toEqual(sent);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  it('sanity: 60 s of generated silence yields zero claps (spec acceptance)', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = framesOf(makeSilence(SR, 60), FRAME).flatMap((f, i) => d.feed(f, i * 64));
    expect(events.filter((e) => e.type === 'clap')).toHaveLength(0);
  });
});
