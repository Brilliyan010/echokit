/** Pure audio-feature extraction over raw PCM frames. No DOM, no AudioContext. */

export function rms(frame: Float32Array | number[]): number {
  if (frame.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / frame.length);
}

export function peak(frame: Float32Array | number[]): number {
  let p = 0;
  for (let i = 0; i < frame.length; i++) {
    const a = Math.abs(frame[i]);
    if (a > p) p = a;
  }
  return p;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function noteName(frequency: number): string {
  if (!(frequency > 0) || !Number.isFinite(frequency)) return '';
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

/**
 * Fundamental frequency via normalized autocorrelation.
 * Searches 60–800 Hz. Returns null when the frame is too quiet or
 * not periodic enough (clarity < 0.7). Deterministic and pure.
 */
export function autocorrelationPitch(
  frame: Float32Array,
  sampleRate: number,
): number | null {
  const n = frame.length;
  if (n < 256 || sampleRate <= 0) return null;
  if (rms(frame) < 0.01) return null;

  // Remove DC offset.
  let mean = 0;
  for (let i = 0; i < n; i++) mean += frame[i];
  mean /= n;

  const minLag = Math.max(1, Math.floor(sampleRate / 800));
  const maxLag = Math.min(n - 1, Math.ceil(sampleRate / 60));

  // Energy at lag 0 (normalization).
  let energy0 = 0;
  for (let i = 0; i < n; i++) {
    const v = frame[i] - mean;
    energy0 += v * v;
  }
  if (energy0 <= 0) return null;

  let bestLag = -1;
  let bestClarity = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < n - lag; i++) {
      corr += (frame[i] - mean) * (frame[i + lag] - mean);
    }
    const clarity = corr / energy0;
    if (clarity > bestClarity) {
      bestClarity = clarity;
      bestLag = lag;
    }
  }
  if (bestLag <= 0 || bestClarity < 0.7) return null;
  return sampleRate / bestLag;
}

/** Deterministic PRNG (mulberry32) so fixtures and tests are reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Is the frame's energy concentrated in a short burst (a clap-like
 * transient) rather than spread across the frame (a shout-like sound)?
 * Splits the frame into 8 windows; transient-like when the loudest window
 * holds more than 60% of the total energy.
 */
export function isTransientLike(frame: Float32Array | number[]): boolean {
  // Sliding windows (1/8 of the frame, 1/4 stride) so a burst straddling a
  // fixed boundary is still caught: a clap's energy sits in ~one window,
  // a shout's energy is spread across all of them.
  const size = Math.max(16, Math.floor(frame.length / 8));
  const stride = Math.max(1, Math.floor(size / 4));
  let total = 0;
  for (let i = 0; i < frame.length; i++) total += frame[i] * frame[i];
  if (total <= 0) return false;
  let max = 0;
  for (let start = 0; start + size <= frame.length; start += stride) {
    let e = 0;
    for (let i = start; i < start + size; i++) e += frame[i] * frame[i];
    if (e > max) max = e;
  }
  return max / total > 0.6;
}
