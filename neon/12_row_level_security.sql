-- Row-level security: each player reads and changes only their own library.
-- The browser reaches these tables through the Neon Data API as the
-- authenticated role, and the user_id filter in GameService is only a filter.
-- These policies are what keeps one player out of another's games.
-- Apply it once with the Neon migration tools or by hand: migrate.js stops at
-- 01_create_tables.sql, because it splits that file's function body. This file
-- is safe to run again.
-- A new table needs ENABLE ROW LEVEL SECURITY and its policies in the same file.

-- Games and play sessions belong to one player.
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS games_own_rows ON games;
CREATE POLICY games_own_rows ON games
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.user_id()::uuid))
  WITH CHECK (user_id = (SELECT auth.user_id()::uuid));

-- A session must also point at one of the player's own games.
ALTER TABLE play_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS play_sessions_own_rows ON play_sessions;
CREATE POLICY play_sessions_own_rows ON play_sessions
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.user_id()::uuid))
  WITH CHECK (
    user_id = (SELECT auth.user_id()::uuid)
    AND EXISTS (
      SELECT 1 FROM games g
      WHERE g.id = game_id AND g.user_id = (SELECT auth.user_id()::uuid)
    )
  );

-- No file in neon/ grants play_sessions to PUBLIC, but production has that grant.
-- The authenticated role keeps its own grant from 03_add_game_status.sql.
REVOKE ALL ON play_sessions FROM PUBLIC;

-- Platforms, developers and directors are shared lists. Every player reads them
-- and can add a name from the game form, and nobody renames or deletes one from
-- the browser, because that would change other players' games. A player adds
-- only the name, so one account can't fill the rows that every save downloads.
REVOKE INSERT ON platforms, companies, directors FROM authenticated;
GRANT INSERT (name) ON platforms, companies, directors TO authenticated;

ALTER TABLE platforms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS platforms_read ON platforms;
CREATE POLICY platforms_read ON platforms FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS platforms_add ON platforms;
CREATE POLICY platforms_add ON platforms FOR INSERT TO authenticated
  WITH CHECK (length(btrim(name)) > 0);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS companies_read ON companies;
CREATE POLICY companies_read ON companies FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS companies_add ON companies;
CREATE POLICY companies_add ON companies FOR INSERT TO authenticated
  WITH CHECK (length(btrim(name)) > 0);

ALTER TABLE directors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS directors_read ON directors;
CREATE POLICY directors_read ON directors FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS directors_add ON directors;
CREATE POLICY directors_add ON directors FOR INSERT TO authenticated
  WITH CHECK (length(btrim(name)) > 0);

-- game_status is the old table from schema.sql, so only the original database has it.
-- The app doesn't use it, and it has no policies, so the Data API can't reach it.
ALTER TABLE IF EXISTS game_status ENABLE ROW LEVEL SECURITY;
