import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { Lock } from "lucide-react";
import { Page } from "@/components/AppShell";
import { Panel, Btn } from "@/components/ui-bits";
import { useGame, game } from "@/lib/game";
import { SPHERES, DISCLAIMERS } from "@/lib/content";
import { meta } from "@/lib/meta";

const SphereCanvas = lazy(() => import("@/components/Scenes").then((m) => ({ default: m.SphereCanvas })));
export const Route = createFileRoute("/spheres")({ ssr: false, head: () => meta("Seven Spheres", "Explore seven realms inspired by the classical planetary spheres."), component: Spheres });

function Spheres() {
  const g = useGame();
  const [sel, setSel] = useState(Math.min(g.spheres.length, 6));
  const [pick, setPick] = useState<number | null>(null);
  const s = SPHERES[sel]!;
  const unlocked = g.xp >= s.xp && sel <= g.spheres.length;
  const done = g.spheres.includes(s.id);
  const answer = (i: number) => { setPick(i); if (i === s.correct && !done) { game.set({ spheres: [...g.spheres, s.id] }); game.award(`sphere:${s.id}`, "Sphere", `Passed the trial of ${s.name}`, 120, 40); } };
  return (
    <Page kicker="Progression journey" title="The Seven Spheres">
      <div className="mb-4 flex gap-1 overflow-x-auto">{SPHERES.map((x, i) => <button key={x.id} onClick={() => { setSel(i); setPick(null); }} className={`shrink-0 rounded border px-3 py-1 font-display text-xs ${i === sel ? "border-primary text-primary" : g.spheres.includes(x.id) ? "border-gold text-gold" : "text-muted-foreground"}`}>{x.n}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="holo relative h-80 overflow-hidden md:h-[480px]">
          {unlocked ? <Suspense fallback={null}><SphereCanvas color={s.color} ringed={s.id === "saturn"} /></Suspense> : <div className="flex h-full flex-col items-center justify-center text-muted-foreground"><Lock className="mb-2 h-8 w-8" /><div className="text-sm">Sealed — needs {s.xp} XP{sel > g.spheres.length ? " and the previous sphere" : ""}</div></div>}
          <div className="pointer-events-none absolute left-3 top-3"><div className="label-mono">Sphere {s.n}</div><div className="font-display text-xl">{s.name}</div><div className="text-xs text-muted-foreground">Realm of {s.realm}</div></div>
        </div>
        <div className="space-y-4">
          <Panel title="Realm"><p className="text-sm">{s.env}</p><div className="mt-2 flex flex-wrap gap-1">{s.themes.map((t) => <span key={t} className="rounded-full border px-2 py-0.5 text-xs">{t}</span>)}</div><div className="mt-2 label-mono">Develops · {s.attrs.join(" · ")}</div></Panel>
          <Panel title="Historical record"><p className="text-sm text-muted-foreground">{s.history}</p></Panel>
          {unlocked && <Panel title="Trial of the gatekeeper">
            <p className="mb-2 text-sm">{s.question}</p>
            <div className="grid gap-2">{s.answers.map((a, i) => <button key={a} onClick={() => answer(i)} className={`rounded border px-3 py-2 text-left text-sm ${pick === i ? (i === s.correct ? "border-gold text-gold" : "border-destructive text-destructive") : ""}`}>{a}</button>)}</div>
            {done && <p className="mt-2 text-xs text-gold">Gate passed. An Archive record has opened.</p>}
          </Panel>}
        </div>
      </div>
      <Panel title="About these spheres — history vs. story" className="mt-4"><p className="text-sm text-muted-foreground">{DISCLAIMERS.spheres}</p></Panel>
    </Page>
  );
}
