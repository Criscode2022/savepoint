---
title: Testing · CI
---

# Testing · CI

[`.github/workflows/ci.yml`](https://github.com/Criscode2022/savepoint/actions/workflows/ci.yml) corre en cada push y en cada pull request a `main`. En orden: `npm ci`, el lint, los tipos, los 52 tests y el build de producción. Al final, `npm run check:build` comprueba que la página generada carga sus scripts desde direcciones absolutas: Cloudflare las copia en una cabecera que ignora `<base href>`.

No usa secretos. `DATABASE_URL`, `NEON_AUTH_URL` y `RAWG_API_KEY` van vacías, así que nada llega a Neon: los ficheros SQL se prueban en PGlite.

El otro workflow, `portfolio-docs.yml`, pide al portfolio que se reconstruya cuando cambia `docs/`.

## Lo que no hace

No bloquea la publicación. La plataforma de hosting compila cada push a `main` por su cuenta y lo publica en [savepoint.cristiancode.dev](https://savepoint.cristiancode.dev). Si no compila, producción sigue con la versión anterior; si falla un test, se publica igual y el aviso está en GitHub.

## El smoke en CI

Es posible, pero necesita más: Playwright con Chromium (`npx playwright install --with-deps chromium`), arrancar la app antes del script y una cuenta de prueba guardada como secretos `BROWSER_CHECK_EMAIL` y `BROWSER_CHECK_PASSWORD`. Como trabaja contra Neon de verdad, lo sensato sería una rama de Neon solo para CI.
