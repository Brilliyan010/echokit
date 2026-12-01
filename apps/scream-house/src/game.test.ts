import { describe, expect, it } from 'vitest';
import {
  GHOSTS_PER_LEVEL,
  applySoundEvent,
  createGame,
  ghostsHere,
  spawnGhost,
  tick,
} from './game';

const rng = () => 0.1; // always 'wisp'

describe('Scream House game logic', () => {
  it('shout with no ghost scores +5 and changes nothing else', () => {
    const g = applySoundEvent(createGame(0), 'shout', 100);
    expect(g.score).toBe(5);
    expect(g.phase).toBe('playing');
  });

  it('shout banishes a ghost for +100', () => {
    let g = createGame(0);
    g = spawnGhost(g, 0, rng);
    expect(g.ghosts).toHaveLength(1);
    g = applySoundEvent(g, 'shout', 100);
    expect(g.ghosts).toHaveLength(0);
    expect(g.score).toBe(100);
  });

  it('clap lights a candle up to the max of 3', () => {
    let g = createGame(0);
    g = applySoundEvent(g, 'clap', 1);
    expect(g.candles).toBe(3);
    g = applySoundEvent(g, 'clap', 2);
    expect(g.candles).toBe(3);
  });

  it('whisper moves to the next room for +25', () => {
    const g = applySoundEvent(createGame(0), 'whisper', 1);
    expect(g.room).toBe('library');
    expect(g.score).toBe(25);
  });

  it('silence with no ghost nearby gives a stillness bonus', () => {
    const g = applySoundEvent(createGame(0), 'silence', 1);
    expect(g.score).toBe(10);
  });

  it('banishing 3 ghosts clears the level', () => {
    let g = createGame(0);
    for (let i = 0; i < GHOSTS_PER_LEVEL; i++) {
      g = spawnGhost(g, i * 1000, rng);
      g = applySoundEvent(g, 'shout', i * 1000 + 10);
    }
    expect(g.level).toBe(2);
    expect(g.banishedThisLevel).toBe(0);
  });

  it('clearing level 3 wins the game', () => {
    let g = createGame(0);
    for (let level = 1; level <= 3; level++) {
      for (let i = 0; i < GHOSTS_PER_LEVEL; i++) {
        g = spawnGhost(g, 0, rng);
        g = applySoundEvent(g, 'shout', 10);
      }
    }
    expect(g.phase).toBe('won');
  });

  it('a ghost left alone for 9 s attacks and costs a candle', () => {
    let g = createGame(0);
    g = spawnGhost(g, 0, rng);
    g = tick(g, 9000);
    expect(g.candles).toBe(1);
    expect(g.ghosts).toHaveLength(0);
  });

  it('a ghost left behind in another room does not attack', () => {
    let g = createGame(0);
    g = spawnGhost(g, 0, rng); // in the foyer
    g = applySoundEvent(g, 'whisper', 100); // sneak to the library
    g = tick(g, 60000); // long after the 9 s timer
    expect(g.candles).toBe(2);
    expect(g.ghosts).toHaveLength(1); // it is still waiting in the foyer
    expect(g.room).toBe('library');
    expect(ghostsHere(g)).toHaveLength(0);
  });

  it('a shout in another room banishes nothing (no ghost near)', () => {
    let g = createGame(0);
    g = spawnGhost(g, 0, rng);
    g = applySoundEvent(g, 'whisper', 100); // now in the library
    g = applySoundEvent(g, 'shout', 200);
    expect(g.ghosts).toHaveLength(1); // foyer ghost untouched
    expect(g.score).toBe(25 + 5); // whisper + empty shout, no banish
  });

  it('silence in a quiet room still earns the bonus with a ghost elsewhere', () => {
    let g = createGame(0);
    g = spawnGhost(g, 0, rng);
    g = applySoundEvent(g, 'whisper', 100); // library, foyer ghost left behind
    g = applySoundEvent(g, 'silence', 200);
    expect(g.score).toBe(25 + 10);
  });

  it('whispering back to a haunted room brings the ghost back into play', () => {
    let g = createGame(0);
    g = spawnGhost(g, 0, rng);
    g = applySoundEvent(g, 'whisper', 100); // library
    g = applySoundEvent(g, 'whisper', 200); // attic
    g = applySoundEvent(g, 'whisper', 300); // back to the foyer
    expect(ghostsHere(g)).toHaveLength(1);
    g = applySoundEvent(g, 'shout', 400);
    expect(ghostsHere(g)).toHaveLength(0);
    expect(g.score).toBe(25 * 3 + 100);
  });

  it('losing the last candle ends the game', () => {
    let g = createGame(0);
    g = { ...g, candles: 1 };
    g = spawnGhost(g, 0, rng);
    g = tick(g, 9000);
    expect(g.phase).toBe('lost');
  });

  it('events after game over change nothing', () => {
    let g = createGame(0);
    g = { ...g, phase: 'lost', score: 42 };
    expect(applySoundEvent(g, 'shout', 1).score).toBe(42);
  });
});
