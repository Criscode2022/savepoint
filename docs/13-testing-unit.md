---
title: Testing · unitarios
---

# Testing · unitarios

Las reglas de Savepoint son funciones puras que no tocan Neon ni la red, así que se prueban en Node, sin navegador. Cada test está junto al fichero que prueba.

| Fichero                              | Qué fija                                                                                     |
| ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `library-collections.spec.ts`        | Cada juego cae en una sola colección de estado. Uno de la wishlist no cuenta en la biblioteca, aunque tenga nota u horas. Una nota de 0 es una nota |
| `game-filters.utils.spec.ts`         | La búsqueda ignora mayúsculas; plataforma, año, estudio, género y etiqueta se combinan        |
| `game-sort.utils.spec.ts`            | Los juegos sin nota o sin jugar van al final en los dos sentidos; «Portal 2» va antes que «Portal 10» |
| `release-countdown.spec.ts`          | El texto de la cuenta atrás, y que un juego sale a las 00:00 de su día, ni un minuto antes    |
| `library-import.utils.spec.ts`       | Los dos formatos de exportación se vuelven a leer, y una fila mala no tira el resto           |

`src/testing/make-game.ts` crea un juego de ejemplo; cada test escribe solo los campos que le importan.

## Sin test todavía

`game-status.utils.ts`, `genre.utils.ts`, `insights.utils.ts` y `library-export.utils.ts` no tienen fichero propio. Las notas, los géneros y las etiquetas se prueban a través de [`GameService`](./14-testing-integration.md).

## Con qué

Vitest, con `vitest.config.mts` y `tsconfig.spec.json`. No pasa por `ng test`: ningún test necesita plantillas.
