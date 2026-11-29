<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Game state lives in src/lib/game.ts (localStorage store, award() dedupes by key); keep the UI unchanged when account persistence replaces the local store, so existing exploration flows are preserved.
- Sky positions come only from astronomy-engine + catalogue in src/lib/sky.ts/stars.ts; never fabricate positions.
- Sphere access and completion checks live in the pure sphere-progress module and are enforced by game.passSphere; the UI cannot accidentally skip gates or duplicate rewards.
- SphereScene is a lazy, client-only fictional realm renderer, separate from astronomical positioning; its data-scene-ready attribute marks the first rendered frame for verification.
- Shared branding metadata is generated through the meta helper on each content route using the registered share image; the root holds only sitewide defaults and the matching vector favicon.
- Intelligence currently uses a browser-safe reference resolver and astronomy-engine, not inference; Cloud activation is blocked, so never portray reference answers as AI-generated.
- Companion identity is a single persisted random seed in game state; pet.ts derives fictional traits and bounded stats from deduplicated exploration progress so edits and reloads cannot reroll or farm a pet.
