import { PET_STATS, type Pet } from "@/lib/pet";

const TONE: Record<string, string> = { silver: "text-foreground", gold: "text-gold", cyan: "text-primary", violet: "text-violet" };

/** The explorer's companion: a constellation-style emblem drawn from its seed, with stats that grow from real progress. */
export function PetCard({ pet, homeNow }: { pet: Pet; homeNow?: string | undefined }) {
  const path = pet.points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <div data-testid="pet-card">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <svg viewBox="0 0 100 100" className={`h-24 w-24 shrink-0 ${TONE[pet.tone] ?? "text-primary"}`} role="img" aria-label={`${pet.name} the ${pet.species}`}>
          <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.25" />
          <circle cx="50" cy="50" r="30" fill="currentColor" fillOpacity="0.06" />
          <path d={`${path} Z`} fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.7" strokeWidth="0.8" />
          {pet.points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 0 ? 2.6 : 1.6} fill="currentColor" />)}
        </svg>
        <div className="min-w-0">
          <div className="truncate font-display text-lg">{pet.name}</div>
          <div className="label-mono">{pet.species} · {pet.stage} · Level {pet.level}</div>
          <p className="mt-1 text-xs text-muted-foreground">{pet.trait}</p>
        </div>
      </div>
      <div className="mt-3 space-y-1.5">
        {PET_STATS.map((s) => (
          <div key={s} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2rem] items-center gap-2 text-xs">
            <span className={s === pet.favoured ? "text-gold" : ""}>{s}</span>
            <div className="h-1.5 overflow-hidden rounded bg-muted"><div className="h-full rounded bg-primary" style={{ width: `${pet.stats[s]}%` }} /></div>
            <span className="text-right font-mono text-primary" data-testid={`pet-stat-${s}`}>{pet.stats[s]}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs"><span className="label-mono">Home star · </span><b className="text-primary">{pet.homeStar}</b> in {pet.homeCon}{homeNow ? ` — ${homeNow}` : ""}</p>
      <p className="mt-2 text-[11px] text-muted-foreground">Your companion is CELESTARA fiction; its home star is a real catalogued star. Stats grow with discoveries, target locks, Archive records, spheres and the days you explore.</p>
    </div>
  );
}
