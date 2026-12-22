---
title: Testing · integración
---

# Testing · integración

## El servicio de juegos

`game.service.spec.ts` (17 tests) usa el `GameService` real con una base de datos falsa que guarda las filas en memoria y apunta lo que se le pide. Comprueba:

- **Lectura:** la fila en `snake_case` se convierte en un juego con su plataforma, estudio y director; la nota, que Postgres manda como texto, llega como número; lo que falta sale como «Unknown» o lista vacía.
- **Escritura:** lo que se rellena en el formulario se guarda limpio y a nombre del jugador, y un juego de la wishlist nunca lleva nota.
- **Reglas:** no se puede empezar un juego antes de su lanzamiento, ni devolver uno de la biblioteca a la wishlist; empezar a jugar abre una sola sesión y pausar la cierra; volver a empezar borra fechas, horas y sesiones.

## La base de datos

`neon/migrations.spec.ts` (6 tests) ejecuta todos los ficheros numerados de `neon/` en [PGlite](https://pglite.dev), un Postgres que corre en memoria, partiendo de una base de datos vacía. Después actúa como dos jugadores con el rol `authenticated`, igual que la Data API, y comprueba que ninguno lee, cambia ni borra los juegos del otro, ni escribe a su nombre.

Lo que Neon crea por su cuenta (la tabla de usuarios, `auth.user_id()` y los permisos iniciales) está imitado en el test.

## Build y lint

```bash
npm run build
npm run lint
```

`prebuild` ejecuta `scripts/set-env.js`, que escribe `environment.ts` con las URLs de Neon Auth y Data API y la clave de RAWG, y después `ng build` compila la app con las plantillas en modo estricto. `ng lint` usa las reglas recomendadas y estilísticas de `angular-eslint` y `typescript-eslint`, y pasa sin errores.

## Lo que queda fuera

Que la app lea y escriba bien en el Neon de verdad solo se ve con el [smoke en el navegador](./15-testing-e2e.md). Tampoco hay tests de los guards: sin sesión, `/home` debería llevar a `/login`.
