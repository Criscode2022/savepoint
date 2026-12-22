import { describe, expect, it } from 'vitest';
import { makeGame } from '../../../testing/make-game';
import { matchesFilters } from './game-filters.utils';

const game = makeGame({
  title: 'Hollow Knight',
  releaseYear: 2017,
  genre: ['Metroidvania', 'Action'],
  tags: ['Cozy', 'replay'],
});

describe('matchesFilters', () => {
  it('passes every game when nothing is filtered', () => {
    expect(matchesFilters(game, undefined)).toBe(true);
    expect(matchesFilters(game, {})).toBe(true);
    expect(matchesFilters(game, { search: '  ', platforms: [], genres: [] })).toBe(true);
  });

  it('searches any part of the title, in any case', () => {
    expect(matchesFilters(game, { search: ' KNIGHT ' })).toBe(true);
    expect(matchesFilters(game, { search: 'silksong' })).toBe(false);
  });

  it('filters by platform, developer and year', () => {
    expect(matchesFilters(game, { platforms: ['PC', 'Xbox One'] })).toBe(true);
    expect(matchesFilters(game, { platforms: ['Xbox One'] })).toBe(false);
    expect(matchesFilters(game, { developers: ['Supergiant Games'] })).toBe(true);
    expect(matchesFilters(game, { developers: ['Team Cherry'] })).toBe(false);
    expect(matchesFilters(game, { years: [2017] })).toBe(true);
    expect(matchesFilters(game, { years: [2020] })).toBe(false);
  });

  it('leaves out a game with no year when a year is chosen', () => {
    expect(matchesFilters(makeGame(), { years: [2017] })).toBe(false);
  });

  it('needs one of the chosen genres or tags, and tags ignore case', () => {
    expect(matchesFilters(game, { genres: ['RPG', 'Action'] })).toBe(true);
    expect(matchesFilters(game, { genres: ['RPG'] })).toBe(false);
    expect(matchesFilters(game, { tags: ['cozy'] })).toBe(true);
    expect(matchesFilters(game, { tags: ['co-op'] })).toBe(false);
    expect(matchesFilters(makeGame(), { genres: ['RPG'] })).toBe(false);
  });

  it('needs every kind of filter to pass at once', () => {
    expect(matchesFilters(game, { search: 'hollow', years: [2017], tags: ['replay'] })).toBe(true);
    expect(matchesFilters(game, { search: 'hollow', years: [2018], tags: ['replay'] })).toBe(false);
  });
});
