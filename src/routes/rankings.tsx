import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/AppShell";
import { Panel, Btn } from "@/components/ui-bits";
import { useGame, game } from "@/lib/game";
import { rankFor } from "@/lib/content";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/rankings")({ ssr: false, head: () => meta("Galactic Rankings", "Leaderboards and exploration guilds."), component: Rankings });
const GUILDS = ["Seekers of the Source", "Keepers of the Archive", "Stellar Cartographers", "Architects of Knowledge", "Explorers of the Spheres"];

function Rankings() {
  const g = useGame();
  const r = rankFor(g.xp);
  const cats: [string, number][] = [["Total discoveries", g.log.filter((e) => !["Mission", "Read", "Identity", "Archive"].includes(e.type)).length], ["Constellations", g.log.filter((e) => e.type === "Constellation").length], ["Exploration XP", g.xp], ["Missions", g.log.filter((e) => e.type === "Mission").length], ["Spheres", g.spheres.length]];
  return (
    <Page kicker="Social hierarchy" title="Galactic Rankings">
      <Panel className="mb-4"><p className="text-sm text-muted-foreground">Shared leaderboards, other explorers and collaborative missions switch on once the online backend (Firebase) is connected. Until then only your own standing is shown — no made-up players.</p></Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Your standing">
          <div className="mb-3 flex items-center gap-3"><span className="text-3xl text-gold">{r.rank.glyph}</span><div><div className="font-display">{g.character?.callsign ?? "Unregistered"}</div><div className="label-mono">{r.rank.name}{g.guild ? ` · ${g.guild}` : ""} · {g.publicProfile ? "Public" : "Private"}</div></div></div>
          {cats.map(([l, v]) => <div key={l} className="flex justify-between border-t py-1.5 text-sm"><span>{l}</span><span className="font-mono text-primary">{v}</span></div>)}
        </Panel>
        <Panel title="Guilds">
          <div className="space-y-2">{GUILDS.map((x) => <div key={x} className="flex items-center justify-between rounded border p-2 text-sm"><span className={g.guild === x ? "text-gold" : ""}>{x}</span>{g.guild === x ? <Btn variant="ghost" onClick={() => game.set({ guild: undefined })}>Leave</Btn> : <Btn variant="ghost" onClick={() => game.set({ guild: x })}>Join</Btn>}</div>)}</div>
        </Panel>
      </div>
    </Page>
  );
}
