# Savepoint

[![CI](https://github.com/Criscode2022/savepoint/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Criscode2022/savepoint/actions/workflows/ci.yml)

A personal library for the video games you own, play and want. It keeps status, playtime, ratings and tags in one place, and finds any game from the keyboard. It is built for people with a backlog too long for a spreadsheet.

**[Live demo](https://savepoint.cristiancode.dev)** (free account needed) · **[Case study](https://cristiancode.dev/featured/savepoint)** · **[Documentation](https://cristiancode.dev/featured/savepoint/docs)**

![The Savepoint library: smart collections on the left, and three games as cover cards with their platform, playtime and status](docs/images/library.jpg)

## What it does

- **Library** as a grid, a dense list or a shelf of covers, with filters for platform, year, developer, rating, last played and playtime.
- **Smart collections** that fill themselves: backlog, playing, paused, completed and wishlist. You can also save your own filtered views.
- **Command palette** with `Ctrl K` or `⌘K`, to jump to a game, a collection or an action.
- **Wishlist** with a countdown to each release, and one click to move a game into the library when it is out.
- **Playtime**, logged from a game's page, with a history of what you finished.
- **Insights:** streaks, completion rate, and hours by platform and genre.
- **Recommendations** based on your library, from the [RAWG](https://rawg.io) catalog. No AI is involved.
- **Your data stays yours:** import from JSON, export to JSON or Excel.

## How it works

```
Browser (Angular 20 + Ionic 8)
    │
    ├─► Neon Auth          sign-up, sign-in, session
    │
    ├─► Neon Data API ──►  Postgres with row-level security
    │
    └─► RAWG (optional)    covers and recommendations
```

There is no server of its own: the app is static files, and the browser talks to Neon directly. A few things worth a look:

- **The database guards each library.** The filter in the app is only a filter. [Row-level security](neon/12_row_level_security.sql) is what keeps one player out of another's games.
- **Shared lists are add-only.** Any player can add a platform or a studio, but nobody can rename or delete one from the browser.
- **The rules are pure functions.** Status changes, ratings, countdowns, sorting and import formats live in [`src/app/shared/utils/`](src/app/shared/utils), away from the screens.

## Run it

You need Node 24 and a [Neon](https://neon.tech) project.

1. In the Neon Console, enable **Neon Auth** and the **Data API** for your branch, with the default grants for signed-in users.
2. In the SQL Editor, run the files `neon/01_create_tables.sql` to `neon/12_row_level_security.sql` in order. Don't skip the last one, because it protects each player's data. Then refresh the schema cache on the Data API page.
3. Copy the settings, fill in `NEON_AUTH_URL` and `DATABASE_URL` (the Data API address, not a connection string), and start the app:

```bash
npm ci
cp .env.example .env
npm start                 # http://localhost:4200
```

`RAWG_API_KEY` is optional. It turns on cover search and recommendations, and it ends up in the browser bundle, so use a free key.

## Checks

```bash
npm run lint
npm run typecheck         # the app and its tests
npm test                  # 52 tests, no browser and no Neon needed
npm run build             # production build, in dist/videogames-library/browser
```

The tests cover the rules a player would notice (collections, filters, the release countdown, imports) and how database rows become games. They also run every file in `neon/` on an in-memory Postgres and check that two players can't reach each other's games. [GitHub Actions](.github/workflows/ci.yml) runs all four commands on every push.

No test opens the screens. A Playwright script, [`scripts/browser-check.mjs`](scripts/browser-check.mjs), signs in and walks through the main screens. It needs the app running and a Savepoint account, so use one made for testing. The [testing notes](docs/12-testing.md) (in Spanish) say what is covered and what isn't.

## Stack

Angular 20 (zoneless, standalone components, signals) · Ionic 8 · Tailwind CSS 4 · Neon Auth, Data API and Postgres

## Documentation

The case study is in [`docs/`](docs/README.md), in Spanish. Good places to start: [the overview](docs/01-overview.md), [the architecture](docs/03-architecture.md) and [the data model](docs/07-data-model.md). The visual system is in [DESIGN.md](DESIGN.md).

Coding agents start from [AGENTS.md](AGENTS.md), then [PROJECT.md](PROJECT.md) and [APP.md](APP.md).

Savepoint was called GameVault until October 2026, and some files still use older names.

## License

The code is under the [MIT License](LICENSE). These parts have their own terms:

- **The game covers** in the screenshot at `docs/images/library.jpg` belong to their publishers and are not covered.
- **The agent skills** in `.agents/skills/` that come from other projects keep their licenses, MIT or Apache 2.0. [SKILLS.lock.md](SKILLS.lock.md) lists each one, and `.cursor/` and `.claude/` hold copies or links.
