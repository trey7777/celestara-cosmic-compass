import { PET_STATS, type Pet } from "@/lib/pet";
import { CompanionArt } from "./CompanionArt";

/** Fictional creature and personal sigil, with stats derived from exploration. */
export function PetCard({ pet, homeNow }: { pet: Pet; homeNow?: string | undefined }) {
  return (
    <div data-testid="pet-card">
      <CompanionArt pet={pet} />
      <div className="mt-2">
        <div className="min-w-0">
          <div className="break-words font-display text-lg">{pet.name}</div>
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
      <p className="mt-2 text-[11px] text-muted-foreground">Your companion is CELESTARA fiction; its home star is a real catalogued star. Stats grow with unique discoveries, target locks, Archive records, spheres and rewarded activities.</p>
    </div>
  );
}
