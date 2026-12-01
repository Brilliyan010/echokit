import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';

describe('shrink sanity', () => {
  it('fast-check reports a shrunken counterexample', () => {
    // Deliberately false property: every integer is >= 1000.
    // Expect failure with a MINIMAL (shrunk) counterexample, i.e. 1000 itself.
    const err = (() => {
      try {
        fc.assert(
          fc.property(fc.integer({ min: 0, max: 100000 }), (n) => {
            expect(n).toBeGreaterThanOrEqual(1000);
          }),
          { numRuns: 100 },
        );
      } catch (e) {
        return e as Error;
      }
    })();
    expect(err).toBeDefined();
    expect(err?.message).toMatch(/Counterexample/);
    // Shrunk to the minimal failing value: 0 (the smallest n failing "n >= 1000").
    expect(err?.message).toMatch(/Counterexample: \[0\]/);
    expect(err?.message).toMatch(/Shrunk/);
  });
});
