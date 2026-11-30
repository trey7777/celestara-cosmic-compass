---
inclusion: always
---
# Structure

- `src/lib/sky.ts`, `stars.ts`, `sky-brief.ts`: sky calculations and factual one-line descriptions.
- `src/lib/game.ts`: progress, one-time rewards, companion seed.
- `src/lib/sphere-progress.ts`: pure gate and completion rules for the seven spheres.
- `src/lib/intelligence.ts`, `mythology.ts`: reference answers and sourced notes.
- `src/lib/pet.ts`: companion traits and stats derived from a seed and progress.
- `src/components/LiveSky.tsx`: camera, sensors, vector engine, target lock.
- `src/components/SphereScene.tsx`, `Scenes.tsx`: client-only 3D scenes, lazy-loaded.
- `src/test`: rule tests. Add or update a test whenever a rule that grants, gates or computes something changes.
