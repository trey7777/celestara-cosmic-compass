import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { Lock, Check, ArrowRight, ArrowLeft, Pause, Play, BookOpen, Sparkles } from "lucide-react";
import { Page } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useGame, game } from "@/lib/game";
import { SPHERES, DISCLAIMERS } from "@/lib/content";
import { SPHERE_LORE } from "@/lib/sphere-lore";
import { sphereAccess, journeyComplete, ENDINGS, SPHERE_REWARD } from "@/lib/sphere-progress";
import { meta } from "@/lib/meta";

const SphereScene = lazy(() => import("@/components/SphereScene"));
export const Route = createFileRoute("/spheres")({ ssr: false, head: () => meta("Seven Spheres", "Pass seven celestial trials, uncover the Archive, and choose your path beyond the final gate. A fictional journey grounded in real astronomy and labelled history."), component: Spheres });

function Spheres() {
  const g = useGame();
  const [sel, setSel] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [reflection, setReflection] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => { setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const s = SPHERES[sel];
  if (!s) return null;
  const lore = SPHERE_LORE[s.id];
  if (!lore) return null;
  const access = sphereAccess(s.id, g.xp, g.spheres);
  const complete = journeyComplete(g.spheres);
  const chosen = ENDINGS.find((e) => e.id === g.ending);
  const select = (i: number) => { setSel(i); setPick(null); setReflection(""); setSaved(false); };
  const answer = (i: number) => { setPick(i); game.passSphere(s.id, i); };
  const save = () => {
    const text = reflection.trim();
    if (!text) return;
    game.set({ notes: [{ t: Date.now(), text: `Sphere ${s.n} — ${s.name}: ${text}` }, ...game.get().notes] });
    setSaved(true);
  };
  return (
    <Page kicker="The ascent · CELESTARA fiction" title="The Seven Spheres">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <p className="text-sm text-muted-foreground">{g.spheres.filter((id) => SPHERES.some((x) => x.id === id)).length} / 7 gates passed</p>
        <span className="font-mono text-xs text-gold">{complete ? "The final threshold is open" : `${g.xp} XP · ${SPHERE_REWARD.xp} XP + ${SPHERE_REWARD.credits} SC per gate`}</span>
      </div>
      <div className="mb-6 grid grid-cols-7 gap-1" role="tablist" aria-label="Planetary spheres">
        {SPHERES.map((x, i) => {
          const a = sphereAccess(x.id, g.xp, g.spheres);
          return <Button key={x.id} role="tab" aria-selected={i === sel} aria-controls="sphere-detail" id={`sphere-tab-${x.id}`} aria-label={`Sphere ${x.n}: ${x.name}`} variant="ghost" onClick={() => select(i)} className={`h-auto min-w-0 flex-col gap-1 border-b-2 rounded-none px-1 py-3 ${i === sel ? "border-primary text-primary bg-primary/5" : "border-transparent text-muted-foreground"}`}>
            <span className="flex items-center gap-1 font-display text-lg">{x.n}{a.done ? <Check className="h-3 w-3 text-gold" /> : !a.unlocked ? <Lock className="h-3 w-3" /> : null}</span>
            <span className="hidden text-[10px] sm:block">{x.name.replace("The ", "")}</span>
          </Button>;
        })}
      </div>
      <div id="sphere-detail" role="tabpanel" aria-labelledby={`sphere-tab-${s.id}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><div className="label-mono text-gold">Sphere {s.n} · {access.done ? "Gate passed" : access.unlocked ? "Gate open" : "Sealed"}</div><h2 className="mt-1 text-2xl">{s.name}</h2><p className="mt-1 text-sm text-muted-foreground">{s.realm}</p></div>
          <Button variant="outline" size="icon" title={paused ? "Resume realm motion" : "Pause realm motion"} aria-label={paused ? "Resume realm motion" : "Pause realm motion"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
        </div>
        <div className="sphere-stage relative my-4 h-[330px] overflow-hidden border-y sm:h-[440px]">
          <Suspense fallback={<div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">Opening the realm…</div>}><SphereScene id={s.id} color={s.color} paused={paused} /></Suspense>
          <div className="pointer-events-none absolute bottom-4 left-4 max-w-[70%] text-xs text-muted-foreground">CELESTARA fictional realm · {lore.gatekeeper}</div>
          {!access.unlocked && <div className="absolute right-3 top-3 flex items-center gap-2 border bg-background/90 px-3 py-2 text-xs text-gold"><Lock className="h-3 w-3" />Trial sealed</div>}
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-6">
            <section><div className="label-mono mb-2 text-violet">CELESTARA fiction · {lore.gatekeeper}</div><p className="text-sm leading-relaxed">{lore.story}</p><p className="mt-3 text-xs text-muted-foreground">{s.env}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-gold">{s.themes.map((t) => <span key={t}>{t}</span>)}</div></section>
            <section className="border-t pt-4"><div className="label-mono mb-2 text-gold">Historical record</div><p className="text-sm leading-relaxed text-muted-foreground">{s.history}</p></section>
          </div>
          <div>
            <section className="border-t pt-4 md:border-t-0 md:pt-0">
              <div className="label-mono mb-3 text-primary">Astronomy · Trial of the gatekeeper</div>
              {!access.unlocked ? <div className="space-y-3"><p className="text-sm text-muted-foreground">{access.xpNeeded > 0 ? `${access.xpNeeded} more XP needed (${s.xp} total).` : "XP requirement met."}{access.missing.length > 0 ? ` First pass ${access.missing.map((x) => x.name).join(", ")}.` : ""}</p><Button asChild variant="outline"><Link to="/missions">Explore missions <ArrowRight /></Link></Button></div> : <>
                <p className="mb-3 text-sm leading-relaxed">{s.question}</p>
                <div className="grid gap-2">{s.answers.map((a, i) => <Button key={a} variant="outline" disabled={access.done} onClick={() => answer(i)} className={`h-auto min-h-11 justify-start whitespace-normal text-left ${access.done && i === s.correct ? "border-gold text-gold disabled:opacity-100" : pick === i ? "border-destructive text-destructive" : ""}`}>{access.done && i === s.correct ? <Check /> : <span className="font-mono text-xs text-muted-foreground">{String.fromCharCode(65 + i)}</span>}{a}</Button>)}</div>
                <div aria-live="polite" className="mt-3">
                  {pick !== null && !access.done && <p className="text-sm text-destructive">Not quite. Choose another answer and try again.</p>}
                  {access.done && <><p className="text-sm text-gold"><Check className="mr-1 inline h-4 w-4" />Gate passed · Archive record unlocked</p><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{lore.explanation}</p><Button asChild variant="link" className="mt-2 px-0"><Link to="/archive"><BookOpen />Read the Archive</Link></Button></>}
                </div>
              </>}
            </section>
            {access.done && <section className="mt-5 border-t pt-4"><label htmlFor="sphere-reflection" className="label-mono text-violet">Reflection · Optional</label><p className="my-2 text-sm">{lore.reflection}</p><textarea id="sphere-reflection" value={reflection} maxLength={2000} disabled={saved} onChange={(e) => setReflection(e.target.value)} rows={3} className="w-full resize-y rounded border bg-background px-3 py-2 text-sm" /><div className="mt-2 flex items-center gap-2"><Button size="sm" variant="outline" disabled={!reflection.trim() || saved} onClick={save}>{saved ? <Check /> : <BookOpen />}{saved ? "Saved to Journal" : "Save reflection"}</Button>{saved && <Link to="/journal" className="text-xs text-primary">Open Journal</Link>}</div></section>}
          </div>
        </div>
        <div className="mt-6 flex justify-between border-y py-3"><Button variant="ghost" disabled={sel === 0} onClick={() => select(sel - 1)}><ArrowLeft />Previous</Button><Button variant="ghost" disabled={sel === 6} onClick={() => select(sel + 1)}>Next sphere<ArrowRight /></Button></div>
      </div>
      {complete && <section className="mt-8 border-b pb-8"><div className="label-mono text-violet">CELESTARA fiction · The Pleroma</div><h2 className="mt-2 text-2xl">Beyond the seventh gate</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">All seven gates are open. The Archive offers no final doctrine, only three paths. None is a higher rank; each is a different way of carrying what you have learned.</p><div className="mt-5 grid gap-3 sm:grid-cols-3">{ENDINGS.map((e) => <Button key={e.id} variant="outline" aria-pressed={g.ending === e.id} onClick={() => game.chooseEnding(e.id)} className={`h-auto flex-col items-start gap-2 whitespace-normal p-4 text-left ${g.ending === e.id ? "border-gold text-gold" : ""}`}><span className="flex items-center gap-2"><Sparkles />{e.name}</span><span className="text-xs font-normal text-muted-foreground">{e.subtitle}</span></Button>)}</div>{chosen && <div aria-live="polite" className="mt-5 max-w-2xl"><h3 className="text-lg text-gold">{chosen.subtitle}</h3><p className="mt-2 text-sm leading-relaxed">{chosen.text}</p><p className="mt-3 font-mono text-xs text-muted-foreground">Your path is saved. The sky remains open.</p></div>}</section>}
      <section className="mt-6"><div className="label-mono mb-2">History, science, and fiction</div><p className="text-xs leading-relaxed text-muted-foreground">{DISCLAIMERS.spheres}</p></section>
    </Page>
  );
}
