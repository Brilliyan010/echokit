/**
 * EchoKit engine handle — the object React apps hold.
 * Wires SoundDetector + EchoEventBus to either the real microphone
 * (Web Audio API) or Demo Mode (synthetic fixtures through the SAME
 * detector pipeline), and exposes the live noise level for meters.
 */
import {
  EchoEventBus,
  SoundDetector,
  calibrateFromLevels,
  createMicEngine,
  defaultCalibration,
  framesOf,
  makeFixture,
  rms,
  type Calibration,
  type FixtureKind,
  type MicEngine,
  type SoundEvent,
} from 'echokit';

export type EngineMode = 'idle' | 'mic' | 'demo';

export interface EngineHandle {
  bus: EchoEventBus;
  detector: SoundDetector;
  getMode(): EngineMode;
  getLevel(): number;
  getCalibration(): Calibration;
  getEvents(): SoundEvent[];
  startMic(): Promise<void>;
  startDemo(kind: FixtureKind): void;
  stop(): void;
  /** Run a room calibration over `durationMs` of live mic audio. */
  calibrate(durationMs?: number): Promise<Calibration>;
  /** Simulate an event (keyboard fallback) — delivered through the bus. */
  simulate(type: SoundEvent['type']): void;
}

const FRAME_SIZE = 1024;
const SAMPLE_RATE = 16000;

export function createEngine(): EngineHandle {
  const bus = new EchoEventBus();
  // Per-device persistence: reload the saved calibration (if any) so the
  // whole engine — detector AND the calibration apps read — starts from it.
  const initial = loadSavedCalibration() ?? defaultCalibration();
  const detector = new SoundDetector(initial, { sampleRate: SAMPLE_RATE });
  let mode: EngineMode = 'idle';
  let level = 0;
  let mic: MicEngine | null = null;
  let demoTimer: ReturnType<typeof setInterval> | null = null;
  let calibration: Calibration = initial;
  const events: SoundEvent[] = [];

  const emit = (ev: SoundEvent) => {
    events.push(ev);
    if (events.length > 200) events.shift();
    bus.emit(ev);
  };

  const onFrame = (frame: Float32Array, nowMs: number) => {
    level = rms(frame);
    for (const ev of detector.feed(frame, nowMs)) emit(ev);
  };

  const stopDemo = () => {
    if (demoTimer !== null) {
      clearInterval(demoTimer);
      demoTimer = null;
    }
  };

  const stopMic = () => {
    mic?.stop();
    mic = null;
  };

  // Local bound functions (never `this`) so destructuring the handle
  // cannot break a method.
  const startMic = async (): Promise<void> => {
    stopDemo();
    stopMic();
    mode = 'mic';
    mic = createMicEngine((frame) => onFrame(frame, performance.now()));
    await mic.start();
  };

  const startDemo = (kind: FixtureKind): void => {
    stopMic();
    stopDemo();
    mode = 'demo';
    const buffer = makeFixture(kind, SAMPLE_RATE);
    const frames = framesOf(buffer, FRAME_SIZE);
    let i = 0;
    let t = performance.now();
    demoTimer = setInterval(() => {
      if (frames.length === 0) return;
      const frame = frames[i % frames.length];
      // Loop the fixture; keep the clock monotonic.
      t += 64;
      onFrame(frame, t);
      i++;
    }, 64);
  };

  const stop = (): void => {
    stopDemo();
    stopMic();
    mode = 'idle';
    level = 0;
  };

  const calibrate = async (durationMs = 30000): Promise<Calibration> => {
    // Calibrate from live mic levels; if the mic is not running yet,
    // start it first so calibration measures the real room.
    if (mode !== 'mic') await startMic();
    const levels: number[] = [];
    const started = performance.now();
    await new Promise<void>((resolve) => {
      const timer = setInterval(() => {
        levels.push(level);
        if (performance.now() - started >= durationMs) {
          clearInterval(timer);
          resolve();
        }
      }, 100);
    });
    calibration = calibrateFromLevels(levels, durationMs);
    detector.setCalibration(calibration);
    try {
      localStorage.setItem('echokit:calibration', JSON.stringify(calibration));
    } catch {
      // Storage unavailable (private mode, etc.) — calibration still works in-memory.
    }
    return calibration;
  };

  const simulate = (type: SoundEvent['type']): void => {
    emit({ type, confidence: 1, timestamp: performance.now(), level });
  };

  return {
    bus,
    detector,
    getMode: () => mode,
    getLevel: () => level,
    getCalibration: () => calibration,
    getEvents: () => [...events],
    startMic,
    startDemo,
    stop,
    calibrate,
    simulate,
  };
}

/** Load a calibration previously saved by `calibrate()` (per-device). */
export function loadSavedCalibration(): Calibration | null {
  try {
    const raw = localStorage.getItem('echokit:calibration');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Calibration;
    if (typeof parsed.noiseFloor !== 'number' || !parsed.thresholds) return null;
    return parsed;
  } catch {
    return null;
  }
}
