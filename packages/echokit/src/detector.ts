/**
 * SoundDetector — the heart of EchoKit.
 *
 * Feed it PCM frames (from the mic or from synthetic Demo Mode fixtures)
 * and it emits typed SoundEvents: clap / shout / whisper / silence / hum.
 *
 * Design notes (see .kiro/specs/event-detector):
 * - A clap is a *short* transient: a spike that collapses on the next
 *   frame. A sustained loud frame is a shout, not a clap — so a spike is
 *   held "pending" for one frame before being classified. Clap latency is
 *   therefore ~1 frame (~64 ms), well under the 150 ms spec budget.
 * - Every event is debounced; silence/whisper/hum need sustained input.
 * - All thresholds come from Calibration, never from magic constants.
 */
import { autocorrelationPitch, isTransientLike, noteName, rms } from './features';
import { defaultCalibration } from './calibration';
import type {
  Calibration,
  DetectorOptions,
  SoundEvent,
} from './types';

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/** Clap confidence: monotonic non-decreasing in burst energy (PBT property 2). */
export function clapConfidence(level: number, clapThreshold: number): number {
  if (level <= clapThreshold) return 0;
  return clamp01((level - clapThreshold) / (clapThreshold * 1.5 + 0.05));
}

interface PendingSpike {
  level: number;
  timestamp: number;
}

export class SoundDetector {
  readonly sampleRate: number;
  readonly frameMs: number;
  private calibration: Calibration;
  private readonly opts: Required<DetectorOptions>;

  private prevRms = 0;
  private pending: PendingSpike | null = null;
  private lastClapAt = -Infinity;
  private lastShoutAt = -Infinity;
  private lastWhisperAt = -Infinity;
  private whisperSince: number | null = null;
  private silenceSince: number | null = null;
  private silenceEmittedForPeriod = false;
  private humFreq: number | null = null;
  private humSince: number | null = null;
  private lastHumAt = -Infinity;

  constructor(calibration: Calibration = defaultCalibration(), options: DetectorOptions = {}) {
    this.calibration = calibration;
    this.sampleRate = options.sampleRate ?? 16000;
    this.frameMs = options.frameMs ?? 64;
    this.opts = {
      sampleRate: this.sampleRate,
      frameMs: this.frameMs,
      clapDebounceMs: options.clapDebounceMs ?? 250,
      shoutDebounceMs: options.shoutDebounceMs ?? 600,
      whisperDebounceMs: options.whisperDebounceMs ?? 1500,
      whisperSustainMs: options.whisperSustainMs ?? 300,
      silenceDurationMs: options.silenceDurationMs ?? 2000,
      humSustainMs: options.humSustainMs ?? 300,
    };
  }

  get thresholds() {
    return this.calibration.thresholds;
  }

  setCalibration(calibration: Calibration): void {
    this.calibration = calibration;
    this.reset();
  }

  reset(): void {
    this.prevRms = 0;
    this.pending = null;
    this.whisperSince = null;
    this.silenceSince = null;
    this.silenceEmittedForPeriod = false;
    this.humFreq = null;
    this.humSince = null;
  }

  /**
   * Feed one PCM frame. `nowMs` is the caller's clock; frames are expected
   * roughly `frameMs` apart. Returns any events detected on this frame.
   */
  feed(frame: Float32Array, nowMs: number): SoundEvent[] {
    const events: SoundEvent[] = [];
    const t = this.calibration.thresholds;
    const level = rms(frame);
    const prev = this.prevRms;

    // --- Resolve a pending spike from the previous frame -----------------
    if (this.pending) {
      const spike = this.pending;
      this.pending = null;
      if (level < spike.level * 0.5) {
        // Collapsed fast: a genuine transient -> clap.
        if (spike.timestamp - this.lastClapAt >= this.opts.clapDebounceMs) {
          this.lastClapAt = spike.timestamp;
          events.push({
            type: 'clap',
            confidence: clapConfidence(spike.level, t.clap),
            timestamp: spike.timestamp,
            level: spike.level,
          });
        }
      } else if (level >= t.shout && !isTransientLike(frame)) {
        // Sustained loud, energy spread across the frame: a shout, not a clap.
        if (nowMs - this.lastShoutAt >= this.opts.shoutDebounceMs) {
          this.lastShoutAt = nowMs;
          events.push({
            type: 'shout',
            confidence: clamp01((level - t.shout) / 0.3 + 0.5),
            timestamp: nowMs,
            level,
          });
        }
      } else if (level >= t.clap && isTransientLike(frame)) {
        // Still loud, but the energy is a fresh short burst (e.g. a second
        // clap one frame after the first): confirm the pending spike as a
        // clap, and hold this frame's spike pending in turn. Debounce
        // decides whether the second one is emitted.
        if (spike.timestamp - this.lastClapAt >= this.opts.clapDebounceMs) {
          this.lastClapAt = spike.timestamp;
          events.push({
            type: 'clap',
            confidence: clapConfidence(spike.level, t.clap),
            timestamp: spike.timestamp,
            level: spike.level,
          });
        }
        this.pending = { level, timestamp: nowMs };
      }
      // Else: middling sustained level — neither clap nor shout; drop it.
    }

    // --- New spike? Hold it pending for one frame to classify it. --------
    const delta = level - prev;
    if (
      !this.pending &&
      level >= t.clap &&
      delta >= 0.1 &&
      level >= Math.max(prev * 2, 0.02)
    ) {
      this.pending = { level, timestamp: nowMs };
    }

    // --- Whisper: low-but-present energy, sustained. ----------------------
    if (level >= t.whisperLow && level <= t.whisperHigh) {
      if (this.whisperSince === null) this.whisperSince = nowMs;
      if (
        nowMs - this.whisperSince >= this.opts.whisperSustainMs &&
        nowMs - this.lastWhisperAt >= this.opts.whisperDebounceMs
      ) {
        this.lastWhisperAt = nowMs;
        events.push({
          type: 'whisper',
          confidence: clamp01(1 - Math.abs(level - (t.whisperLow + t.whisperHigh) / 2) / t.whisperHigh),
          timestamp: nowMs,
          level,
        });
      }
    } else {
      this.whisperSince = null;
    }

    // --- Silence: below the quiet line for silenceDurationMs. ------------
    if (level < t.silence) {
      if (this.silenceSince === null) {
        this.silenceSince = nowMs;
        this.silenceEmittedForPeriod = false;
      }
      if (
        !this.silenceEmittedForPeriod &&
        nowMs - this.silenceSince >= this.opts.silenceDurationMs
      ) {
        this.silenceEmittedForPeriod = true;
        events.push({
          type: 'silence',
          confidence: clamp01(1 - level / Math.max(t.silence, 0.001)),
          timestamp: nowMs,
          level,
        });
      }
    } else {
      this.silenceSince = null;
      this.silenceEmittedForPeriod = false;
    }

    // --- Hum: stable pitch, sustained. ------------------------------------
    if (level >= t.humMin) {
      const freq = autocorrelationPitch(frame, this.sampleRate);
      if (freq !== null) {
        if (this.humFreq === null || Math.abs(freq - this.humFreq) / this.humFreq > 0.03) {
          this.humFreq = freq;
          this.humSince = nowMs;
        } else if (
          this.humSince !== null &&
          nowMs - this.humSince >= this.opts.humSustainMs &&
          nowMs - this.lastHumAt >= 1500
        ) {
          this.lastHumAt = nowMs;
          events.push({
            type: 'hum',
            confidence: 0.9,
            timestamp: nowMs,
            level,
            frequency: freq,
            note: noteName(freq),
          });
        }
      } else {
        this.humFreq = null;
        this.humSince = null;
      }
    } else {
      this.humFreq = null;
      this.humSince = null;
    }

    this.prevRms = level;
    return events;
  }
}
