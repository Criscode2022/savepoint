import { describe, expect, it } from 'vitest';
import { makeGame } from '../../../testing/make-game';
import { Game } from '../../models/game.model';
import { sortGames } from './game-sort.utils';

const titles = (games: Game[]) => games.map((game) => game.title);

describe('sortGames', () => {
  it('sorts titles from A to Z, ignoring case and reading numbers as numbers', () => {
    const games = ['Portal 10', 'celeste', 'Portal 2', 'Braid'].map((title) => makeGame({ title }));
    expect(titles(sortGames(games, 'title'))).toEqual(['Braid', 'celeste', 'Portal 2', 'Portal 10']);
  });

  it('puts the highest rating first, and unrated games last in both directions', () => {
    const games = [
      makeGame({ title: 'unrated' }),
      makeGame({ title: 'six', rating: 6 }),
      makeGame({ title: 'zero', rating: 0 }),
      makeGame({ title: 'nine', rating: 9 }),
    ];
    expect(titles(sortGames(games, 'rating'))).toEqual(['nine', 'six', 'zero', 'unrated']);
    expect(titles(sortGames(games, 'rating', 'asc'))).toEqual(['zero', 'six', 'nine', 'unrated']);
  });

  it('puts games never played last when sorting by last played', () => {
    const games = [
      makeGame({ title: 'never' }),
      makeGame({ title: 'old', lastPlayedAt: '2025-01-01T00:00:00Z' }),
      makeGame({ title: 'recent', lastPlayedAt: '2026-01-01T00:00:00Z' }),
    ];
    expect(titles(sortGames(games, 'lastPlayedAt'))).toEqual(['recent', 'old', 'never']);
  });

  it('shows the newest first by default and leaves the original list alone', () => {
    const games = [
      makeGame({ title: 'first', createdAt: '2026-01-01T00:00:00Z' }),
      makeGame({ title: 'second', createdAt: '2026-02-01T00:00:00Z' }),
    ];
    expect(titles(sortGames(games))).toEqual(['second', 'first']);
    expect(titles(games)).toEqual(['first', 'second']);
  });
});
