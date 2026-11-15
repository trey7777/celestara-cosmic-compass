import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Page } from "@/components/AppShell";
import { Panel, Btn } from "@/components/ui-bits";
import { useGame, game } from "@/lib/game";
import { computeSky } from "@/lib/sky";
import { LINES } from "@/lib/stars";
import { SPHERES } from "@/lib/content";
import { useObserver } from "@/lib/useObserver";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/missions")({ ssr: false, head: () => meta("Missions", "Daily, weekly and specialist missions based on your real sky tonight."), component: Missions });

const dayKey = () => new Date().toISOString().slice(0, 10);
const weekKey = () => { const d = new Date(); const j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return `${d.getUTCFullYear()}-w${Math.ceil(((+d - +j) / 864e5 + j.getUTCDay() + 1) / 7)}`; };

function Missions() {
  const g = useGame();
  const { loc, err } = useObserver();
  const sky = useMemo(() => (loc ? computeSky(new Date(), loc.lat, loc.lon) : []), [loc]);
  const sun = sky.find((o) => o.id === "Sun");
  const visibleCons = useMemo(() => Object.entries(LINES).filter(([, segs]) => { const names = new Set(segs.flat()); return [...names].every((n) => (sky.find((o) => o.id === n)?.alt ?? -1) > 10); }).map(([n]) => n), [sky]);
  const visiblePlanets = sky.filter((o) => o.kind === "Planet" && o.alt > 5);
  const seed = new Date().getUTCDate();
  const target = visibleCons[seed % Math.max(1, visibleCons.length)];
  const today = g.log.filter((e) => new Date(e.t).toISOString().slice(0, 10) === dayKey());
  const thisWeek = g.log.filter((e) => Date.now() - e.t < 7 * 864e5);
  const count = (arr: typeof g.log, f: (e: (typeof g.log)[0]) => boolean) => arr.filter(f).length;

  type M = { id: string; title: string; detail: string; prog: number; goal: number; xp: number };
  const daily: M[] = [
    { id: `d-con-${dayKey()}`, title: target ? `Find ${target}` : "Find a visible constellation", detail: target ? `${target} is fully above 10° altitude now.` : "No catalogued figure is fully up right now — any constellation counts.", prog: count(today, (e) => e.type === "Constellation" && (!target || e.label.includes(target))), goal: 1, xp: 30 },
    { id: `d-stars-${dayKey()}`, title: "Identify three stars", detail: "Point the vector engine at stars until they register.", prog: count(today, (e) => e.type === "Star"), goal: 3, xp: 30 },
    { id: `d-lock-${dayKey()}`, title: "Complete a targeting challenge", detail: "Achieve a target lock within 1.5°.", prog: count(today, (e) => e.type === "Target lock"), goal: 1, xp: 25 },
    { id: `d-arch-${dayKey()}`, title: "Read an Archive fragment", detail: "Open any unlocked record.", prog: count(today, (e) => e.type === "Read"), goal: 1, xp: 15 },
  ];
  const weekly: M[] = [
    { id: `w-region-${weekKey()}`, title: "Explore a new celestial region", detail: "Find a deep-sky object.", prog: count(thisWeek, (e) => ["Nebula", "Galaxy", "Globular cluster", "Open cluster"].includes(e.type)), goal: 1, xp: 80 },
    { id: `w-coll-${weekKey()}`, title: "Constellation collection", detail: "Identify five constellations.", prog: count(thisWeek, (e) => e.type === "Constellation"), goal: 5, xp: 100 },
    { id: `w-planet-${weekKey()}`, title: "Identify a planet", detail: visiblePlanets.length ? `Up now: ${visiblePlanets.map((p) => p.name).join(", ")}.` : "No planet is above 5° right now — check back later.", prog: count(thisWeek, (e) => e.type === "Planet"), goal: 1, xp: 80 },
  ];
  const special: M[] = [
    { id: "s-spheres", title: "Navigate all seven spheres", detail: "Pass every sphere's trial.", prog: g.spheres.length, goal: 7, xp: 500 },
    { id: "s-draco", title: "The Draco investigation", detail: "Identify Draco and lock onto Thuban, the ancient pole star.", prog: (g.awarded.includes("con:Dra") ? 1 : 0) + (g.awarded.includes("lock:Thuban") ? 1 : 0), goal: 2, xp: 200 },
  ];
  const Card = ({ m }: { m: M }) => {
    const done = m.prog >= m.goal, claimed = g.awarded.includes(m.id);
    return <div className="flex items-center gap-3 rounded border p-3"><div className="flex-1"><div className="text-sm">{m.title}</div><div className="text-xs text-muted-foreground">{m.detail}</div><div className="mt-1 font-mono text-[11px] text-primary">{Math.min(m.prog, m.goal)}/{m.goal} · {m.xp} XP</div></div>{claimed ? <span className="text-xs text-gold">Claimed</span> : <Btn variant={done ? "gold" : "ghost"} disabled={!done} onClick={() => game.award(m.id, "Mission", `Mission: ${m.title}`, m.xp, Math.round(m.xp / 5))}>Claim</Btn>}</div>;
  };
  return (
    <Page kicker="Mission engine" title="Missions">
      <Panel className="mb-4">
        {loc ? <p className="text-xs text-muted-foreground">Tuned for {loc.lat.toFixed(2)}, {loc.lon.toFixed(2)} at {new Date().toLocaleTimeString()}. {sun && sun.alt > -6 ? "The Sun is up or it's twilight — faint stars won't be visible." : "Sky is dark."} Weather and cloud cover aren't checked yet.</p> : <p className="text-xs text-muted-foreground">{err ?? "Locating…"} Missions use your location to pick what's actually above the horizon.</p>}
        <Link to="/" className="mt-2 inline-block text-xs text-primary underline">Open live sky →</Link>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Daily"><div className="space-y-2">{daily.map((m) => <Card key={m.id} m={m} />)}</div></Panel>
        <div className="space-y-4">
          <Panel title="Weekly"><div className="space-y-2">{weekly.map((m) => <Card key={m.id} m={m} />)}</div></Panel>
          <Panel title="Specialist"><div className="space-y-2">{special.map((m) => <Card key={m.id} m={m} />)}</div><p className="mt-2 text-[11px] text-muted-foreground">Next sphere: {SPHERES[g.spheres.length]?.name ?? "all complete"}.</p></Panel>
        </div>
      </div>
    </Page>
  );
}
