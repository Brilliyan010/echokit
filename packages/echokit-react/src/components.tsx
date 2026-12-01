/**
 * EchoKit React components: CalibrationWizard + NoiseMeter.
 * Pure presentational logic — no audio access beyond the props.
 */
import { useState } from 'react';
import type { Calibration } from 'echokit';

export function CalibrationWizard({
  durationMs = 30000,
  onCalibrate,
  onSkip,
}: {
  /** How long to listen to the room (default 30 s, per spec). */
  durationMs?: number;
  /** Runs the real calibration (engine.calibrate) and resolves with it. */
  onCalibrate: (durationMs: number) => Promise<Calibration>;
  onSkip: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<Calibration | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = () => {
    setRunning(true);
    setProgress(0);
    setError(null);
    const started = performance.now();
    const timer = setInterval(() => {
      setProgress(Math.min(1, (performance.now() - started) / durationMs));
    }, 100);
    void onCalibrate(durationMs)
      .then((cal) => setDone(cal))
      .catch((e: unknown) => {
        // Mic denied or unavailable — never a bare error: skip stays offered.
        setError(
          e instanceof Error ? e.message : 'Microphone unavailable.',
        );
      })
      .finally(() => {
        clearInterval(timer);
        setRunning(false);
      });
  };

  return (
    <div className="echokit-wizard">
      <h3>Calibrate your room</h3>
      <p>
        Stay quiet for {Math.round(durationMs / 1000)} seconds while EchoKit
        measures your room&apos;s noise floor. Every threshold is derived from
        this — no fixed magic numbers.
      </p>
      <div className="echokit-progress">
        <div
          className="echokit-progress-bar"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      <p>
        {error
          ? `Microphone unavailable: ${error} — you can skip and use Demo Mode or the keyboard (C/S/W).`
          : done
            ? `Done — noise floor ${done.noiseFloor.toFixed(4)} (clap above ${done.thresholds.clap.toFixed(3)}, shout above ${done.thresholds.shout.toFixed(3)}).`
            : running
              ? `Listening… ${Math.round(progress * 100)}%`
              : 'Ready when you are.'}
      </p>
      <button type="button" onClick={start} disabled={running}>
        {running ? 'Listening…' : done ? 'Re-calibrate' : 'Start calibration'}
      </button>{' '}
      <button type="button" onClick={onSkip}>
        Skip — use default thresholds
      </button>
    </div>
  );
}

export function NoiseMeter({
  level,
  calibration,
  label = 'Noise',
  quietThreshold,
}: {
  level: number;
  calibration: Calibration;
  label?: string;
  /** Optional teacher-set quiet line (Hush). Overrides the calibration-derived
   *  marker so the threshold slider moves it immediately. */
  quietThreshold?: number;
}) {
  const t = calibration.thresholds;
  const quiet = quietThreshold ?? t.silence;
  // Scale: 0..shout threshold maps to 0..100%.
  const pct = Math.min(100, Math.max(0, (level / Math.max(t.shout, 0.01)) * 100));
  const quietPct = Math.min(100, (quiet / Math.max(t.shout, 0.01)) * 100);
  const state = level < quiet ? 'quiet' : level < t.clap ? 'normal' : 'loud';
  return (
    <div className="echokit-meter" data-state={state} aria-label={`${label}: ${state}`}>
      <div className="echokit-meter-label">
        <span>{label}</span>
        <span>{state === 'quiet' ? 'Quiet' : state === 'normal' ? 'Normal' : 'Loud!'}</span>
      </div>
      <div className="echokit-meter-track">
        <div className="echokit-meter-fill" style={{ width: `${pct}%` }} />
        <div className="echokit-meter-threshold" style={{ left: `${quietPct}%` }} />
      </div>
      <div className="echokit-meter-readout">
        level {level.toFixed(3)} · quiet below {quiet.toFixed(3)} · clap above{' '}
        {t.clap.toFixed(3)}
      </div>
    </div>
  );
}
