# CELESTARA

Real-time calculated sky navigation, explorer identity, seven fictional planetary realms, a cosmic journal, reference intelligence and a unique companion.

**Application:** https://celestara-cosmic-compass.lovable.app
**Source:** https://github.com/trey7777/celestara-cosmic-compass

No app login or judge credentials are needed in the current local mode. New changes appear at the public URL only after publishing in Lovable. See [judging instructions and access checklist](docs/JUDGING.md).

## Run from source

Requirements: Bun 1.3+ (recommended), or Node.js 22+ and npm; a modern browser with WebGL. Clone this public repository, open its root, and run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local address printed by Vite. With npm instead, run `npm install` then `npm run dev`. No API keys, account or database is required for the local experience.

```sh
bun run test -- --maxWorkers=2
bun run build
```

Production uses TanStack Start and its Cloudflare Worker target (not a static HTML export). The easiest hosted deployment is Lovable Publish; for independent hosting use a compatible TanStack Start/Cloudflare deployment. Camera and orientation APIs require HTTPS, or a browser-recognised local secure context. Denying these permissions does not block manual sky navigation.

## Judge walkthrough

1. Open Live Sky. Allow GPS, or enter your own latitude/longitude and press **Set**. Drag to change direction; optional camera and device orientation are separate controls. The map is a calculated catalogue overlay, not proof that the camera observed an object.
2. Open Character, create an explorer and select preferences. Birth data is optional. Progress and your companion are saved in this browser's local storage.
3. Open Intelligence. Ask about the current object, Draco, Saturn, your next sphere, or your pet. Astronomy, historical mythology and CELESTARA fiction are distinctly labelled. Use GPS or manual coordinates for live positions.
4. Open Spheres. The Moon is initially accessible; later realms require the earlier trials and XP. Complete the Moon trial, read its Archive fragment, and inspect Journal and companion stats. Returning to Live Sky retains the exploration experience.

## Honest feature status

- Astronomy uses `astronomy-engine`, the included bright-star/deep-sky catalogue and IAU constellation classification. Not every star or deep-sky object is catalogued; weather, terrain and light pollution are not measured.
- Intelligence currently runs in **reference mode**: deterministic, sourced topic answers and actual calculations, not open-ended AI generation. Lovable Cloud activation was refused for insufficient workspace credits.
- Companion species, names, personal sigils and stats are fiction. A random seed fixes the companion identity; unique exploration rewards drive growth without repeated reward farming. This does not change astronomical measurements.
- Accounts, cross-device saving, real multiplayer/guilds, shared leaderboards and AI conversation are not connected. Rankings/guild selections are local, not a live multiplayer service.
- Local storage is device/browser-specific and can be cleared. Real phone camera, compass accuracy and WebGL performance must be assessed on an actual device.

## Source and assets

- `src/lib/sky.ts` and `stars.ts`: astronomy calculations and included catalogue.
- `src/lib/game.ts`: local progress, one-time rewards and saved companion seed.
- `src/lib/sphere-progress.ts`: pure access/completion gates and rewards.
- `src/lib/intelligence.ts`, `mythology.ts`, `sky-brief.ts`: reference answers, source notes and sky data.
- `src/lib/pet.ts`, `src/components/CompanionArt.tsx`: deterministic companion traits and original vector illustrations.
- `src/components/Scenes.tsx`, `SphereScene.tsx`: procedural 3D visuals; no downloaded character or planet model is required.
- `public/favicon.svg`: original compass logo. The share-image pointer in `src/assets` references the published CELESTARA hosted image; it is optional for gameplay. External web fonts are loaded from the document head with system fallbacks. No runtime asset is needed for core functionality beyond the committed code and installed dependencies.

## License and provenance

CELESTARA's original code and original vector/procedural assets are provided under the [MIT License](LICENSE). Dependencies and external referenced material retain their own licenses. Catalogue data is attributed in `stars.ts`; historical reference links are displayed with answers. Translations and source pages are external references, not redistributed assets.

## Kiro

The root `.kiro` folder holds the project's Kiro configuration: steering (`product.md`, `tech.md`, `structure.md`), specs with requirements, design and tasks for CELESTARA Intelligence, the companion and the Seven Spheres, and hooks that run the rule tests and review fact-versus-fiction labelling when source files are saved. Open the repository in Kiro to load them.
