import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import * as A from "astronomy-engine";
import { Page } from "@/components/AppShell";
import { Chip, Panel, Btn } from "@/components/ui-bits";
import { game, useGame, type Character, type Profile } from "@/lib/game";
import { RANKS, rankFor, SHOP, SKILLS } from "@/lib/content";
import { meta } from "@/lib/meta";
import { usePet } from "@/hooks/usePet";
import { PetCard } from "@/components/PetCard";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const AvatarCanvas = lazy(() => import("@/components/Scenes").then((m) => ({ default: m.AvatarCanvas })));
export const Route = createFileRoute("/character")({ ssr: false, head: () => meta("My Character", "Create your explorer, shape your profile and track your rank."), component: CharacterPage });

const PERSONALITY = ["Adventurous", "Analytical", "Creative", "Curious", "Strategic", "Independent", "Collaborative", "Philosophical"];
const INTERESTS = ["Astronomy", "Mythology", "Ancient civilisations", "Physics", "Philosophy", "Consciousness", "Space exploration", "Astrology & historical cosmology", "Mathematics", "Science fiction"];
const STYLE = ["Discovery", "Research", "Navigation", "Challenges", "Storytelling", "Social exploration", "Collection", "Competition"];
const SKINS = ["#f1d3b8", "#d9a77c", "#a8714a", "#6e4428", "#3f2616"];
const SUITS = ["#2a3446", "#d9dde4", "#1a1a22", "#5a3e74", "#8a6a3a"];
const ACCENTS = ["#7fd8e8", "#d8b46a", "#a58ae0", "#e8e8f0"];
const INSIGNIA = ["◇", "☉", "☽", "✶", "♄", "⊕"];
const ZODIAC = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const toggle = (a: string[], v: string) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);

function Creator() {
  const [step, setStep] = useState(0);
  const [c, setC] = useState<Character>({ name: "", callsign: "", presentation: "Unspecified", skin: SKINS[1]!, hair: "Short", body: "Standard", suit: SUITS[0]!, accent: ACCENTS[0]!, insignia: INSIGNIA[0]! });
  const [p, setP] = useState<Profile>({ personality: [], interests: [], style: [] });
  const finish = () => { game.set({ character: c, profile: p }); game.award("identity", "Identity", "Identity initialised", 50, 25); };
  return (
    <Page kicker={`Step ${step + 1} of 3`} title="Initialise your identity">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="holo h-80 overflow-hidden md:h-[520px]"><Suspense fallback={null}><AvatarCanvas c={c} /></Suspense></div>
        <div className="space-y-4">
          {step === 0 && <Panel title="Explorer">
            <div className="grid gap-3">
              <input className="rounded-md border bg-input/20 px-3 py-2 text-sm" placeholder="Explorer name" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value.slice(0, 40) })} />
              <input className="rounded-md border bg-input/20 px-3 py-2 font-mono text-sm uppercase" placeholder="Callsign" value={c.callsign} onChange={(e) => setC({ ...c, callsign: e.target.value.toUpperCase().slice(0, 16) })} />
              <Row label="Presentation" opts={["Feminine", "Masculine", "Androgynous", "Unspecified"]} v={c.presentation} set={(v) => setC({ ...c, presentation: v })} />
              <Row label="Hair" opts={["Shaved", "Short", "Long"]} v={c.hair} set={(v) => setC({ ...c, hair: v })} />
              <Row label="Body" opts={["Slim", "Standard", "Broad"]} v={c.body} set={(v) => setC({ ...c, body: v })} />
              <Swatches label="Skin tone" opts={SKINS} v={c.skin} set={(v) => setC({ ...c, skin: v })} />
              <Swatches label="Spacesuit" opts={SUITS} v={c.suit} set={(v) => setC({ ...c, suit: v })} />
              <Swatches label="Interface accent" opts={ACCENTS} v={c.accent} set={(v) => setC({ ...c, accent: v })} />
              <Row label="Insignia" opts={INSIGNIA} v={c.insignia} set={(v) => setC({ ...c, insignia: v })} />
            </div>
          </Panel>}
          {step === 1 && <Panel title="Explorer profile">
            <p className="mb-3 text-xs text-muted-foreground">Pick as many as you like. This tailors missions and content — it's a preference guide, not a psychological assessment.</p>
            {([["Personality", "personality", PERSONALITY], ["Interests", "interests", INTERESTS], ["Exploration style", "style", STYLE]] as const).map(([l, k, opts]) => (
              <div key={k} className="mb-3"><div className="label-mono mb-2">{l}</div><div className="flex flex-wrap gap-2">{opts.map((o) => <Chip key={o} on={p[k].includes(o)} onClick={() => setP({ ...p, [k]: toggle(p[k], o) })}>{o}</Chip>)}</div></div>
            ))}
          </Panel>}
          {step === 2 && <Panel title="Birth sky (optional)">
            <p className="mb-3 text-xs text-muted-foreground">Used only to personalise the story's symbolism. Stored on this device. Skip freely.</p>
            <div className="grid gap-2">
              <input type="date" className="rounded-md border bg-input/20 px-3 py-2 text-sm" value={p.birthDate ?? ""} onChange={(e) => setP({ ...p, birthDate: e.target.value })} />
              <input type="time" className="rounded-md border bg-input/20 px-3 py-2 text-sm" value={p.birthTime ?? ""} onChange={(e) => setP({ ...p, birthTime: e.target.value })} />
              <input className="rounded-md border bg-input/20 px-3 py-2 text-sm" placeholder="Birthplace (text)" value={p.birthPlace ?? ""} onChange={(e) => setP({ ...p, birthPlace: e.target.value })} />
            </div>
          </Panel>}
          <div className="flex justify-between">
            <Btn variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Btn>
            {step < 2 ? <Btn disabled={!c.name || !c.callsign} onClick={() => setStep(step + 1)}>Continue</Btn> : <Btn variant="gold" onClick={finish}>Initialise</Btn>}
          </div>
        </div>
      </div>
    </Page>
  );
}
function Row({ label, opts, v, set }: { label: string; opts: string[]; v: string; set: (v: string) => void }) {
  return <div><div className="label-mono mb-1">{label}</div><div className="flex flex-wrap gap-2">{opts.map((o) => <Chip key={o} on={v === o} onClick={() => set(o)}>{o}</Chip>)}</div></div>;
}
function Swatches({ label, opts, v, set }: { label: string; opts: string[]; v: string; set: (v: string) => void }) {
  return <div><div className="label-mono mb-1">{label}</div><div className="flex gap-2">{opts.map((o) => <button key={o} aria-label={o} onClick={() => set(o)} className={`h-7 w-7 rounded-full border-2 ${v === o ? "border-primary glow-cyan" : "border-transparent"}`} style={{ background: o }} />)}</div></div>;
}

function birthSky(p: Profile) {
  if (!p.birthDate) return null;
  const d = new Date(`${p.birthDate}T${p.birthTime || "12:00"}:00Z`);
  const sunEcl = A.SunPosition(d).elon;
  const tropical = ZODIAC[Math.floor(sunEcl / 30) % 12];
  const eq = A.Equator("Sun" as A.Body, d, new A.Observer(0, 0, 0), true, true);
  const jeq = A.Equator("Sun" as A.Body, d, new A.Observer(0, 0, 0), false, true);
  return { tropical, astronomical: A.Constellation(jeq.ra, jeq.dec).name, lon: sunEcl, ra: eq.ra };
}

function CharacterPage() {
  const g = useGame();
  const pet = usePet(g);
  if (!g.character || !g.profile) return <Creator />;
  const c = g.character, p = g.profile, r = rankFor(g.xp), bs = birthSky(p);
  const skillXp = (s: string) => g.log.filter((e) => skillOf(e.type) === s).reduce((a, e) => a + e.xp, 0);
  return (
    <Page kicker={`${c.insignia} ${c.callsign}`} title={c.name}>
      <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
        <div className="holo h-80 overflow-hidden md:h-[460px]"><Suspense fallback={null}><AvatarCanvas c={c} /></Suspense></div>
        <div className="space-y-4">
          <Panel title="Rank">
            <div className="flex items-center gap-3"><span className="text-4xl text-gold">{r.rank.glyph}</span><div className="flex-1"><div className="font-display text-lg">{r.rank.name}</div><div className="mt-1 h-2 overflow-hidden rounded bg-muted"><div className="h-full bg-primary glow-cyan" style={{ width: `${r.progress * 100}%` }} /></div><div className="mt-1 font-mono text-xs text-muted-foreground">{g.xp} XP{r.next ? ` · ${r.next.xp - g.xp} to ${r.next.name}` : " · maximum rank"}</div></div></div>
            <div className="mt-3 flex flex-wrap gap-1">{RANKS.map((x, i) => <span key={x.name} title={`${x.name} · ${x.xp} XP`} className={`rounded border px-2 py-0.5 text-xs ${i <= r.index ? "border-gold text-gold" : "text-muted-foreground"}`}>{x.glyph}</span>)}</div>
          </Panel>
          <Panel title="Skill branches">
            <div className="grid grid-cols-2 gap-2">{SKILLS.map((s) => { const x = skillXp(s), lvl = Math.floor(x / 60); return <div key={s} className="rounded border p-2"><div className="flex justify-between text-xs"><span>{s}</span><span className="font-mono text-primary">L{lvl}</span></div><div className="mt-1 h-1 rounded bg-muted"><div className="h-full rounded bg-violet" style={{ width: `${((x % 60) / 60) * 100}%` }} /></div></div>; })}</div>
            <p className="mt-2 text-[11px] text-muted-foreground">Skills unlock knowledge and cosmetics only — they never change real sky measurements.</p>
          </Panel>
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {pet && <Panel title="Your companion · CELESTARA fiction" className="md:col-span-2"><div className="max-w-md"><PetCard pet={pet} /><Button asChild variant="outline" className="mt-3"><Link to="/intelligence">Companion & Intelligence</Link></Button></div></Panel>}
        <Panel title="Explorer profile">
          {[p.personality, p.interests, p.style].map((a, i) => <div key={i} className="mb-2 flex flex-wrap gap-1">{a.map((x) => <span key={x} className="rounded-full border px-2 py-0.5 text-xs">{x}</span>)}</div>)}
          <Btn variant="ghost" onClick={() => game.set({ character: undefined })}>Edit identity</Btn>
        </Panel>
        <Panel title="Birth sky">
          {bs ? <div className="space-y-2 text-sm">
            <div><span className="label-mono">Astronomical · </span>The Sun was in front of the constellation <b className="text-primary">{bs.astronomical}</b> (IAU boundaries).</div>
            <div><span className="label-mono">Tropical astrology · </span><b className="text-gold">{bs.tropical}</b> — a traditional 30° division of the ecliptic from the equinox, now offset ~24° from the stars by precession.</div>
            <div className="text-xs text-muted-foreground">Symbolic only. There's no scientific evidence birth dates shape personality; CELESTARA uses this for story flavour, not destiny.</div>
          </div> : <p className="text-sm text-muted-foreground">No birth date given.</p>}
        </Panel>
        <Panel title="Stellar credits shop" className="md:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">{SHOP.map((s) => { const own = g.owned.includes(s.id); return <div key={s.id} className="flex items-center justify-between rounded border p-2 text-sm"><div><div>{s.name}</div><div className="label-mono">{s.kind}</div></div>{own ? <span className="text-xs text-gold">Owned</span> : <Btn variant="ghost" disabled={g.credits < s.cost} onClick={() => game.buy(s.id, s.cost)}>{s.cost} SC</Btn>}</div>; })}</div>
          <p className="mt-2 text-[11px] text-muted-foreground">Cosmetic only. Credits are earned by exploring — nothing is for sale.</p>
        </Panel>
      </div>
    </Page>
  );
}
export function skillOf(type: string) {
  return ({ Constellation: "Astronomy", Star: "Observation", "Target lock": "Navigation", Planet: "Discovery", Moon: "Discovery", Sun: "Discovery", Nebula: "Exploration", Galaxy: "Exploration", "Globular cluster": "Exploration", "Open cluster": "Exploration", Archive: "Mythology", Sphere: "Gnosis", Mission: "Intelligence", Identity: "Gnosis" } as Record<string, string>)[type] ?? "Discovery";
}
