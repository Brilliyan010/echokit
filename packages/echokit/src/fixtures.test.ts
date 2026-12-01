/**
 * Fixture tests (spec: demo-mode, Requirement 2).
 * Fixtures must be deterministic (byte-identical per run) and cover
 * exactly the five kinds.
 */
import { describe, expect, it } from 'vitest';
import { makeClap, makeFixture, makeHum, makeShout, makeSilence, makeWhisper } from './fixtures';

const SR = 16000;

function bytes(buf: Float32Array): string {
  return Buffer.from(buf.buffer as ArrayBuffer, buf.byteOffset, buf.byteLength).toString('base64');
}

describe('fixtures (demo-mode spec)', () => {
  it('generating a fixture twice with the same inputs yields identical samples (Req 2.1)', () => {
    for (const kind of ['clap', 'shout', 'whisper', 'silence', 'hum'] as const) {
      const a = makeFixture(kind, SR);
      const b = makeFixture(kind, SR);
      expect(a.length).toBe(b.length);
      expect(bytes(a)).toBe(bytes(b));
    }
    // Explicit-seed variants too.
    expect(bytes(makeClap(SR, 1234))).toBe(bytes(makeClap(SR, 1234)));
    expect(bytes(makeShout(SR, 1234))).toBe(bytes(makeShout(SR, 1234)));
    expect(bytes(makeWhisper(SR, 1234))).toBe(bytes(makeWhisper(SR, 1234)));
    expect(bytes(makeHum(SR, 330, 2))).toBe(bytes(makeHum(SR, 330, 2)));
    // Different seeds must (virtually always) differ.
    expect(bytes(makeClap(SR, 1))).not.toBe(bytes(makeClap(SR, 2)));
  });

  it('the fixture set is exactly clap, shout, whisper, silence, hum (Req 2.2)', () => {
    const kinds = ['clap', 'shout', 'whisper', 'silence', 'hum'] as const;
    for (const kind of kinds) {
      const buf = makeFixture(kind, SR);
      expect(buf.length).toBeGreaterThan(0);
    }
    // Silence is exactly 1 s of zeros.
    const silence = makeSilence(SR);
    expect(silence.length).toBe(SR);
    expect(silence.every((v) => v === 0)).toBe(true);
  });
});
