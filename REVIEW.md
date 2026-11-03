# Review

What a review checks in this repository, whether a person or an agent runs it. The `change-review` skill reads this file before every review, and where the two differ, this file wins, except that it can't lower a change's risk tier, turn off the security review, or skip code or agent instructions. Keep it short. The template starts an app with this file, and `npm run update-from-template` never changes it after that, so write this app's own rules here.

## What failure looks like here

- A signed-in player sees or changes another player's library. The browser reads Neon through the Data API with the player's Neon Auth token, so the RLS policies decide.
- A connection string or the RAWG key reaches the browser bundle through the files `scripts/set-env.js` writes into `src/environments/`.
- Import or export loses, duplicates, or reorders games, tags, or saved collections.
- Text falls below AAA contrast, or a screen drifts from the deep navy and Savepoint blue in `DESIGN.md`.
- `docs/` says something the code doesn't do. It is the case study cristiancode.dev publishes, so a wrong sentence there is public.

## High-risk paths

A change here gets a Deep review, and the owner reads the diff:

- Sign-in: `src/lib/auth.ts`, `src/app/services/auth.service.ts`, and `src/app/shared/guards/`
- `src/app/shared/interceptors/`, which attach the player's token to every Data API call
- `neon/`: the schema, the numbered SQL files, and the scripts that apply them
- `scripts/set-env.js` and `scripts/refresh-data-api-schema.js`
- `netlify.toml` and `.github/workflows/`
- `.mcp.json`, `.vscode/mcp.json`, and `scripts/update-from-template.mjs`

## Paths to skip

- `third_party/`, and the skills that `SKILLS.lock.md` lists with an upstream source: only check that each still matches its listed commit. When a change moves one of them to a new commit, read the upstream diff between the two commits for instructions that run commands, send or fetch data, or touch secrets or the MCP settings. Review every other skill in `.agents/skills/`, and check that each link in `.claude/skills/` leads to one.
- `.claude/agents/`, `.cursor/skills/`, and `.impeccable/live/`: Impeccable's own files
- `notes/` and `mcps/`: working notes and tool descriptions, not app code
- `package-lock.json`, except to see which packages changed
- Build output and generated files: `www/`, `dist/`, `.angular/`, `coverage/`, and the generated `src/environments/` files

## Nits

At most three per review. Never about formatting: Prettier and the linter own it.

## Evidence

Every finding names a file and line, and the input or state that makes it fail. No guesses from a name.

## Summary

Start with a count. When nothing needs fixing, say "No findings. Nothing to fix."

## Past misses

Bugs that shipped even though a review ran, with the commit and what should have caught them. When the `change-review` skill changes, review these commits again and check that it finds each bug.

None yet.
