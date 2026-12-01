import { describe, expect, it } from 'vitest';
import { calibrateFromLevels, defaultCalibration, deriveThresholds } from './calibration';

describe('deriveThresholds', () => {
  const NFS = [0.001, 0.005, 0.01, 0.05, 0.2, 0.5];

  it('thresholds are ordered: silence < whisperLow < whisperHigh < clap < shout', () => {
    for (const nf of NFS) {
      const t = deriveThresholds(nf);
      expect(t.silence).toBeLessThan(t.whisperLow);
      expect(t.whisperLow).toBeLessThan(t.whisperHigh);
      expect(t.whisperHigh).toBeLessThan(t.clap);
      expect(t.clap).toBeLessThan(t.shout);
    }
  });
  it('a noisier room raises every threshold', () => {
    const keys = ['noiseFloor', 'clap', 'shout', 'whisperLow', 'whisperHigh', 'silence', 'humMin'] as const;
    for (const a of NFS) {
      for (const b of NFS) {
        if (b <= a) continue;
        const quiet = deriveThresholds(a);
        const noisy = deriveThresholds(b);
        for (const k of keys) {
          expect(noisy[k]).toBeGreaterThan(quiet[k]);
        }
      }
    }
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
  it('is robust to one cough in a realistic 30 s session (~300 samples)', () => {
    const base = Array.from({ length: 300 }, (_, i) => 0.009 + 0.002 * Math.sin(i / 7));
    const withCough = [...base];
    withCough[137] = 0.5;
    const a = calibrateFromLevels(base);
    const b = calibrateFromLevels(withCough);
    expect(Math.abs(b.noiseFloor - a.noiseFloor)).toBeLessThan(0.005);
  });
  it('stores the sample count and duration', () => {
    const cal = calibrateFromLevels([0.01, 0.01], 30000);
    expect(cal.sampleCount).toBe(2);
    expect(cal.durationMs).toBe(30000);
  });
});
