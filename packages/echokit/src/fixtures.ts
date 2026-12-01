/**
 * Synthetic audio fixtures — the fuel of Demo Mode and of the PBT suite.
 * Fixtures travel through the SAME detector pipeline as microphone audio,
 * so a demo without a mic still exercises the real detectors.
 * All generators are deterministic (seeded PRNG) for reproducible tests.
 */
import { mulberry32 } from './features';

export type FixtureKind = 'clap' | 'shout' | 'whisper' | 'silence' | 'hum';

export function makeSilence(sampleRate: number, seconds = 1): Float32Array {
  return new Float32Array(Math.floor(sampleRate * seconds));
}

export function makeClap(sampleRate: number, seed = 42): Float32Array {
  const len = Math.floor(sampleRate * 0.3);
  const buf = new Float32Array(len);
  const rand = mulberry32(seed);
  // Sharp noise burst in the first ~8 ms, exponential decay after.
  const burst = Math.floor(sampleRate * 0.008);
  for (let i = 0; i < len; i++) {
    const decay = i < burst ? 1 : Math.exp(-(i - burst) / (sampleRate * 0.004));
    buf[i] = (rand() * 2 - 1) * 0.9 * decay;
  }
  return buf;
}

export function makeShout(sampleRate: number, seed = 7): Float32Array {
  const len = Math.floor(sampleRate * 0.8);
  const buf = new Float32Array(len);
  const rand = mulberry32(seed);
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    // Loud sustained envelope with a slow swell + breath noise.
    const env = 0.55 + 0.25 * Math.sin(2 * Math.PI * 3 * t);
    buf[i] = (rand() * 2 - 1) * 0.35 * env + Math.sin(2 * Math.PI * 180 * t) * 0.25 * env;
  }
  return buf;
}

export function makeWhisper(sampleRate: number, seed = 99): Float32Array {
  const len = Math.floor(sampleRate * 0.8);
  const buf = new Float32Array(len);
  const rand = mulberry32(seed);
  for (let i = 0; i < len; i++) {
    // Low-level breathy noise: RMS ~0.023, inside the default whisper band.
    buf[i] = (rand() * 2 - 1) * 0.04;
  }
  return buf;
}

export function makeHum(sampleRate: number, frequency = 440, seconds = 1): Float32Array {
  const len = Math.floor(sampleRate * seconds);
  const buf = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    buf[i] = Math.sin(2 * Math.PI * frequency * (i / sampleRate)) * 0.2;
  }
  return buf;
}

export function makeFixture(kind: FixtureKind, sampleRate: number): Float32Array {
  switch (kind) {
    case 'clap':
      return makeClap(sampleRate);
    case 'shout':
      return makeShout(sampleRate);
    case 'whisper':
      return makeWhisper(sampleRate);
    case 'silence':
      return makeSilence(sampleRate, 1);
    case 'hum':
      return makeHum(sampleRate, 440, 1);
  }
}

/**
 * A door slam: low-frequency (70 Hz + 140 Hz body) damped thud with a
 * sharp attack. Energy-wise it is transient-like and LOUDER than a real
 * clap, so it currently fires `clap` — a known false positive. Spectral
 * discrimination is the event-detector spec's job, not a threshold.
 */
export function makeDoorSlam(sampleRate: number): Float32Array {
  const len = Math.floor(sampleRate * 0.35);
  const buf = new Float32Array(len);
  const burst = Math.floor(sampleRate * 0.012);
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const attack = i < burst ? 1 : Math.exp(-(i - burst) / (sampleRate * 0.01));
    buf[i] = (Math.sin(2 * Math.PI * 70 * t) + 0.3 * Math.sin(2 * Math.PI * 140 * t)) * 0.85 * attack;
  }
  return buf;
}

/** Split a buffer into consecutive frames of `frameSize` samples. */
export function framesOf(buffer: Float32Array, frameSize: number): Float32Array[] {
  const frames: Float32Array[] = [];
  for (let i = 0; i + frameSize <= buffer.length; i += frameSize) {
    frames.push(buffer.slice(i, i + frameSize));
  }
  return frames;
}
