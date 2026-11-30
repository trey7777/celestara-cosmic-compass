---
inclusion: always
---
# Technology

- TanStack Start v1, React 19, TypeScript (strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes), Tailwind CSS v4, Three.js with React Three Fiber.
- Astronomy: `astronomy-engine` plus the bright-star and deep-sky catalogue in `src/lib/stars.ts`. Positions are never hand-written.
- State: `src/lib/game.ts`, a localStorage store. `award()` grants each key once.
- Tests: `bun run test`. Build: `bun run build`.
- Routes live in `src/routes`, one file per page; never edit `src/routeTree.gen.ts`.
- Colours come from the tokens in `src/styles.css`; no hard-coded colour classes.
