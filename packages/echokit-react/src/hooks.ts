/**
 * React hooks — the API apps use (spec: event-bus-react).
 * An app subscribes to an event in under 10 lines:
 *
 *   const engine = useEchoKit();
 *   useSoundEvent(engine, 'clap', () => lightCandle());
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createEngine, type EngineHandle } from './engine';
import type { Calibration, SoundEvent, SoundEventType } from 'echokit';

export function useEchoKit(): EngineHandle & {
  mode: EngineModeState;
  level: number;
  events: SoundEvent[];
  calibration: Calibration;
  error: string | null;
  startMic(): Promise<void>;
  startDemo(kind: import('echokit').FixtureKind): void;
  stop(): void;
  calibrate(durationMs?: number): Promise<Calibration>;
} {
  const ref = useRef<EngineHandle | null>(null);
  if (ref.current === null) {
    ref.current = createEngine(); // reloads the saved per-device calibration itself
  }
  const engine = ref.current;
  const [mode, setMode] = useState<EngineModeState>('idle');
  const [level, setLevel] = useState(0);
  const [events, setEvents] = useState<SoundEvent[]>([]);
  const [calibration, setCalibration] = useState<Calibration>(engine.getCalibration());
  const [error, setError] = useState<string | null>(null);

  // Poll the engine's live level + event log (cheap: 10 Hz, no re-render storm).
  useEffect(() => {
    const timer = setInterval(() => {
      setLevel(engine.getLevel());
      setMode(engine.getMode());
      setEvents(engine.getEvents());
    }, 100);
    return () => clearInterval(timer);
  }, [engine]);

  useEffect(() => () => engine.stop(), [engine]);

  const startMic = useCallback(async () => {
    setError(null);
    try {
      await engine.startMic();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Microphone unavailable.');
    }
  }, [engine]);

  const startDemo = useCallback(
    (kind: import('echokit').FixtureKind) => {
      setError(null);
      engine.startDemo(kind);
    },
    [engine],
  );

  const stop = useCallback(() => engine.stop(), [engine]);

  const calibrate = useCallback(
    async (durationMs?: number) => {
      try {
        const cal = await engine.calibrate(durationMs);
        setCalibration(cal);
        setError(null);
        return cal;
      } catch (e) {
        // Surface mic/permission failures so the app can offer Demo Mode.
        setError(e instanceof Error ? e.message : 'Microphone unavailable.');
        throw e;
      }
    },
    [engine],
  );

  return {
    ...engine,
    mode,
    level,
    events,
    calibration,
    error,
    startMic,
    startDemo,
    stop,
    calibrate,
  };
}

type EngineModeState = import('./engine').EngineMode;

/** Subscribe to one event type. Handler always sees the latest closure. */
export function useSoundEvent(
  engine: EngineHandle,
  type: SoundEventType,
  handler: (event: SoundEvent) => void,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(
    () => engine.bus.subscribe((e) => {
      if (e.type === type) handlerRef.current(e);
    }),
    [engine, type],
  );
}

/** Live noise level (RMS 0..~1) from an engine handle. */
export function useNoiseLevel(engine: { getLevel(): number }): number {
  const [level, setLevel] = useState(engine.getLevel());
  useEffect(() => {
    const timer = setInterval(() => setLevel(engine.getLevel()), 100);
    return () => clearInterval(timer);
  }, [engine]);
  return level;
}

/** Current calibration (noise floor + derived thresholds). */
export function useCalibrated(engine: {
  getCalibration(): Calibration;
}): Calibration {
  const [cal, setCal] = useState(engine.getCalibration());
  useEffect(() => {
    const timer = setInterval(() => setCal(engine.getCalibration()), 500);
    return () => clearInterval(timer);
  }, [engine]);
  return cal;
}
