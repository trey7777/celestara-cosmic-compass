import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "@/components/AppShell";
import { Panel, Btn } from "@/components/ui-bits";
import { useGame, game } from "@/lib/game";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/journal")({ ssr: false, head: () => meta("Cosmic Journal", "Your timeline of discoveries, missions and personal observations."), component: Journal });

function Journal() {
  const g = useGame();
  const [text, setText] = useState("");
  const timeline = [...g.log.map((e) => ({ t: e.t, kind: e.type, text: e.label, xp: e.xp })), ...g.notes.map((n) => ({ t: n.t, kind: "Note", text: n.text, xp: 0 }))].sort((a, b) => b.t - a.t);
  const stat = (f: (t: string) => boolean) => g.log.filter((e) => f(e.type)).length;
  return (
    <Page kicker="Personal record" title="My Cosmic Journal">
      <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        {[["Constellations", stat((t) => t === "Constellation")], ["Stars", stat((t) => t === "Star")], ["Targets locked", stat((t) => t === "Target lock")], ["Spheres", g.spheres.length]].map(([l, v]) => <Panel key={l as string}><div className="font-display text-2xl text-primary">{v}</div><div className="label-mono">{l}</div></Panel>)}
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <Panel title="New observation">
            <textarea className="h-28 w-full rounded-md border bg-input/20 p-2 text-sm" placeholder="What did you see tonight?" value={text} onChange={(e) => setText(e.target.value.slice(0, 1000))} />
            <div className="mt-2"><Btn disabled={!text.trim()} onClick={() => { game.set({ notes: [{ t: Date.now(), text: text.trim() }, ...g.notes] }); setText(""); }}>Save note</Btn></div>
          </Panel>
          <Panel title="Privacy">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={g.storeLocation} onChange={(e) => game.set({ storeLocation: e.target.checked })} />Store location with discoveries</label>
            <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={g.publicProfile} onChange={(e) => game.set({ publicProfile: e.target.checked })} />Show me on rankings</label>
            <p className="mt-2 text-[11px] text-muted-foreground">Everything is saved on this device only for now.</p>
            <button className="mt-2 text-xs text-destructive underline" onClick={() => confirm("Erase all progress?") && game.reset()}>Erase all progress</button>
          </Panel>
        </div>
        <Panel title="Timeline">
          {timeline.length === 0 ? <p className="text-sm text-muted-foreground">Your journey begins at the live sky.</p> :
          <ol className="relative space-y-3 border-l pl-4">{timeline.map((e, i) => <li key={i}><span className="absolute -left-1 mt-1.5 h-2 w-2 rounded-full bg-primary" /><div className="label-mono">{new Date(e.t).toLocaleString()} · {e.kind}</div><div className="text-sm">{e.text}{e.xp ? <span className="ml-2 font-mono text-xs text-primary">+{e.xp}</span> : null}</div></li>)}</ol>}
        </Panel>
      </div>
    </Page>
  );
}
