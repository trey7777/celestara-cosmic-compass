# Design: Companion

- `game.ensurePet()` writes `petSeed` once; `game.renamePet()` writes `petName`.
- `derivePet(seed, progress)` in `src/lib/pet.ts` is pure: FNV-1a hashes of the seed pick species, name, sigil points and home star; growth is counted from de-duplicated reward keys.
- `usePet` combines the two for components; `PetCard` and `CompanionArt` render it on Character and Intelligence.
