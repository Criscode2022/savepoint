import { Game } from '../app/models/game.model';

/** A game in the backlog. Each test names only the fields it is about. */
export function makeGame(overrides: Partial<Game> = {}): Game {
  const createdAt = '2026-01-01T00:00:00Z';
  return {
    id: 'game-1',
    title: 'Hades',
    platform: { id: 'pc', name: 'PC', createdAt },
    developer: { id: 'supergiant', name: 'Supergiant Games', createdAt },
    status: 'not_started',
    completed: false,
    userId: 'player-1',
    createdAt,
    updatedAt: createdAt,
    ...overrides,
  };
}
