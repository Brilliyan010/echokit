/**
 * Snow Archery — a touch-only archery game in a snowy night forest.
 * Third EchoKit demo app, by the entrant's decision fully touch-driven:
 * no microphone, no voice events, no calibration. A phone with no mic
 * is the primary device. (Scream House and Hush remain the voice demos.)
 *
 * Controls: press to aim, pull away to draw power, release to fire.
 * Desktop testing fallback: arrow keys nudge the aim, hold Space to draw.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARROWS_PER_ROUND,
  BOARD_H,
  BOARD_W,
  FLIGHT_MS,
  LEVELS,
  MAX_PULL,
  WIN_SCORE,
  aimFromDrag,
  createGame,
  fireArrow,
  nudgeAim,
  pause,
  resume,
  startNextLevel,
  targetYAt,
  windLabel,
  type GameState,
  type ShotResult,
} from './archery';

const BEST_KEY = 'snow-archery:best';
const BOW = { x: 12, y: 8 }; // where arrows fly from (board units)

function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(v: number): void {
  try {
    localStorage.setItem(BEST_KEY, String(v));
  } catch {
    /* private mode — best just won't persist */
  }
}

interface Fx {
  id: number;
  kind: 'popup' | 'particle';
  x: number;
  y: number;
  text?: string;
  dx?: number;
  dy?: number;
  big?: boolean;
}

let fxId = 1;

/** board units (x right, y up) → percentage CSS position on the stage */
function pos(x: number, y: number): { left: string; top: string } {
  return { left: `${(x / BOARD_W) * 100}%`, top: `${(1 - y / BOARD_H) * 100}%` };
}

function projectile(from: { x: number; y: number }, to: { x: number; y: number }, t: number) {
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * 6; // slight arc
  return { x, y };
}

export default function App() {
  const [game, setGame] = useState<GameState>(() => ({ ...createGame(), phase: 'menu' }));
  const [best, setBest] = useState<number>(loadBest);
  const [drag, setDrag] = useState<{ aimX: number; aimY: number; power: number } | null>(null);
  const [charge, setCharge] = useState<number | null>(null); // keyboard draw
  const [flight, setFlight] = useState<{ shot: ShotResult; t0: number } | null>(null);
  const [progress, setProgress] = useState(0);
  const [fx, setFx] = useState<Fx[]>([]);
  const [shakeKey, setShakeKey] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Live clock for the moving level-3 target + reticle drift.
  useEffect(() => {
    if (game.phase !== 'playing') return;
    const timer = setInterval(() => setNow(Date.now()), 50);
    return () => clearInterval(timer);
  }, [game.phase]);

  // Persist the best score when a run ends.
  useEffect(() => {
    if (game.phase === 'won' || game.phase === 'lost') {
      setBest((b) => {
        const nb = Math.max(b, game.score);
        if (nb !== b) saveBest(nb);
        return nb;
      });
    }
  }, [game.phase, game.score]);

  const spawnFx = useCallback((shot: ShotResult) => {
    const burst: Fx[] = [];
    const big = shot.ring === 10;
    burst.push({ id: fxId++, kind: 'popup', x: shot.impactX, y: shot.impactY, text: shot.points > 0 ? `+${shot.points}` : 'MISS', big });
    if (shot.ring === 10) burst.push({ id: fxId++, kind: 'popup', x: shot.impactX, y: shot.impactY + 6, text: 'BULLSEYE!' });
    if (shot.windBonus) burst.push({ id: fxId++, kind: 'popup', x: shot.impactX, y: shot.impactY - 6, text: 'wind read +25' });
    const n = big ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const r = (big ? 10 : 6) + Math.random() * 4;
      burst.push({ id: fxId++, kind: 'particle', x: shot.impactX, y: shot.impactY, dx: Math.cos(a) * r, dy: Math.sin(a) * r, big });
    }
    setFx((f) => [...f, ...burst]);
    if (shot.ring > 0) setShakeKey((k) => k + 1);
    const ids = burst.map((b) => b.id);
    window.setTimeout(() => setFx((f) => f.filter((p) => !ids.includes(p.id))), 1000);
  }, []);

  // Arrow flight animation (rAF), then hit feedback.
  useEffect(() => {
    if (!flight) return;
    let raf = 0;
    const step = () => {
      const p = Math.min(1, (Date.now() - flight.t0) / FLIGHT_MS);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        spawnFx(flight.shot);
        setFlight(null);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [flight, spawnFx]);

  /** Fire with the game's current aim (keyboard space release). */
  const fire = useCallback(
    (power: number) => {
      if (flight || game.phase !== 'playing' || power <= 0.02) return;
      const next = fireArrow(game, power, Date.now());
      if (next === game) return;
      setGame(next);
      setFlight({ shot: next.shots[next.shots.length - 1], t0: Date.now() });
    },
    [flight, game],
  );

  // ---- Touch: press = aim, pull = draw, release = fire -------------------
  const boardFromEvent = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * BOARD_W;
    const y = (1 - (e.clientY - rect.top) / rect.height) * BOARD_H;
    return { x: Math.max(0, Math.min(BOARD_W, x)), y: Math.max(0, Math.min(BOARD_H, y)) };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (game.phase !== 'playing' || flight) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = boardFromEvent(e);
    setDrag({ aimX: p.x, aimY: p.y, power: 0 });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const p = boardFromEvent(e);
    const m = aimFromDrag(drag.aimX, drag.aimY, p.x, p.y, MAX_PULL);
    setDrag({ aimX: m.aimX, aimY: m.aimY, power: m.power });
  };

  const onPointerUp = () => {
    if (!drag) return;
    const { aimX, aimY, power } = drag;
    setDrag(null);
    if (game.phase !== 'playing' || flight) return;
    if (power > 0.02) {
      const next = fireArrow({ ...game, aim: { x: aimX, y: aimY } }, power, Date.now());
      if (next === game) return;
      setGame(next);
      setFlight({ shot: next.shots[next.shots.length - 1], t0: Date.now() });
    } else {
      // A tap just re-aims — no shot.
      setGame({ ...game, aim: { x: aimX, y: aimY } });
    }
  };

  // ---- Keyboard fallback (desktop testing; secondary to touch) ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (game.phase !== 'playing') return;
      const k = e.key;
      if (k === 'ArrowLeft') setGame((g) => nudgeAim(g, -1, 0));
      else if (k === 'ArrowRight') setGame((g) => nudgeAim(g, 1, 0));
      else if (k === 'ArrowUp') setGame((g) => nudgeAim(g, 0, 1));
      else if (k === 'ArrowDown') setGame((g) => nudgeAim(g, 0, -1));
      else if (k === ' ') {
        e.preventDefault();
        if (!e.repeat && charge === null) setCharge(0);
      } else return;
      e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key !== ' ' || charge === null) return;
      const power = charge;
      setCharge(null);
      fire(power);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onUp);
    };
  }, [game.phase, charge, fire]);

  // Space ramps the draw like a finger pull.
  useEffect(() => {
    if (charge === null) return;
    const timer = setInterval(() => setCharge((c) => (c === null ? null : Math.min(1, c + 0.05))), 40);
    return () => clearInterval(timer);
  }, [charge === null]);

  // Snowflakes, generated once.
  const snow = useMemo(() => {
    const mk = (n: number, big: boolean) =>
      Array.from({ length: n }, (_, i) => ({
        id: i + (big ? 1000 : 0),
        left: Math.random() * 100,
        size: big ? 4 + Math.random() * 4 : 1.5 + Math.random() * 2,
        dur: (big ? 4 : 7) + Math.random() * (big ? 3 : 6),
        delay: -Math.random() * 10,
        opacity: big ? 0.85 : 0.35 + Math.random() * 0.4,
        big,
      }));
    return [...mk(60, false), ...mk(20, true)];
  }, []);

  const targetY = targetYAt(game.target, flight ? flight.t0 + FLIGHT_MS : now);
  const aim = drag ? { x: drag.aimX, y: drag.aimY } : game.aim;
  const power = drag ? drag.power : charge ?? 0;
  const flightPos = flight
    ? projectile(BOW, { x: flight.shot.impactX, y: flight.shot.impactY }, progress)
    : null;

  const startRun = () => {
    setFlight(null);
    setFx([]);
    setGame(createGame());
    setNow(Date.now());
  };

  return (
    <div className="app">
      <header>
        <h1>🏹 Snow Archery</h1>
        <p className="tagline">A snowy-night archery range you play with your fingers.</p>
      </header>

      <div className="hud">
        <span>Score <b>{game.score}</b></span>
        <span>Level <b>{game.phase === 'menu' ? 1 : game.level}/{LEVELS}</b></span>
        <span>Arrows <b>{'🏹'.repeat(game.phase === 'menu' ? ARROWS_PER_ROUND : game.arrowsLeft) || '—'}</b></span>
        <span>Wind <b>{windLabel(game.wind)}</b></span>
        {game.bullseyeStreak > 0 && <span className="combo">combo ×{(1 + 0.25 * Math.min(game.bullseyeStreak, 4)).toFixed(2).replace(/\.?0+$/, '')}</span>}
        <span className="grow" />
        {game.phase === 'playing' && (
          <>
            <button type="button" className="ghost" onClick={() => setGame(pause)}>⏸</button>
            <button type="button" className="ghost" onClick={startRun}>↻</button>
          </>
        )}
      </div>

      <div className="power-wrap">
        <div className="power-track"><div className="power-fill" style={{ width: `${power * 100}%` }} /></div>
        <span className="power-label">{power > 0.02 ? `draw ${Math.round(power * 100)}%` : 'draw'}</span>
      </div>

      <div
        key={shakeKey}
        className={`stage ${shakeKey ? 'shake' : ''}`}
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ touchAction: 'none' }}
      >
        <div className="sky" />
        <div className="aurora" />
        <div className="stars" />
        <div className="hills hills-back" />
        <div className="hills hills-front" />
        <div className="snowfield" />
        {snow.map((f) => (
          <span key={f.id} className={f.big ? 'flake flake-big' : 'flake'} style={{ left: `${f.left}%`, width: f.size, height: f.size, opacity: f.opacity, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }} />
        ))}

        {/* target on its tree / snowman */}
        <div className="stand" style={pos(game.target.cx, targetY - game.target.radius - 2)}>
          {game.target.stand === 'tree' ? '🌲' : '⛄'}
        </div>
        <div className="target" style={{ ...pos(game.target.cx, targetY), width: `${game.target.radius * 2}%` }}>
          <div className="ring r1" /><div className="ring r2" /><div className="ring r3" />
        </div>

        {/* impact markers from earlier arrows */}
        {game.shots.map((s, i) => {
          const isFlying = flight && i === game.shots.length - 1;
          if (isFlying) return null;
          return <div key={i} className="impact" style={pos(s.impactX, s.impactY)} title={`+${s.points}`}>➤</div>;
        })}

        {/* in-flight arrow + trail */}
        {flight && flightPos && (
          <>
            <div
              className="trail"
              style={{
                ...pos(BOW.x, BOW.y),
                width: `${Math.hypot(flightPos.x - BOW.x, (flightPos.y - BOW.y) * (BOARD_H / BOARD_W))}%`,
                transform: `rotate(${(Math.atan2((BOW.y - flightPos.y) * (BOARD_W / BOARD_H), flightPos.x - BOW.x) * 180) / Math.PI}deg)`,
              }}
            />
            <div className="arrow" style={pos(flightPos.x, flightPos.y)}>➤</div>
          </>
        )}

        {/* aim reticle */}
        {game.phase === 'playing' && !flight && (
          <div className={`reticle ${drag ? 'dragging' : ''}`} style={pos(aim.x, aim.y)}>
            <span className="cross v" /><span className="cross h" />
          </div>
        )}

        {/* the archer */}
        <div className="archer" style={pos(BOW.x, BOW.y)}>{power > 0.5 ? '🏹' : '🧍'}</div>

        {/* hit feedback */}
        {fx.map((p) =>
          p.kind === 'popup' ? (
            <div key={p.id} className={`popup ${p.big ? 'big' : ''}`} style={pos(p.x, p.y)}>{p.text}</div>
          ) : (
            <span
              key={p.id}
              className={`particle ${p.big ? 'big' : ''}`}
              style={{ ...pos(p.x, p.y), ['--dx' as string]: `${p.dx}px`, ['--dy' as string]: `-${p.dy}px` }}
            />
          ),
        )}

        {/* screens */}
        {game.phase === 'menu' && (
          <div className="overlay">
            <h2>🏹 Snow Archery</h2>
            <p>Three rounds in a snowy night forest. Bullseyes, wind, and a combo for steady hands.</p>
            <ul className="howto">
              <li><b>Press</b> where you want the arrow to go — that's your aim.</li>
              <li><b>Drag away</b> from your finger's start point to draw the bow. A long pull = a fast, wind-proof arrow.</li>
              <li><b>Let go</b> to fire. A tap just re-aims.</li>
              <li>Watch the <b>wind</b>: aim upwind of centre and still score to earn a +25 wind-read bonus.</li>
              <li>Consecutive bullseyes build a <b>combo</b> up to ×2. Score {WIN_SCORE}+ to win.</li>
            </ul>
            <p className="best">Best: {best}</p>
            <button type="button" className="primary" onClick={startRun}>▶ Start</button>
            <p className="hint">Desktop testing: arrow keys aim, hold Space to draw, release Space to fire.</p>
          </div>
        )}
        {game.phase === 'levelClear' && (
          <div className="overlay">
            <h2>🎉 Level {game.level} cleared!</h2>
            <p>Score so far: <b>{game.score}</b> · Best: {best}</p>
            {game.bullseyeStreak > 1 && <p>🔥 {game.bullseyeStreak} bullseyes in a row — combo is live!</p>}
            <button type="button" className="primary" onClick={() => setGame((g) => startNextLevel(g))}>Next level ❯</button>
          </div>
        )}
        {game.phase === 'won' && (
          <div className="overlay">
            <h2>🏆 You win!</h2>
            <p>Final score <b>{game.score}</b> (needed {WIN_SCORE}) · Best: {best}</p>
            <button type="button" className="primary" onClick={startRun}>Play again</button>
          </div>
        )}
        {game.phase === 'lost' && (
          <div className="overlay">
            <h2>❄ The snow wins</h2>
            <p>Final score <b>{game.score}</b> — needed {WIN_SCORE} · Best: {best}</p>
            <button type="button" className="primary" onClick={startRun}>Play again</button>
          </div>
        )}
        {game.phase === 'paused' && (
          <div className="overlay">
            <h2>⏸ Paused</h2>
            <button type="button" className="primary" onClick={() => setGame(resume)}>Resume</button>{' '}
            <button type="button" onClick={startRun}>Restart</button>
          </div>
        )}
      </div>

      <section className="controls">
        {game.phase === 'menu' && (
          <button type="button" className="primary" onClick={startRun}>▶ Start</button>
        )}
        {game.phase === 'playing' && !flight && !drag && (
          <p className="hint">Press on the range to aim, pull to draw, let go to fire. (Desktop: arrows aim, Space draws.)</p>
        )}
      </section>

      <footer>
        <p>
          Snow Archery — third EchoKit demo app. Touch-only by design: no mic,
          no camera, no network; everything runs on your device. The voice-driven
          demos are <b>Scream House</b> and <b>Hush</b>.
        </p>
      </footer>
    </div>
  );
}
