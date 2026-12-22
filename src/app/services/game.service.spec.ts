import { Injector } from '@angular/core';
import { firstValueFrom, of } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { CompanyService } from './company.service';
import { DatabaseService, QueryOptions } from './database.service';
import { DirectorService } from './director.service';
import { GameService } from './game.service';
import { PlatformService } from './platform.service';

type Row = Record<string, unknown>;

/** The Data API's answers, from rows held in memory. It records what the service sends. */
class FakeDatabase {
  readonly tables: Record<string, Row[]> = {
    games: [],
    platforms: [{ id: 'p1', name: 'PlayStation 5', manufacturer: 'Sony', created_at: '2026-01-01' }],
    companies: [{ id: 'c1', name: 'Supergiant Games', country: 'US', created_at: '2026-01-01' }],
    directors: [{ id: 'd1', name: 'Greg Kasavin', created_at: '2026-01-01' }],
    play_sessions: [],
  };
  readonly queries: { table: string; options?: QueryOptions }[] = [];
  readonly inserts: { table: string; data: Row }[] = [];
  readonly updates: { table: string; id: string; data: Row }[] = [];

  select(table: string, options?: QueryOptions) {
    this.queries.push({ table, options });
    return of(this.tables[table]);
  }

  selectOne(table: string, id: string) {
    return of(this.tables[table].find((row) => row['id'] === id));
  }

  insert(table: string, data: Row) {
    this.inserts.push({ table, data });
    const row = { id: `${table}-new`, created_at: '2026-06-01', updated_at: '2026-06-01', ...data };
    this.tables[table].push(row);
    return of(row);
  }

  updateById(table: string, id: string, data: Row) {
    this.updates.push({ table, id, data });
    const row = this.tables[table].find((candidate) => candidate['id'] === id);
    return of(row && Object.assign(row, data));
  }

  delete(table: string) {
    const count = this.tables[table].length;
    this.tables[table] = [];
    return of(count);
  }

  deleteById(table: string, id: string) {
    this.tables[table] = this.tables[table].filter((row) => row['id'] !== id);
    return of(true);
  }
}

const row = (overrides: Row = {}): Row => ({
  id: 'g1',
  title: 'Hades',
  platform_id: 'p1',
  developer_id: 'c1',
  director_id: 'd1',
  release_year: 2020,
  release_date: '2020-09-17',
  genre: ['Roguelike'],
  tags: ['replay'],
  rating: '9.5',
  playtime_hours: 40,
  completed: false,
  status: 'playing',
  user_id: 'player-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-02T00:00:00Z',
  ...overrides,
});

describe('GameService', () => {
  let db: FakeDatabase;
  let user: { id: string } | null;
  let service: GameService;

  const load = async (...rows: Row[]) => {
    db.tables['games'] = rows;
    return firstValueFrom(service.loadGames());
  };

  beforeEach(() => {
    db = new FakeDatabase();
    user = { id: 'player-1' };
    service = Injector.create({
      providers: [
        { provide: GameService },
        { provide: AuthService, useValue: { user: () => user } },
        { provide: DatabaseService, useValue: db },
        { provide: PlatformService, useValue: { resolvePlatformId: () => of('p1') } },
        { provide: CompanyService, useValue: { findOrCreateByName: () => of('c1') } },
        { provide: DirectorService, useValue: { findOrCreateByName: () => of(null) } },
      ],
    }).get(GameService);
  });

  describe('reading the library', () => {
    it('turns a database row into a game, with its platform, developer and director', async () => {
      const [game] = await load(row());

      expect(game).toMatchObject({
        id: 'g1',
        title: 'Hades',
        platform: { id: 'p1', name: 'PlayStation 5', manufacturer: 'Sony', color: '#0070d1' },
        developer: { id: 'c1', name: 'Supergiant Games', country: 'US' },
        director: 'Greg Kasavin',
        releaseYear: 2020,
        releaseDate: '2020-09-17',
        genre: ['Roguelike'],
        tags: ['replay'],
        playtimeHours: 40,
        status: 'playing',
        completed: false,
        userId: 'player-1',
      });
      expect(service.games()).toEqual([game]);
    });

    it('reads the rating as a number, because Postgres sends decimals as text', async () => {
      const [rated, zero, unrated] = await load(
        row(),
        row({ id: 'g2', rating: '0.0' }),
        row({ id: 'g3', rating: null }),
      );
      expect(rated.rating).toBe(9.5);
      expect(zero.rating).toBe(0);
      expect(unrated.rating).toBeUndefined();
    });

    it('shows Unknown for a missing platform or developer, and empty lists for no genre or tags', async () => {
      const [game] = await load(
        row({ platform_id: null, developer_id: 'gone', director_id: null, genre: null, tags: null }),
      );
      expect(game.platform.name).toBe('Unknown');
      expect(game.developer.name).toBe('Unknown');
      expect(game.director).toBeUndefined();
      expect(game.genre).toEqual([]);
      expect(game.tags).toEqual([]);
    });

    it('takes the status from the old completed flag when a row has no status', async () => {
      const [done, waiting] = await load(
        row({ status: null, completed: true }),
        row({ id: 'g2', status: null }),
      );
      expect(done).toMatchObject({ status: 'completed', completed: true });
      expect(waiting).toMatchObject({ status: 'not_started', completed: false });
    });

    it("asks only for the signed-in player's games", async () => {
      await load(row());
      expect(db.queries[0]).toEqual({
        table: 'games',
        options: { select: '*', filters: { user_id: 'player-1' } },
      });
    });

    it('asks for nothing when nobody is signed in', async () => {
      user = null;
      await expect(load(row())).rejects.toThrow('User not authenticated');
      expect(db.queries).toEqual([]);
    });
  });

  describe('adding a game', () => {
    it('writes the form as a row that belongs to the player, and adds it to the library', async () => {
      const game = await firstValueFrom(
        service.addGame({
          title: '  Celeste ',
          developerName: 'Maddy Makes Games',
          genre: ['Platformer', ' '],
          tags: ['#Cozy', 'cozy'],
          rating: 9.3,
          status: 'completed',
        }),
      );

      expect(db.inserts).toHaveLength(1);
      expect(db.inserts[0].data).toMatchObject({
        title: 'Celeste',
        platform_id: 'p1',
        developer_id: 'c1',
        director_id: null,
        genre: ['Platformer'],
        tags: ['Cozy'],
        rating: 9.5,
        status: 'completed',
        completed: true,
        user_id: 'player-1',
      });
      expect(db.inserts[0].data['completed_at']).toEqual(expect.any(String));
      expect(service.games()).toEqual([game]);
    });

    it('stores no rating for a wishlist game', async () => {
      await firstValueFrom(
        service.addGame({ title: 'Silksong', developerName: 'Team Cherry', rating: 8, status: 'wishlist' }),
      );
      expect(db.inserts[0].data).toMatchObject({ status: 'wishlist', rating: null });
    });
  });

  describe('changing a game', () => {
    it('refuses to rate a wishlist game, or to start it before its release', async () => {
      await load(row({ status: 'wishlist', rating: null, release_date: '2999-01-01' }));

      await expect(firstValueFrom(service.setRating('g1', 8))).rejects.toThrow('cannot be rated');
      await expect(firstValueFrom(service.cycleStatus('g1'))).rejects.toThrow('not released yet');
      await expect(firstValueFrom(service.setStatus('g1', 'playing'))).rejects.toThrow('not released yet');
      expect(db.updates).toEqual([]);
    });

    it('moves a released wishlist game to the backlog and notes when', async () => {
      await load(row({ status: 'wishlist', rating: null }));
      await firstValueFrom(service.cycleStatus('g1'));

      expect(db.updates[0].data).toMatchObject({ status: 'not_started', completed: false });
      expect(db.updates[0].data['library_added_at']).toEqual(expect.any(String));
      expect(service.games()[0].status).toBe('not_started');
    });

    it('moves a wishlist game to the backlog when only a past release year is known', async () => {
      await load(row({ status: 'wishlist', rating: null, release_date: null, release_year: 2020 }));
      const game = await firstValueFrom(service.cycleStatus('g1'));
      expect(game.status).toBe('not_started');
    });

    it('opens one play session when a game starts, and closes it when it pauses', async () => {
      await load(row({ status: 'not_started' }));
      await firstValueFrom(service.cycleStatus('g1'));
      expect(db.inserts.map(({ table }) => table)).toEqual(['play_sessions']);

      await firstValueFrom(service.cycleStatus('g1'));
      const closed = db.updates.filter(({ table }) => table === 'play_sessions');
      expect(closed).toHaveLength(1);
      expect(closed[0].data['ended_at']).toEqual(expect.any(String));
      expect(db.inserts).toHaveLength(1);
    });

    it('opens one play session for a game opened by its address, before the library loads', async () => {
      db.tables['games'] = [row({ status: 'not_started' })];
      const game = await firstValueFrom(service.getGameById('g1'));
      await firstValueFrom(service.setStatus('g1', 'playing', game));
      expect(db.inserts.map(({ table }) => table)).toEqual(['play_sessions']);
    });

    it('never sends a library game back to the wishlist', async () => {
      await load(row());
      await expect(firstValueFrom(service.setStatus('g1', 'wishlist'))).rejects.toThrow(
        'cannot be moved to wishlist',
      );
    });

    it('clears dates, playtime and sessions when a game starts over', async () => {
      await load(row({ started_at: '2026-01-01', last_played_at: '2026-01-02' }));
      db.tables['play_sessions'] = [{ id: 's1', game_id: 'g1' }];
      await firstValueFrom(service.setStatus('g1', 'not_started'));

      expect(db.updates[0].data).toMatchObject({
        started_at: null,
        last_played_at: null,
        completed_at: null,
        playtime_hours: 0,
      });
      expect(db.tables['play_sessions']).toEqual([]);
    });

    it('adds logged hours to the playtime and resumes a paused game', async () => {
      await load(row({ status: 'paused', playtime_hours: 1.2 }));
      const game = await firstValueFrom(service.logPlaytime('g1', 0.5));
      expect(game).toMatchObject({ playtimeHours: 1.7, status: 'playing' });
    });

    it('takes a deleted game out of the library', async () => {
      await load(row(), row({ id: 'g2' }));
      await firstValueFrom(service.deleteGame('g1'));
      expect(service.games().map((game) => game.id)).toEqual(['g2']);
    });
  });
});
