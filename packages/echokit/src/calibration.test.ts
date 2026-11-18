import { describe, expect, it } from 'vitest';
import { calibrateFromLevels, defaultCalibration, deriveThresholds } from './calibration';

describe('deriveThresholds', () => {
  it('thresholds are ordered: silence < whisper < clap < shout', () => {
    const t = deriveThresholds(0.01);
    expect(t.silence).toBeLessThan(t.whisperLow);
    expect(t.whisperLow).toBeLessThan(t.whisperHigh);
    expect(t.whisperHigh).toBeLessThan(t.clap);
    expect(t.clap).toBeLessThan(t.shout);
  });
  it('a noisier room raises every threshold', () => {
    const quiet = deriveThresholds(0.005);
    const noisy = deriveThresholds(0.05);
    expect(noisy.clap).toBeGreaterThan(quiet.clap);
    expect(noisy.shout).toBeGreaterThan(quiet.shout);
    expect(noisy.silence).toBeGreaterThan(quiet.silence);
  });
});

describe('calibrateFromLevels', () => {
  it('is idempotent: same levels twice give identical thresholds', () => {
    const levels = [0.008, 0.009, 0.011, 0.007, 0.012, 0.01, 0.009, 0.013];
    const a = calibrateFromLevels(levels);
    const b = calibrateFromLevels(levels);
    expect(a).toEqual(b);
  });
  it('empty input falls back to the default calibration', () => {
    expect(calibrateFromLevels([])).toEqual(defaultCalibration());
  });
  it('a louder room yields a higher noise floor', () => {
    const quiet = calibrateFromLevels([0.005, 0.006, 0.005, 0.007]);
    const loud = calibrateFromLevels([0.05, 0.06, 0.055, 0.07]);
    expect(loud.noiseFloor).toBeGreaterThan(quiet.noiseFloor);
  });
  it('is robust to one loud outlier (a cough during calibration)', () => {
    const clean = calibrateFromLevels([0.008, 0.009, 0.01, 0.009, 0.008]);
    const withCough = calibrateFromLevels([0.008, 0.009, 0.01, 0.009, 0.008, 0.5]);
    expect(Math.abs(withCough.noiseFloor - clean.noiseFloor)).toBeLessThan(0.005);
  });
});
