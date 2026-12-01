/**
 * Snow Archery — front-view 3D archery (perspective-projected canvas).
 * Touch-only by design: no microphone, no voice events, no calibration.
 * The player faces the target down a snowy range; the finger IS the aim
 * (perspective-correct on the target plane), holding draws the bow,
 * releasing looses the arrow. Desktop testing fallback: arrow keys aim,
 * hold Space to draw.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ARROWS_PER_ROUND,
  FLIGHT_MS,
  LEVELS,
  MIN_POWER,
  WIN_SCORE,
  clampAim,
  createGame,
  fireArrow,
  nudgeAim,
  pause,
  powerFromHold,
  resume,
  startNextLevel,
  targetYAt,
  windLabel,
  type GameState,
} from './archery';
import {
  createScene,
  drawScene,
  makeView,
  screenToPlane,
  spawnShotFx,
  type Fx,
  type View,
} from './scene3d';

const BEST_KEY = 'snow-archery:best';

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

interface DragState {
  t0: number;
  aimX: number;
  aimY: number;
}

export default function App() {
  const [game, setGame] = useState<GameState>(() => ({ ...createGame(), phase: 'menu' }));
  const [best, setBest] = useState<number>(loadBest);
  const [shakeKey, setShakeKey] = useState(0);

  const gameRef = useRef(game);
  gameRef.current = game;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef(createScene());
  const dragRef = useRef<DragState | null>(null);
  const spaceT0Ref = useRef<number | null>(null);
  const flightRef = useRef<{ shotIdx: number; t0: number } | null>(null);
  const fxRef = useRef<Fx[]>([]);
  const viewRef = useRef<View>(makeView(300, 200));
  const lastTRef = useRef<number>(performance.now());

  // Re-trigger the hit shake WITHOUT remounting the stage. The old code put
  // key={shakeKey} on the stage div, so every scoring hit unmounted the whole
  // stage — canvas included. The resize effect ([]) still held the OLD canvas
  // element; its ResizeObserver fired on detach, measured 0×0, and set the
  // view to makeView(0, 0). The next frame then spun the renderer forever in
  // the sky loops (step v.w/N with v.w = 0) and the page froze — reproduced
  // twice headless: two renderer processes pinned at 60–84% CPU, DevTools
  // unresponsive after any scoring hit. The canvas itself is now stable, so
  // the shake replays by toggling the class instead.
  useEffect(() => {
    if (!shakeKey) return;
    const el = stageRef.current;
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth; // force reflow so the animation restarts
    el.classList.add('shake');
  }, [shakeKey]);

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

  const fire = useCallback((aimX: number, aimY: number, power: number) => {
    const g = gameRef.current;
    if (g.phase !== 'playing' || power <= MIN_POWER) return;
    const now = performance.now();
    const next = fireArrow({ ...g, aim: { x: aimX, y: aimY } }, power, now);
    if (next === g) return;
    setGame(next);
    flightRef.current = { shotIdx: next.shots.length - 1, t0: now };
  }, []);

  // Resize handling: canvas backing store tracks the element (DPR-aware).
  useEffect(() => {
    const canvas = canvasRef.current!;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      // A 0×0 rect (detached / not laid out yet) must not become the view:
      // makeView(0, 0) used to freeze the renderer in the sky loops.
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      viewRef.current = makeView(canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // The render loop — one rAF, everything visual happens on the canvas.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTRef.current) / 1000);
      lastTRef.current = now;

      const g = gameRef.current;
      const playing = g.phase === 'playing';
      const flight = flightRef.current;
      let progress = 0;
      if (flight) {
        progress = Math.min(1, (now - flight.t0) / FLIGHT_MS);
        if (progress >= 1) {
          const shot = g.shots[flight.shotIdx];
          if (shot) {
            fxRef.current.push(...spawnShotFx(shot));
            if (shot.ring > 0) setShakeKey((k) => k + 1);
          }
          flightRef.current = null;
          progress = 1;
        }
      }

      // fx aging
      if (fxRef.current.length) {
        for (const f of fxRef.current) f.age += dt;
        fxRef.current = fxRef.current.filter((f) => f.age < 1.0);
      }

      const drag = dragRef.current;
      const power = drag
        ? powerFromHold(now - drag.t0)
        : spaceT0Ref.current !== null
          ? powerFromHold(now - spaceT0Ref.current)
          : 0;
      const aim =
        playing && drag
          ? { x: drag.aimX, y: drag.aimY }
          : playing
            ? g.aim
            : null;

      const tDisp = flight ? flight.t0 + FLIGHT_MS * progress : now;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        drawScene(ctx, sceneRef.current, viewRef.current, {
          t: now / 1000,
          dt,
          target: g.target,
          targetY: targetYAt(g.target, tDisp),
          aim,
          power: playing ? power : 0,
          wind: g.wind,
          shots: flight ? g.shots.slice(0, -1) : g.shots,
          flight:
            flight && g.shots[flight.shotIdx]
              ? { shot: g.shots[flight.shotIdx], t: progress }
              : null,
          fx: fxRef.current,
          playing,
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ---- Touch: press = aim under finger, hold = draw, release = fire ------
  const planeFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const v = viewRef.current;
    // view is in canvas backing pixels; scale client → backing
    const sx = ((e.clientX - rect.left) / rect.width) * v.w;
    const sy = ((e.clientY - rect.top) / rect.height) * v.h;
    return clampAim(
      screenToPlane(v, gameRef.current.target.z, sx, sy).x,
      screenToPlane(v, gameRef.current.target.z, sx, sy).y,
    );
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameRef.current.phase !== 'playing' || flightRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = planeFromEvent(e);
    dragRef.current = { t0: performance.now(), aimX: p.x, aimY: p.y };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const p = planeFromEvent(e);
    drag.aimX = p.x;
    drag.aimY = p.y;
  };

  const onPointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    const g = gameRef.current;
    if (g.phase !== 'playing' || flightRef.current) return;
    const power = powerFromHold(performance.now() - drag.t0);
    if (power > MIN_POWER) fire(drag.aimX, drag.aimY, power);
    else {
      // A tap just re-aims — no shot.
      setGame((s) => ({ ...s, aim: { x: drag.aimX, y: drag.aimY } }));
    }
  };

  // ---- Keyboard fallback (desktop testing; secondary to touch) ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (g.phase !== 'playing') return;
      const k = e.key;
      if (k === 'ArrowLeft') setGame((s) => nudgeAim(s, -0.5, 0));
      else if (k === 'ArrowRight') setGame((s) => nudgeAim(s, 0.5, 0));
      else if (k === 'ArrowUp') setGame((s) => nudgeAim(s, 0, 0.5));
      else if (k === 'ArrowDown') setGame((s) => nudgeAim(s, 0, -0.5));
      else if (k === ' ') {
        e.preventDefault();
        if (!e.repeat && spaceT0Ref.current === null) spaceT0Ref.current = performance.now();
      } else return;
      e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key !== ' ' || spaceT0Ref.current === null) return;
      const t0 = spaceT0Ref.current;
      spaceT0Ref.current = null;
      const g = gameRef.current;
      const power = powerFromHold(performance.now() - t0);
      if (g.phase === 'playing') fire(g.aim.x, g.aim.y, power);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onUp);
    };
  }, [fire]);

  const startRun = () => {
    flightRef.current = null;
    fxRef.current = [];
    dragRef.current = null;
    spaceT0Ref.current = null;
    sceneRef.current = createScene();
    setGame(createGame());
  };

  const phase = game.phase;
  const combo = game.bullseyeStreak > 0;

  return (
    <div className="app">
      <header>
        <h1>🏹 Snow Archery</h1>
        <p className="tagline">A snowy range you face head-on — real depth, one finger.</p>
      </header>

      <div className="hud">
        <span>Score <b>{game.score}</b></span>
        <span>Level <b>{phase === 'menu' ? 1 : game.level}/{LEVELS}</b></span>
        <span>Arrows <b>{'🏹'.repeat(phase === 'menu' ? ARROWS_PER_ROUND : game.arrowsLeft) || '—'}</b></span>
        <span>Wind <b>{windLabel(game.wind)}</b></span>
        {combo && (
          <span className="combo">
            combo ×{(1 + 0.25 * Math.min(game.bullseyeStreak, 4)).toFixed(2).replace(/\.?0+$/, '')}
          </span>
        )}
        <span className="grow" />
        {phase === 'playing' && (
          <>
            <button type="button" className="ghost" onClick={() => setGame(pause)}>⏸</button>
            <button type="button" className="ghost" onClick={startRun}>↻</button>
          </>
        )}
      </div>

      <div ref={stageRef} className="stage">
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />

        {phase === 'menu' && (
          <div className="overlay">
            <h2>🏹 Snow Archery</h2>
            <p>Three rounds down a snowy 3D range. Bullseyes, wind, and a combo for steady hands.</p>
            <ul className="howto">
              <li><b>Press &amp; drag</b> — the crosshair follows your finger on the target.</li>
              <li><b>Hold</b> to draw the bow (the meter fills); a fast, rushed draw drifts more in the wind.</li>
              <li><b>Let go</b> to loose the arrow. A quick tap just re-aims.</li>
              <li>Watch the <b>wind</b>: aim upwind of centre and still score to earn a +25 wind-read bonus.</li>
              <li>Consecutive bullseyes build a <b>combo</b> up to ×2. Score {WIN_SCORE}+ to win.</li>
            </ul>
            <p className="best">Best: {best}</p>
            <button type="button" className="primary" onClick={startRun}>▶ Start</button>
            <p className="hint">Desktop testing: arrow keys aim, hold Space to draw, release Space to fire.</p>
          </div>
        )}
        {phase === 'levelClear' && (
          <div className="overlay">
            <h2>🎉 Level {game.level} cleared!</h2>
            <p>Score so far: <b>{game.score}</b> · Best: {best}</p>
            {game.bullseyeStreak > 1 && <p>🔥 {game.bullseyeStreak} bullseyes in a row — combo is live!</p>}
            <p className="hint">Next level: farther down the range, smaller target.</p>
            <button type="button" className="primary" onClick={() => setGame((g) => startNextLevel(g))}>Next level ❯</button>
          </div>
        )}
        {phase === 'won' && (
          <div className="overlay">
            <h2>🏆 You win!</h2>
            <p>Final score <b>{game.score}</b> (needed {WIN_SCORE}) · Best: {best}</p>
            <button type="button" className="primary" onClick={startRun}>Play again</button>
          </div>
        )}
        {phase === 'lost' && (
          <div className="overlay">
            <h2>❄ The snow wins</h2>
            <p>Final score <b>{game.score}</b> — needed {WIN_SCORE} · Best: {best}</p>
            <button type="button" className="primary" onClick={startRun}>Play again</button>
          </div>
        )}
        {phase === 'paused' && (
          <div className="overlay">
            <h2>⏸ Paused</h2>
            <button type="button" className="primary" onClick={() => setGame(resume)}>Resume</button>{' '}
            <button type="button" onClick={startRun}>Restart</button>
          </div>
        )}
      </div>

      {phase === 'playing' && (
        <p className="hint center">Press &amp; drag to aim · hold to draw · release to fire. (Desktop: arrows + Space.)</p>
      )}

      <footer>
        <p>
          Snow Archery — third EchoKit demo app. Touch-only by design: no mic,
          no camera, no network; everything runs on your device. The
          voice-driven demos are <b>Scream House</b> and <b>Hush</b>.
        </p>
      </footer>
    </div>
  );
}
