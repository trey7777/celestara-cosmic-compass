import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Page } from "@/components/AppShell";
import { Panel } from "@/components/ui-bits";
import { useGame, game, type State } from "@/lib/game";
import { FRAGMENTS } from "@/lib/content";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/archive")({ ssr: false, head: () => meta("The Archive", "Recover fragments of an ancient fictional intelligence and real historical records."), component: Archive });

const COND: Record<string, (s: State) => boolean> = {
  f1: (s) => s.awarded.includes("open-sky"), f2: (s) => s.spheres.includes("moon"), f3: (s) => s.xp >= 150,
  f4: (s) => s.spheres.includes("mercury"), f5: (s) => s.xp >= 400, f6: (s) => s.awarded.includes("con:Dra"), f7: (s) => s.spheres.includes("saturn"),
  "sphere-venus": (s) => s.spheres.includes("venus"), "sphere-sun": (s) => s.spheres.includes("sun"),
  "sphere-mars": (s) => s.spheres.includes("mars"), "sphere-jupiter": (s) => s.spheres.includes("jupiter"),
};
const CONCEPTS = [
  ["The Source", "In-game: unknowable origin, shown as abstract light. Inspired by the 'unknown Father' / Monad in Sethian texts."],
  ["The Aeons", "In-game: principles emanating from the Source. Historically, paired emanations in Valentinian systems."],
  ["The Demiurge", "In-game: a builder who valued order over freedom. Historically drawn from Plato's Timaeus, recast negatively in some Gnostic texts as Yaldabaoth."],
  ["The Archons", "In-game: gatekeepers of each sphere, each guarding a question. Historically, planetary rulers in texts like the Apocryphon of John."],
  ["Gnosis", "Greek for 'knowledge' — in these traditions, insight rather than belief. In-game: the shift in how you see the universe."],
];

function Archive() {
  const g = useGame();
  const [open, setOpen] = useState<string | null>(null);
  const read = (id: string) => { setOpen(open === id ? null : id); game.award(`read:${id}`, "Read", `Read Archive record`, 15, 2); };
  return (
    <Page kicker="Recovered transmissions" title="The Archive">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-2">{FRAGMENTS.map((f) => { const ok = COND[f.id]?.(g) ?? false; return (
          <div key={f.id} className="holo p-3">
            <button disabled={!ok} onClick={() => read(f.id)} className="flex w-full items-center justify-between text-left">
              <span className={ok ? "" : "text-muted-foreground"}>{ok ? f.title : "▒▒▒▒ ▒▒▒▒▒▒▒"}</span>
              {ok ? <span className={`label-mono ${f.kind === "History" ? "text-gold" : "text-accent-foreground"}`}>{f.kind}</span> : <span className="label-mono"><Lock className="mr-1 inline h-3 w-3" />{f.unlock}</span>}
            </button>
            {ok && open === f.id && <p className="mt-2 border-t pt-2 font-mono text-sm leading-relaxed text-primary animate-in fade-in">{f.text}</p>}
          </div>); })}</div>
        <Panel title="Concepts — history and fiction">
          <div className="space-y-3">{CONCEPTS.map(([t, d]) => <div key={t}><div className="font-display text-sm text-gold">{t}</div><p className="text-xs text-muted-foreground">{d}</p></div>)}</div>
          <p className="mt-3 text-[11px] text-muted-foreground">Gold = historical record. Violet = CELESTARA fiction. No figure is simply good or evil, and the story has several endings.</p>
        </Panel>
      </div>
    </Page>
  );
}
