import { describe, expect, it } from 'vitest';
import { SoundDetector } from './detector';
import { defaultCalibration, deriveThresholds } from './calibration';
import { mulberry32 } from './features';
import { framesOf, makeClap, makeHum, makeShout, makeSilence, makeWhisper } from './fixtures';
import type { SoundEvent } from './types';

const SR = 16000;
const FRAME = 1024; // 64 ms at 16 kHz

function feedAll(detector: SoundDetector, buffer: Float32Array, startMs = 0): SoundEvent[] {
  const out: SoundEvent[] = [];
  framesOf(buffer, FRAME).forEach((frame, i) => {
    out.push(...detector.feed(frame, startMs + i * 64));
  });
  return out;
}

function feedSilence(detector: SoundDetector, seconds: number, startMs = 0): SoundEvent[] {
  return feedAll(detector, makeSilence(SR, seconds), startMs);
}

describe('SoundDetector', () => {
  it('60 seconds of silence emits no clap', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = feedSilence(d, 60);
    expect(events.filter((e) => e.type === 'clap')).toHaveLength(0);
  });

  it('detects a clap fixture', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = feedAll(d, makeClap(SR));
    expect(events.some((e) => e.type === 'clap')).toBe(true);
    const clap = events.find((e) => e.type === 'clap');
    expect(clap?.confidence).toBeGreaterThan(0);
  });

  it('detects a shout fixture (and does not misread it as a clap)', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = feedAll(d, makeShout(SR));
    expect(events.some((e) => e.type === 'shout')).toBe(true);
    expect(events.filter((e) => e.type === 'clap')).toHaveLength(0);
  });

  it('detects a whisper fixture', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = feedAll(d, makeWhisper(SR));
    expect(events.some((e) => e.type === 'whisper')).toBe(true);
  });

  it('emits silence after 2 s of quiet', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = feedSilence(d, 3);
    const sil = events.filter((e) => e.type === 'silence');
    expect(sil.length).toBeGreaterThanOrEqual(1);
    // Exactly one silence event per quiet period.
    expect(sil.length).toBe(1);
  });

  it('detects a 440 Hz hum as A4', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = feedAll(d, makeHum(SR, 440, 1));
    const hum = events.find((e) => e.type === 'hum');
    expect(hum).toBeDefined();
    expect(hum?.note).toBe('A4');
    expect(hum?.frequency).toBeCloseTo(440, -1);
  });

  it('debounces: two clap spikes 100 ms apart produce one clap', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    // Two short spikes (8 ms noise bursts) 100 ms apart, rest silence.
    const buf = new Float32Array(SR);
    const burst = makeClap(SR).slice(0, Math.floor(SR * 0.008));
    buf.set(burst, 0);
    buf.set(burst, Math.floor(SR * 0.1));
    const events = feedAll(d, buf);
    expect(events.filter((e) => e.type === 'clap')).toHaveLength(1);
  });

  it('two clap spikes 500 ms apart produce two claps', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const buf = new Float32Array(SR);
    const burst = makeClap(SR).slice(0, Math.floor(SR * 0.008));
    buf.set(burst, 0);
    buf.set(burst, Math.floor(SR * 0.5));
    const events = feedAll(d, buf);
    expect(events.filter((e) => e.type === 'clap')).toHaveLength(2);
  });

  it('setCalibration takes effect on the next frame (Req 5.1)', () => {
    const quiet = { noiseFloor: 0.005, thresholds: deriveThresholds(0.005), sampleCount: 0, durationMs: 0 };
    const noisy = { noiseFloor: 0.05, thresholds: deriveThresholds(0.05), sampleCount: 0, durationMs: 0 };
    // Mid-level transient: above the quiet clap threshold (~0.086),
    // below the noisy one (~0.2).
    const buf = new Float32Array(Math.floor(SR * 0.3));
    const rand = mulberry32(5);
    const burst = Math.floor(SR * 0.008);
    for (let i = 0; i < burst; i++) buf[i] = (rand() * 2 - 1) * 0.5;

    const dQuiet = new SoundDetector(quiet, { sampleRate: SR });
    expect(feedAll(dQuiet, buf).filter((e) => e.type === 'clap')).toHaveLength(1);

    const dRecal = new SoundDetector(quiet, { sampleRate: SR });
    dRecal.setCalibration(noisy);
    expect(feedAll(dRecal, buf).filter((e) => e.type === 'clap')).toHaveLength(0);
  });

  it('clap latency is one frame (~64 ms), under the 150 ms budget', () => {
    const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
    const events = feedAll(d, makeClap(SR));
    const clap = events.find((e) => e.type === 'clap');
    expect(clap).toBeDefined();
    expect(clap?.timestamp).toBeLessThanOrEqual(128);
  });
});
