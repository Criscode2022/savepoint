---
title: Testing · visión
---

# Testing · visión

Savepoint tiene **48 tests** en 7 ficheros, todos con Vitest y sin navegador. Protegen lo que el usuario nota si se rompe: en qué colección cae cada juego, los filtros, la cuenta atrás de la wishlist, cómo se lee una fila de la base de datos y que nadie llegue a la biblioteca de otro. Aparte hay un **smoke con Playwright** (`scripts/browser-check.mjs`) que inicia sesión con una cuenta, recorre las pantallas principales y guarda capturas.

Estado a 22 de diciembre de 2026:

| Capa                                                  | Herramienta                            | Qué comprueba                                                     | Estado                                  |
| ----------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------- | --------------------------------------- |
| [Unitarios](./13-testing-unit.md)                     | Vitest                                 | Colecciones, filtros, orden, cuenta atrás e importación           | 28 tests                                |
| [Integración](./14-testing-integration.md)            | Vitest y PGlite                        | `GameService` con una base de datos falsa, y los ficheros SQL en un Postgres en memoria | 20 tests          |
| [Smoke en el navegador](./15-testing-e2e.md)          | Playwright (Chromium), script propio   | Login, biblioteca, añadir, wishlist, historial, perfil, ficha, móvil | Se lanza a mano contra la app en local |
| [CI](./16-testing-ci.md)                              | GitHub Actions                         | Lint, tipos, tests y build                                        | En cada push                            |

## Comandos

```bash
npm run lint      # ng lint con angular-eslint
npm run typecheck # tsc sobre la app y los tests
npm test          # los 48 tests, en unos segundos
npm run build     # ng build (antes, set-env genera environment.ts desde .env)
BROWSER_CHECK_EMAIL=… BROWSER_CHECK_PASSWORD=… node scripts/browser-check.mjs
```

Los tests no hablan con Neon. El smoke sí: necesita la app arrancada (`npm start`, en `:4200`) y una cuenta de Savepoint. Sus credenciales van en variables de entorno, nunca en el repo.

## Lo que queda fuera

Ningún test monta las pantallas: los componentes, los guards y el inicio de sesión solo se comprueban con el smoke.
