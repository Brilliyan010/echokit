/**
 * Scream House — a haunted-house game played with your voice.
 * Built on EchoKit: shout banishes ghosts, whisper sneaks between rooms,
 * clap lights candles (lives). Mic, Demo Mode (no mic needed), and
 * keyboard fallback (C / S / W) all feed the same event bus.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CalibrationWizard, NoiseMeter, useEchoKit, useSoundEvent } from 'echokit-react';
import type { FixtureKind, SoundEventType } from 'echokit';
import {
  GHOST_ATTACK_MS,
  MAX_CANDLES,
  ROOMS,
  applySoundEvent,
  createGame,
  ghostsHere,
  spawnGhost,
  tick,
  type GameState,
} from './game';

const DEMO_MS: Record<FixtureKind, number> = {
  clap: 600,
  shout: 1400,
  whisper: 1600,
  silence: 3200,
  hum: 1600,
};

const GHOST_FACE: Record<string, string> = {
  wisp: '👻',
  shade: '😈',
  poltergeist: '💀',
};

export default function App() {
  const engine = useEchoKit();
  const [game, setGame] = useState<GameState>(() => ({ ...createGame(0), phase: 'menu' }));
  const [showCalibrate, setShowCalibrate] = useState(false);
  const [started, setStarted] = useState(false);
  const gameRef = useRef(game);
  gameRef.current = game;

  const onEvent = useCallback((type: SoundEventType) => {
    setGame((g) => applySoundEvent(g, type, Date.now()));
  }, []);

  useSoundEvent(engine, 'clap', () => onEvent('clap'));
  useSoundEvent(engine, 'shout', () => onEvent('shout'));
  useSoundEvent(engine, 'whisper', () => onEvent('whisper'));
  useSoundEvent(engine, 'silence', () => onEvent('silence'));

  // Ghost spawns + attacks.
  useEffect(() => {
    if (game.phase !== 'playing') return;
    const timer = setInterval(() => {
      const now = Date.now();
      setGame((g) => {
        let next = tick(g, now);
        if (next.phase === 'playing' && next.ghosts.length < 2 && Math.random() < 0.35) {
          next = spawnGhost(next, now);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [game.phase]);

  // Keyboard fallback: C = clap, S = shout, W = whisper, H = hum.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const map: Record<string, SoundEventType> = { c: 'clap', s: 'shout', w: 'whisper', h: 'hum' };
      const type = map[e.key.toLowerCase()];
      if (type) engine.simulate(type);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engine]);

  const startGame = async (withMic: boolean) => {
    if (withMic) await engine.startMic();
    setGame(createGame(Date.now()));
    setStarted(true);
  };

  const demoOnce = (kind: FixtureKind) => {
    if (!started) setGame(createGame(Date.now()));
    setStarted(true);
    engine.startDemo(kind);
    window.setTimeout(() => engine.stop(), DEMO_MS[kind]);
  };

  const room = ROOMS.find((r) => r.id === game.room) ?? ROOMS[0];
  const ghost = ghostsHere(game)[0];
  const candles = '🕯️'.repeat(game.candles) + '·'.repeat(MAX_CANDLES - game.candles);

  return (
    <div className="house">
      <header>
        <h1>🏚️ Scream House</h1>
        <p className="tagline">A haunted house you play with your voice — powered by EchoKit.</p>
      </header>

      <div className="hud">
        <span>Score <b>{game.score}</b></span>
        <span>Level <b>{game.level} / 3</b></span>
        <span>Candles <b>{candles}</b></span>
        <span>Mode <b>{engine.mode}</b></span>
      </div>

      <NoiseMeter level={engine.level} calibration={engine.calibration} label="Your voice" />
      {engine.error && <p className="error">Mic error: {engine.error} — try Demo Mode below.</p>}

      <section className="room">
        <h2>{room.name}</h2>
        <p>{room.description}</p>
        <div className="stage" aria-live="polite">
          {game.phase === 'menu' && <div className="big">🚪</div>}
          {game.phase === 'playing' && ghost && (
            <div className="ghost">
              <div className="ghost-face">{GHOST_FACE[ghost.kind] ?? '👻'}</div>
              <p>A {ghost.kind} is here! <b>SHOUT</b> to banish it — you have {Math.max(0, Math.ceil((GHOST_ATTACK_MS - (Date.now() - ghost.spawnedAt)) / 1000))}s!</p>
            </div>
          )}
          {game.phase === 'playing' && !ghost && (
            <div className="big">🕯️<p>All quiet… for now. Whisper to sneak to the next room.</p></div>
          )}
          {game.phase === 'won' && <div className="big">🎉<p>The house falls silent. You win!</p></div>}
          {game.phase === 'lost' && <div className="big">💀<p>The last candle goes out… Game over.</p></div>}
        </div>
      </section>

      <section className="controls">
        {game.phase === 'menu' && (
          <>
            <button type="button" className="primary" onClick={() => void startGame(true)}>
              🎤 Play with microphone
            </button>{' '}
            <button type="button" onClick={() => startGame(false)}>
              Play without mic (Demo Mode)
            </button>
          </>
        )}
        {(game.phase === 'won' || game.phase === 'lost') && (
          <button type="button" className="primary" onClick={() => setGame(createGame(Date.now()))}>
            Play again
          </button>
        )}
        {game.phase === 'playing' && (
          <>
            <button type="button" onClick={() => demoOnce('clap')}>👏 Clap — light a candle</button>{' '}
            <button type="button" onClick={() => demoOnce('shout')}>😱 Shout — banish ghost</button>{' '}
            <button type="button" onClick={() => demoOnce('whisper')}>🤫 Whisper — sneak away</button>{' '}
            <button type="button" onClick={() => demoOnce('silence')}>🤫 Silence — stillness bonus</button>{' '}
            <button type="button" onClick={() => engine.stop()}>Stop audio</button>
          </>
        )}
        <p className="hint">
          Keyboard fallback: <kbd>C</kbd> clap · <kbd>S</kbd> shout · <kbd>W</kbd> whisper · <kbd>H</kbd> hum.
          Demo buttons play synthetic audio through the real detector — no mic needed.
        </p>
        <p>
          <button type="button" onClick={() => setShowCalibrate((v) => !v)}>
            {showCalibrate ? 'Hide calibration' : 'Calibrate my room'}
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

      <section className="log">
        <h3>What happened</h3>
        <ul>
          {game.log.slice().reverse().map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="events">
        <h3>Sound events detected</h3>
        <p>
          {engine.events.length === 0
            ? 'None yet — clap, shout, or whisper.'
            : engine.events.slice(-8).map((e) => `${e.type} (${Math.round(e.confidence * 100)}%)`).join(' · ')}
        </p>
      </section>

      <footer>
        <p>
          Scream House is one of two demo apps built on the EchoKit template
          (sound → event, no server, audio never leaves your device).
          The other is <b>Hush</b>, a quiet-room monitor for teachers.
        </p>
      </footer>
    </div>
  );
}
