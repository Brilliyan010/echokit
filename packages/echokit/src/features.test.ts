import { describe, expect, it } from 'vitest';
import { autocorrelationPitch, noteName, peak, rms } from './features';
import { makeHum } from './fixtures';

describe('rms / peak', () => {
  it('rms of silence is 0', () => {
    expect(rms(new Float32Array(1024))).toBe(0);
  });
  it('rms of a constant 0.5 buffer is 0.5', () => {
    expect(rms(new Float32Array(512).fill(0.5))).toBeCloseTo(0.5, 9);
  });
  it('peak finds the largest absolute sample', () => {
    expect(peak(new Float32Array([0.1, -0.7, 0.3]))).toBeCloseTo(0.7, 6);
  });
});

describe('noteName', () => {
  it('440 Hz is A4', () => expect(noteName(440)).toBe('A4'));
  it('261.63 Hz is C4', () => expect(noteName(261.63)).toBe('C4'));
  it('880 Hz is A5', () => expect(noteName(880)).toBe('A5'));
});

describe('autocorrelationPitch', () => {
  it('detects a 440 Hz sine within tolerance', () => {
    const frame = makeHum(16000, 440, 1).slice(0, 2048);
    const freq = autocorrelationPitch(frame, 16000);
    expect(freq).not.toBeNull();
    expect(Math.abs((freq as number) - 440) / 440).toBeLessThan(0.05);
  });
  it('returns null for silence', () => {
    expect(autocorrelationPitch(new Float32Array(2048), 16000)).toBeNull();
  });
  it('returns null for white noise', () => {
    const frame = new Float32Array(2048);
    let s = 12345;
    for (let i = 0; i < frame.length; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      frame[i] = (s / 0x7fffffff) * 0.4 - 0.2;
    }
    expect(autocorrelationPitch(frame, 16000)).toBeNull();
  });
});
