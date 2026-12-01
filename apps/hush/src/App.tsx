/**
 * Hush — the Quiet Guardian. A noise monitor for classrooms and libraries,
 * built on EchoKit: the same sound → event pipeline as Scream House,
 * driving a live ghost meter, quiet streaks, and session statistics.
 * Mic, Demo Mode (synthetic audio through the real detector), and keyboard
 * fallback (C = clap spike, S = shout spike) all work.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CalibrationWizard, NoiseMeter, useEchoKit, useSoundEvent } from 'echokit-react';
import type { FixtureKind, SoundEventType } from 'echokit';
import { createSession, formatDuration, recordLevel, summarize, type SessionStats, type SessionSummary } from './session';

const HISTORY_KEY = 'hush:history';

interface HistoryEntry extends SessionSummary {
  endedAt: string;
}

function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]') as HistoryEntry[];
  } catch {
    return [];
  }
}

const DEMO_MS: Record<FixtureKind, number> = {
  clap: 600,
  shout: 1400,
  whisper: 1600,
  silence: 3200,
  hum: 1600,
};

export default function App() {
  const engine = useEchoKit();
  const [threshold, setThreshold] = useState(0.05);
  const [classMode, setClassMode] = useState(false);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState<SessionStats>(() => createSession(Date.now()));
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [showCalibrate, setShowCalibrate] = useState(false);
  const [flash, setFlash] = useState('');
  const statsRef = useRef(stats);
  statsRef.current = stats;

  // Sample the live level into session stats at 10 Hz.
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const dt = now - last;
      last = now;
      setStats((s) => recordLevel(s, engine.getLevel(), threshold, now, dt));
    }, 100);
    return () => clearInterval(timer);
  }, [running, threshold, engine]);

  useSoundEvent(engine, 'clap', () => setFlash('👏 A clap! That counts as noise.'));
  useSoundEvent(engine, 'shout', () => setFlash('😱 A shout! Way over the limit.'));
  useSoundEvent(engine, 'silence', () => setFlash('🤫 Beautiful silence — streak growing.'));

  // Keyboard fallback: C = clap spike, S = shout spike.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const map: Record<string, SoundEventType> = { c: 'clap', s: 'shout' };
      const type = map[e.key.toLowerCase()];
      if (type) engine.simulate(type);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engine]);

  const start = useCallback(async () => {
    await engine.startMic();
    setStats(createSession(Date.now()));
    setRunning(true);
  }, [engine]);

  const demoOnce = (kind: FixtureKind) => {
    if (!running) {
      setStats(createSession(Date.now()));
      setRunning(true);
    }
    // If the mic was live, resume it after the fixture so monitoring continues.
    const wasMic = engine.getMode() === 'mic';
    engine.startDemo(kind);
    window.setTimeout(() => {
      engine.stop();
      if (wasMic) void engine.startMic();
    }, DEMO_MS[kind]);
  };

  const stopSession = () => {
    engine.stop();
    setRunning(false);
    const summary = summarize(statsRef.current);
    const entry: HistoryEntry = { ...summary, endedAt: new Date().toISOString() };
    const next = [entry, ...history].slice(0, 20);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // History is a bonus; the session stats on screen still work.
    }
  };

  const summary = summarize(stats);
  const level = engine.level;
  const quiet = level < threshold;
  const mood = !running ? '😴' : quiet ? '😊' : level < threshold * 3 ? '😐' : '😱';
  const overLimit = classMode && running && level >= threshold;

  return (
    <div className="hush">
      <header>
        <h1>🤫 Hush — the Quiet Guardian</h1>
        <p className="tagline">A friendly noise monitor for classrooms &amp; libraries. Powered by EchoKit.</p>
      </header>

      <section className={`ghost-card ${overLimit ? 'over' : ''}`} aria-live="polite">
        <div className="ghost-mood">{mood}</div>
        <p className="ghost-says">
          {!running
            ? 'Press Start and I will watch over the room.'
            : quiet
              ? 'So quiet… the guardian is happy.'
              : overLimit
                ? 'Shhh! Over the class limit — gentle reminder!'
                : 'A little noisy — let\'s bring it down.'}
        </p>
        {flash && <p className="flash">{flash}</p>}
      </section>

      <NoiseMeter level={level} calibration={engine.calibration} quietThreshold={threshold} label="Room noise" />
      {engine.error && <p className="error">Mic error: {engine.error} — try Demo Mode below.</p>}

      <section className="controls">
        {!running ? (
          <>
            <button type="button" className="primary" onClick={() => void start()}>🎤 Start monitoring (mic)</button>{' '}
            <button type="button" onClick={() => demoOnce('silence')}>Try without mic (Demo Mode)</button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => demoOnce('clap')}>👏 Simulate a clap</button>{' '}
            <button type="button" onClick={() => demoOnce('shout')}>😱 Simulate a shout</button>{' '}
            <button type="button" onClick={() => demoOnce('silence')}>🤫 Simulate silence</button>{' '}
            <button type="button" onClick={stopSession}>Stop &amp; save session</button>
          </>
        )}
        <p className="hint">Keyboard fallback: <kbd>C</kbd> clap · <kbd>S</kbd> shout.</p>
      </section>

      <section className="settings">
        <label>
          Quiet threshold: <b>{threshold.toFixed(2)}</b>
          <input
            type="range"
            min={0.02}
            max={0.3}
            step={0.01}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={classMode} onChange={(e) => setClassMode(e.target.checked)} />
          Class mode — warn gently when the room goes over the threshold
        </label>
        <p>
          <button type="button" onClick={() => setShowCalibrate((v) => !v)}>
            {showCalibrate ? 'Hide calibration' : 'Calibrate to this room'}
          </button>
        </p>
        {showCalibrate && (
          <CalibrationWizard
            durationMs={5000}
            onCalibrate={(ms) => engine.calibrate(ms)}
            onSkip={() => setShowCalibrate(false)}
          />
        )}
      </section>

      <section className="stats">
        <h2>Session</h2>
        <div className="stat-grid">
          <div><span>Quiet streak</span><b>{formatDuration(Math.round(stats.currentStreakMs / 1000))}</b></div>
          <div><span>Best streak</span><b>{formatDuration(summary.bestStreakSec)}</b></div>
          <div><span>Quiet time</span><b>{summary.quietPct.toFixed(0)}%</b></div>
          <div><span>Average level</span><b>{summary.avg.toFixed(3)}</b></div>
          <div><span>Peak level</span><b>{summary.peak.toFixed(3)}</b></div>
          <div><span>Session length</span><b>{formatDuration(summary.durationSec)}</b></div>
        </div>
      </section>

      {history.length > 0 && (
        <section className="history">
          <h2>Past sessions</h2>
          <ul>
            {history.map((h, i) => (
              <li key={i}>
                {new Date(h.endedAt).toLocaleString()} — {formatDuration(h.durationSec)}, {h.quietPct.toFixed(0)}% quiet, best streak {formatDuration(h.bestStreakSec)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="events">
        <h3>Sound events detected</h3>
        <p>
          {engine.events.length === 0
            ? 'None yet.'
            : engine.events.slice(-8).map((e) => `${e.type} (${Math.round(e.confidence * 100)}%)`).join(' · ')}
        </p>
      </section>

      <footer>
        <p>
          Hush is one of two demo apps built on the EchoKit template (sound → event,
          no server, audio never leaves your device). The other is <b>Scream House</b>,
          a haunted-house game played with your voice.
        </p>
      </footer>
    </div>
  );
}
