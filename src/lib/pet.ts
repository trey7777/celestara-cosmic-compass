import { STARS } from "./stars";

/** CELESTARA fiction: every explorer has one companion, fixed by its seed, that grows with real progress. */
export const PET_STATS = ["Curiosity", "Focus", "Insight", "Courage", "Bond"] as const;
export type PetStat = (typeof PET_STATS)[number];
export const SPECIES = [
  { name: "Lunar Moth", tone: "silver", favoured: "Insight", trait: "Drawn to reflected light; quiet until something changes." },
  { name: "Ember Fox", tone: "gold", favoured: "Courage", trait: "Runs ahead toward every gate, then waits for you." },
  { name: "Comet Otter", tone: "cyan", favoured: "Curiosity", trait: "Collects bright things and brings them back to show you." },
  { name: "Nebula Owl", tone: "violet", favoured: "Insight", trait: "Watches for a long time before it moves." },
  { name: "Aurora Serpent", tone: "cyan", favoured: "Focus", trait: "Coils around a single point of light and holds it." },
  { name: "Solar Lynx", tone: "gold", favoured: "Focus", trait: "Patient, precise, and unimpressed by titles." },
  { name: "Ring Heron", tone: "silver", favoured: "Bond", trait: "Returns to the same place in the sky each night." },
  { name: "Void Hare", tone: "violet", favoured: "Curiosity", trait: "Vanishes into the dark between stars and reappears beside you." },
] as const;
const A = ["Ael", "Vor", "Nyx", "Sol", "Lum", "Kai", "Zeph", "Ori", "Tal", "Ith", "Mir", "Ves"];
const B = ["ara", "ix", "une", "eth", "io", "wen", "as", "ael", "ora", "en"];
export const STAT_CAP = 100;
export const GROWTH = { perDiscovery: 2, perLock: 3, perArchiveRead: 3, perSphere: 8, activitiesPerBond: 5, xpPerLevel: 100, maxLevel: 60 };

/** Deterministic 32-bit hashes (FNV-1a), one per salt, so each trait draws from the same seed independently. */
function hash(seed: string, salt: string) {
  let h = 2166136261;
  for (const ch of `${salt}:${seed}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export type Progress = { xp: number; awarded: readonly string[]; spheres: readonly string[]; log: readonly { t: number }[] };
export type Pet = {
  name: string; species: string; tone: string; trait: string; favoured: PetStat; homeStar: string; homeCon: string;
  level: number; stage: string; stats: Record<PetStat, number>; points: [number, number][];
};
const stageFor = (level: number) => (level >= 25 ? "Ascendant" : level >= 10 ? "Guardian" : level >= 4 ? "Companion" : "Hatchling");

export function derivePet(seed: string, p: Progress): Pet {
  const sp = SPECIES[hash(seed, "species") % SPECIES.length] ?? SPECIES[0];
  const star = STARS[hash(seed, "star") % STARS.length];
  if (!star) throw new Error("A companion needs a catalogued home star");
  const keys = [...new Set(p.awarded)];
  const count = (prefix: string) => keys.filter((k) => k.startsWith(prefix)).length;
  const growth: Record<PetStat, number> = {
    Curiosity: GROWTH.perDiscovery * (count("obj:") + count("con:")),
    Focus: GROWTH.perLock * count("lock:"),
    Insight: GROWTH.perArchiveRead * count("read:"),
    Courage: GROWTH.perSphere * new Set(p.spheres).size,
    Bond: Math.floor(keys.length / GROWTH.activitiesPerBond),
  };
  const stats = {} as Record<PetStat, number>;
  for (const s of PET_STATS) {
    const base = 4 + (hash(seed, s) % 7) + (s === sp.favoured ? 5 : 0);
    stats[s] = Math.min(STAT_CAP, base + growth[s]);
  }
  const n = 6 + (hash(seed, "n") % 3);
  const points = Array.from({ length: n }, (_, i): [number, number] => {
    const ang = (i / n) * Math.PI * 2 + (hash(seed, `a${i}`) % 60) / 100;
    const r = 18 + (hash(seed, `r${i}`) % 24);
    return [50 + Math.cos(ang) * r, 50 + Math.sin(ang) * r];
  });
  const level = Math.min(GROWTH.maxLevel, 1 + Math.floor(p.xp / GROWTH.xpPerLevel));
  return {
    name: `${A[hash(seed, "na") % A.length]}${B[hash(seed, "nb") % B.length]}`,
    species: sp.name, tone: sp.tone, trait: sp.trait, favoured: sp.favoured, homeStar: star.name, homeCon: star.con,
    level, stage: stageFor(level), stats, points,
  };
}
