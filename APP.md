# This app

Rules and context for this app only. Agents read this file after [PROJECT.md](PROJECT.md), and where the two differ, this file wins, except that it can't loosen the rules on secrets and Neon. PROJECT.md comes from the template, and `npm run update-from-template` brings in its newer versions. That update never changes this file, so keep everything specific to this app here.

## What the app is

Savepoint (formerly GameVault) is a personal video-game library manager. People sign in with Neon Auth and keep the games they own, play and want in one place: smart collections, tags, a wishlist with release countdowns, play history, insights, and recommendations from RAWG (no AI). The data lives in Neon Postgres.

## Decisions

- The app type is `ionic-pwa`: an Ionic 8 web app with a manifest in `src/assets/manifest.webmanifest`. It does not register a service worker yet. Don't add one, or Capacitor, unless the user asks, and skip the service-worker check of the `ionic-pwa` skill until then.
- The app is on Angular 20, not 22 (2026-12-22). [Ionic 8 supports Angular up to 20](https://ionicframework.com/docs/reference/support); 21 and 22 need Ionic 9 first. AGENTS.md and PROJECT.md describe later versions too: use only the APIs the installed version has (no Signal Forms), and don't upgrade Angular or Ionic to another major unless the user asks.
- TypeScript stays on 5.8. Ionic 8's types don't compile with 5.9, because both declare `autocorrect` on inputs.
- Screens use Ionic components and Tailwind 4. Spartan UI and `ai-elements` are not installed, so PROJECT.md's rules for them don't apply here. Theme tokens are in `src/theme/variables.scss` (the Ionic palette in `src/global.scss`), and shared UI primitives in `src/app/shared/styles/app-controls.scss`.
- The brand name lives in `src/app/shared/brand.ts`; collection definitions in `src/app/shared/library-collections.ts`.
- Read `PRODUCT.md` and `DESIGN.md` before any UI work; `.impeccable/design.json` adds shadows, motion and component snippets for the live panel. The register is product (tool UI, Steam and GOG density); the identity is deep navy and Savepoint blue, with a light save-point voice and AAA text contrast.
- Impeccable commands: `/impeccable critique`, `/impeccable audit`, `/impeccable polish`, `/impeccable live` (needs `npm start`). Its Claude Code subagents are in `.claude/agents/` and belong to this app.

## Rules

- `npm start` and `npm run build` first run `scripts/set-env.js`, which writes the gitignored files in `src/environments/` from `.env`. Change `.env`, never the generated files, and commit neither.
- `npm run db:migrate` and `npm run db:refresh-api-schema` act on the database in `DATABASE_URL`. Point it at a Neon test branch, not production, unless the user asks.
- Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. GitHub Actions runs them on every push (`.github/workflows/ci.yml`), with no secrets.
- Tests run on Vitest (`npm test`), not `ng test`. A `*.spec.ts` sits beside the file it covers. `neon/migrations.spec.ts` runs every numbered file in `neon/` on PGlite, so a new file is tested on an empty database; never point a test at Neon.
- `docs/` is the case study that cristiancode.dev publishes: a push to `main` that changes it rebuilds the portfolio. Keep secrets, connection strings and private notes out of it.
