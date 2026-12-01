/**
 * Known false positive — REPRODUCTION (sound-tuner session, see
 * docs/CALIBRATION.md "Session: door-slam false positive").
 *
 * A 70 Hz door-slam thud (peak RMS 0.25–0.33, LOUDER than the clap
 * fixture's 0.202) is transient-like and fires `clap` at every noise
 * floor. No level threshold can separate it from a real clap: any clap
 * threshold above the slam's level also rejects real claps. The fix is
 * spectral (low-frequency dominance ⇒ not a clap), which is detector
 * logic owned by the event-detector spec — NOT a threshold change.
 *
 * This test is skipped until that spec lands. Un-skip it to verify.
 */
import { expect, it } from 'vitest';
import { SoundDetector } from './detector';
import { defaultCalibration } from './calibration';
import { framesOf, makeDoorSlam, makeSilence } from './fixtures';

const SR = 16000;
const FRAME = 1024;

it.skip('known: a door slam should not fire clap (needs spectral rule)', () => {
  const d = new SoundDetector(defaultCalibration(), { sampleRate: SR });
  const pre = makeSilence(SR, 3);
  const slam = makeDoorSlam(SR);
  const buf = new Float32Array(pre.length + slam.length);
  buf.set(pre, 0);
  buf.set(slam, pre.length);
  const events = framesOf(buf, FRAME).flatMap((f, i) => d.feed(f, i * 64));
  expect(events.filter((e) => e.type === 'clap')).toHaveLength(0);
});
