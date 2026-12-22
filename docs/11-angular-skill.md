---
title: Skill Angular
---

# Angular en Savepoint

App **Angular 20 + Ionic 8 + TypeScript 5.8**, sin `zone.js`. Componentes **standalone**, lazy `loadComponent` en `app.routes.ts`. Formularios con `FormsModule` / reactive (`formControlName` en login). No hay skill Angular versionada en el repo (a diferencia de Task Cloud).

## Qué se aplica

| Práctica | Dónde |
|----------|--------|
| Standalone + lazy routes | Shell, home, ficha, form, insights |
| Zoneless | `provideZonelessChangeDetection()` en `app.config.ts` |
| Signals + RxJS | `GameService` (signal + subjects) |
| Ionic tabs / drawer | Móvil vs sidebar desktop |
| HttpClient + PostgREST | `DatabaseService` |
| Guards funcionales y de clase | `loginGuard`, `AuthGuard` |

## Techo Ionic 8

| API moderna | Por qué no se fuerza | Qué hay |
|-------------|----------------------|---------|
| **Signal Forms v21+** | App en Angular 20 | Reactive / template forms |
| **View Transitions del Router** | Navegación Ionic | Transiciones Ionic |
| **SSR** | PWA + Auth cookie + Data API | SPA en Netlify |

Ionic 8 admite Angular hasta la 20. Subir a la 21 o la 22 exige pasar antes a Ionic 9.
