/**
 * EchoKit event schema — the contract between the audio engine and every app.
 * Apps must ONLY talk to the engine through these typed events.
 */

export type SoundEventType = 'clap' | 'shout' | 'whisper' | 'silence' | 'hum';

export interface SoundEvent {
  /** Event kind. `hum` carries `frequency` + `note`. */
  type: SoundEventType;
  /** Detector confidence, 0..1. Monotonic in burst energy for `clap`. */
  confidence: number;
  /** Milliseconds on the caller's clock (performance.now() in the browser). */
  timestamp: number;
  /** RMS level of the frame that produced the event. */
  level: number;
  /** Hum only: detected fundamental frequency in Hz. */
  frequency?: number;
  /** Hum only: nearest note name, e.g. "A4". */
  note?: string;
}

export interface DetectorThresholds {
  /** Measured room noise floor (RMS). Everything else derives from it. */
  noiseFloor: number;
  /** RMS a transient spike must reach to count as a clap. */
  clap: number;
  /** RMS sustained level must reach to count as a shout. */
  shout: number;
  /** Whisper band: RMS must stay inside [whisperLow, whisperHigh]. */
  whisperLow: number;
  whisperHigh: number;
  /** Below this RMS the room counts as quiet. */
  silence: number;
  /** Minimum RMS for a hum to be considered. */
  humMin: number;
}

export interface Calibration {
  noiseFloor: number;
  thresholds: DetectorThresholds;
  sampleCount: number;
  durationMs: number;
}

export interface DetectorOptions {
  sampleRate?: number;
  /** Frame length in ms (default 64). Clap latency is ~1 frame. */
  frameMs?: number;
  clapDebounceMs?: number;
  shoutDebounceMs?: number;
  whisperDebounceMs?: number;
  /** How long whisper-level audio must sustain before emitting (default 300). */
  whisperSustainMs?: number;
  /** How long quiet must last before a `silence` event (default 2000). */
  silenceDurationMs?: number;
  /** How long a stable pitch must sustain before a `hum` event (default 300). */
  humSustainMs?: number;
}

export type SoundEventHandler = (event: SoundEvent) => void;
