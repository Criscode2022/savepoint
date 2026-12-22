import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ANA = '00000000-0000-0000-0000-00000000000a';
const BEN = '00000000-0000-0000-0000-00000000000b';

const files = readdirSync(__dirname).filter((name) => /^\d+_.*\.sql$/.test(name)).sort();
const read = (name: string) => readFileSync(join(__dirname, name), 'utf8');
const LAST = '12_row_level_security.sql';

/** What Neon Auth and the Data API set up before the first file runs. */
const NEON_SETUP = `
  CREATE ROLE authenticated;
  CREATE ROLE anonymous;
  CREATE SCHEMA neon_auth;
  CREATE TABLE neon_auth."user" (id uuid PRIMARY KEY, email text, name text);
  CREATE SCHEMA auth;
  CREATE FUNCTION auth.user_id() RETURNS text LANGUAGE sql STABLE
    AS $$ SELECT nullif(current_setting('test.user_id', true), '') $$;
  GRANT USAGE ON SCHEMA public, auth TO authenticated, anonymous;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
  INSERT INTO neon_auth."user" (id, name) VALUES ('${ANA}', 'Ana'), ('${BEN}', 'Ben');
`;

/** Runs one statement the way the Data API does: as the authenticated role, for one player. */
function as<T>(db: PGlite, player: string, sql: string): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.exec(`SET LOCAL ROLE authenticated; SET LOCAL test.user_id = '${player}';`);
    return (await tx.query<T>(sql)).rows;
  });
}

const unprotected = async (db: PGlite) =>
  (
    await db.query<{ relname: string }>(
      `SELECT relname FROM pg_class
       WHERE relkind = 'r' AND relnamespace = 'public'::regnamespace AND NOT relrowsecurity`,
    )
  ).rows;

describe('neon/*.sql on a new database', () => {
  let db: PGlite;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(NEON_SETUP);
    for (const file of files) {
      await db.exec(read(file));
    }
    await db.exec(`INSERT INTO games (title, user_id) VALUES ('Hades', '${ANA}'), ('Celeste', '${BEN}')`);
  }, 60_000);

  afterAll(() => db.close());

  it('turns on row-level security for every table, and can run the last file again', async () => {
    expect(files.at(-1)).toBe(LAST);
    expect(await unprotected(db)).toEqual([]);
    await db.exec(read(LAST));
    expect(await unprotected(db)).toEqual([]);
  });

  it("shows each player only their own games, and nobody else's without a session", async () => {
    expect(await as(db, ANA, 'SELECT title FROM games')).toEqual([{ title: 'Hades' }]);
    expect(await as(db, BEN, 'SELECT title FROM games')).toEqual([{ title: 'Celeste' }]);
    expect(await as(db, '', 'SELECT title FROM games')).toEqual([]);
  });

  it("changes and deletes nothing in another player's library", async () => {
    expect(await as(db, BEN, `UPDATE games SET title = 'x' WHERE title = 'Hades' RETURNING id`)).toEqual([]);
    expect(await as(db, BEN, `DELETE FROM games WHERE title = 'Hades' RETURNING id`)).toEqual([]);
    expect(await as(db, ANA, 'SELECT title FROM games')).toEqual([{ title: 'Hades' }]);
  });

  it('refuses a game or a play session written for another player', async () => {
    await expect(
      as(db, BEN, `INSERT INTO games (title, user_id) VALUES ('Planted', '${ANA}')`),
    ).rejects.toThrow(/row-level security/);
    const [{ id }] = await as<{ id: string }>(db, ANA, 'SELECT id FROM games');
    await expect(
      as(db, BEN, `INSERT INTO play_sessions (game_id, user_id) VALUES ('${id}', '${BEN}')`),
    ).rejects.toThrow(/row-level security/);
  });

  it('lets a player add a shared platform by name only, and change none', async () => {
    await as(db, ANA, `INSERT INTO platforms (name) VALUES ('Playdate')`);
    await expect(
      as(db, ANA, `INSERT INTO platforms (name, manufacturer) VALUES ('Other', 'x')`),
    ).rejects.toThrow(/permission denied/);
    expect(await as(db, BEN, `UPDATE platforms SET name = 'x' RETURNING id`)).toEqual([]);
  });
});

describe('the last file on the original database', () => {
  it('also protects the old game_status table', async () => {
    const db = new PGlite();
    await db.exec(NEON_SETUP);
    for (const file of files.filter((name) => name !== LAST)) {
      await db.exec(read(file));
    }
    await db.exec('CREATE TABLE game_status (id serial PRIMARY KEY, status text)');
    await db.exec(read(LAST));
    expect(await unprotected(db)).toEqual([]);
    await db.close();
  }, 60_000);
});
