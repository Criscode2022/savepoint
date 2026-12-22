import { describe, expect, it } from 'vitest';
import { makeGame } from '../../testing/make-game';
import { GamePlayStatus } from '../models/game.model';
import {
  LIBRARY_COLLECTIONS,
  LibraryCollection,
  STATUS_COLLECTIONS,
  parseCollection,
} from './library-collections';

const collectionsOf = (game: ReturnType<typeof makeGame>) =>
  (Object.keys(LIBRARY_COLLECTIONS) as LibraryCollection[]).filter((key) =>
    LIBRARY_COLLECTIONS[key].matches(game),
  );

describe('library collections', () => {
  it.each<GamePlayStatus>(['not_started', 'playing', 'paused', 'completed'])(
    'puts a %s game in the library and in its own collection only',
    (status) => {
      expect(collectionsOf(makeGame({ status }))).toEqual(['all', status]);
    },
  );

  it('keeps a wishlist game out of the library, even with a rating and playtime', () => {
    const game = makeGame({ status: 'wishlist', rating: 9, playtimeHours: 12 });
    expect(collectionsOf(game)).toEqual(['wishlist']);
  });

  it('counts a rating of 0 as rated, and no rating as unrated', () => {
    const { matches } = LIBRARY_COLLECTIONS.rated;
    expect(matches(makeGame({ rating: 0 }))).toBe(true);
    expect(matches(makeGame({ rating: null }))).toBe(false);
    expect(matches(makeGame())).toBe(false);
  });

  it('lists a game with playtime only above zero hours', () => {
    const { matches } = LIBRARY_COLLECTIONS.with_playtime;
    expect(matches(makeGame({ playtimeHours: 0.5 }))).toBe(true);
    expect(matches(makeGame({ playtimeHours: 0 }))).toBe(false);
    expect(matches(makeGame())).toBe(false);
  });

  it('gives every game exactly one status collection', () => {
    for (const status of STATUS_COLLECTIONS) {
      const game = makeGame({ status: status as GamePlayStatus });
      const found = STATUS_COLLECTIONS.filter((key) => LIBRARY_COLLECTIONS[key].matches(game));
      expect(found).toEqual([status]);
    }
  });

  it('reads the collection from the address, and falls back to the whole library', () => {
    expect(parseCollection('wishlist')).toBe('wishlist');
    expect(parseCollection('nonsense')).toBe('all');
    expect(parseCollection('')).toBe('all');
    expect(parseCollection(null)).toBe('all');
  });
});
