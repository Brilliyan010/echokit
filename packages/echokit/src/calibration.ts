/**
 * Room calibration: measure the noise floor, derive every detector
 * threshold from it. Pure function — same levels in, same thresholds out
 * (property 4: calibration is idempotent).
 */
import type { Calibration, DetectorThresholds } from './types';

export const DEFAULT_NOISE_FLOOR = 0.01;

export function deriveThresholds(noiseFloor: number): DetectorThresholds {
  const nf = Math.max(0.001, noiseFloor);
  return {
    noiseFloor: nf,
    clap: Math.max(nf * 4, nf + 0.08),
    shout: Math.max(nf * 6, nf + 0.18),
    whisperLow: nf * 1.6,
    whisperHigh: nf * 3.2,
    silence: nf * 1.4,
    humMin: nf * 2,
  };
}

export function defaultCalibration(): Calibration {
  return {
    noiseFloor: DEFAULT_NOISE_FLOOR,
    thresholds: deriveThresholds(DEFAULT_NOISE_FLOOR),
    sampleCount: 0,
    durationMs: 0,
  };
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return DEFAULT_NOISE_FLOOR;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(p * sorted.length)));
  return sorted[idx];
}

/**
 * Calibrate from a list of RMS levels sampled while the room is quiet.
 * Uses the 60th percentile (robust to the odd cough) plus a small margin.
 */
export function calibrateFromLevels(levels: number[], durationMs = 30000): Calibration {
  if (levels.length === 0) return defaultCalibration();
  const sorted = [...levels].sort((a, b) => a - b);
  const noiseFloor = Math.max(0.001, percentile(sorted, 0.6) * 1.15);
  return {
    noiseFloor,
    thresholds: deriveThresholds(noiseFloor),
    sampleCount: levels.length,
    durationMs,
  };
}
