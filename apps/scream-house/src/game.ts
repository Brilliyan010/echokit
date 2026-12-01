/**
 * Scream House — pure game logic (no React, no audio). Fully unit-tested.
 *
 * Rules:
 * - 3 rooms (Foyer → Library → Attic), 3 levels. Banish 3 ghosts to clear
 *   a level; clear level 3 to win.
 * - `shout` banishes one ghost in the current room (+100).
 * - `whisper` sneaks you to the next room (+25).
 * - `clap` lights a candle: candles are lives, max 3 (+10).
 * - `silence` while no ghost is near: stillness bonus (+10).
 * - A ghost left alone for GHOST_ATTACK_MS attacks: you lose a candle.
 *   Zero candles = game over.
 */
import type { SoundEventType } from 'echokit';

export type RoomId = 'foyer' | 'library' | 'attic';
export type GhostKind = 'wisp' | 'shade' | 'poltergeist';
export type Phase = 'menu' | 'playing' | 'won' | 'lost';

export const ROOMS: { id: RoomId; name: string; description: string }[] = [
  { id: 'foyer', name: 'The Foyer', description: 'Dusty portraits watch you from the walls.' },
  { id: 'library', name: 'The Library', description: 'Books whisper to each other in the dark.' },
  { id: 'attic', name: 'The Attic', description: 'Something small is scratching above the beams.' },
];

export const GHOST_KINDS: GhostKind[] = ['wisp', 'shade', 'poltergeist'];
export const GHOSTS_PER_LEVEL = 3;
export const MAX_LEVEL = 3;
export const MAX_CANDLES = 3;
export const GHOST_ATTACK_MS = 9000;

export interface Ghost {
  id: number;
  room: RoomId;
  kind: GhostKind;
  spawnedAt: number;
}

export interface GameState {
  phase: Phase;
  room: RoomId;
  level: number;
  score: number;
  candles: number;
  ghosts: Ghost[];
  banishedThisLevel: number;
  nextGhostId: number;
  log: string[];
}

export type Rng = () => number;

export function createGame(now: number): GameState {
  return {
    phase: 'playing',
    room: 'foyer',
    level: 1,
    score: 0,
    candles: 2,
    ghosts: [],
    banishedThisLevel: 0,
    nextGhostId: 1,
    log: ['You push open the creaking door…'],
  };
}

function pushLog(state: GameState, line: string): GameState {
  return { ...state, log: [...state.log.slice(-7), line] };
}

export function spawnGhost(state: GameState, now: number, rng: Rng = Math.random): GameState {
  if (state.phase !== 'playing' || state.ghosts.length >= 2) return state;
  const kind = GHOST_KINDS[Math.floor(rng() * GHOST_KINDS.length)];
  const ghost: Ghost = { id: state.nextGhostId, room: state.room, kind, spawnedAt: now };
  return pushLog({ ...state, ghosts: [...state.ghosts, ghost], nextGhostId: state.nextGhostId + 1 },
    `A ${kind} appears in ${ROOMS.find((r) => r.id === state.room)?.name}! Shout to banish it!`);
}

/** Ghosts in the room the player is currently standing in ("near"). */
export function ghostsHere(state: GameState): Ghost[] {
  return state.ghosts.filter((g) => g.room === state.room);
}

export function applySoundEvent(
  state: GameState,
  type: SoundEventType,
  now: number,
): GameState {
  if (state.phase !== 'playing') return state;
  switch (type) {
    case 'shout': {
      const here = ghostsHere(state);
      if (here.length === 0) {
        return pushLog({ ...state, score: state.score + 5 }, 'You shout into the dark. Nothing answers… (+5)');
      }
      const banished = here[0];
      const rest = state.ghosts.filter((g) => g.id !== banished.id);
      const banishedCount = state.banishedThisLevel + 1;
      let next: GameState = {
        ...state,
        ghosts: rest,
        score: state.score + 100,
        banishedThisLevel: banishedCount,
      };
      next = pushLog(next, `You banish the ${banished.kind}! (+100)`);
      if (banishedCount >= GHOSTS_PER_LEVEL) {
        if (state.level >= MAX_LEVEL) {
          return pushLog({ ...next, phase: 'won' }, 'The house falls silent. You win!');
        }
        return pushLog(
          { ...next, level: state.level + 1, banishedThisLevel: 0 },
          `Level ${state.level} cleared! You climb deeper into the house…`,
        );
      }
      return next;
    }
    case 'whisper': {
      const idx = ROOMS.findIndex((r) => r.id === state.room);
      const nextRoom = ROOMS[(idx + 1) % ROOMS.length].id;
      return pushLog(
        { ...state, room: nextRoom, score: state.score + 25 },
        `You slip silently into ${ROOMS.find((r) => r.id === nextRoom)?.name}. (+25)`,
      );
    }
    case 'clap': {
      if (state.candles >= MAX_CANDLES) {
        return pushLog({ ...state, score: state.score + 5 }, 'The candles are already lit. (+5)');
      }
      return pushLog(
        { ...state, candles: state.candles + 1, score: state.score + 10 },
        'A candle flares to life. (+10, +1 candle)',
      );
    }
    case 'silence': {
      if (ghostsHere(state).length > 0) return state;
      return pushLog({ ...state, score: state.score + 10 }, 'Perfect stillness… the house approves. (+10)');
    }
    default:
      return state;
  }
}

/** Ghost attacks + game-over check. Call on a timer while playing.
 *  Only a ghost in the player's room can attack — one left behind in
 *  another room waits there (it does not follow you). */
export function tick(state: GameState, now: number): GameState {
  if (state.phase !== 'playing') return state;
  const attacking = ghostsHere(state).find((g) => now - g.spawnedAt >= GHOST_ATTACK_MS);
  if (!attacking) return state;
  const candles = state.candles - 1;
  const rest = state.ghosts.filter((g) => g.id !== attacking.id);
  if (candles <= 0) {
    return pushLog(
      { ...state, ghosts: rest, candles: 0, phase: 'lost' },
      `The ${attacking.kind} snuffs out your last candle… Game over.`,
    );
  }
  return pushLog(
    { ...state, ghosts: rest, candles },
    `The ${attacking.kind} attacks! You lose a candle. (${candles} left)`,
  );
}
