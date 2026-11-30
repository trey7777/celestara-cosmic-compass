import { useSyncExternalStore } from "react";
import { rankFor } from "./content";
import { canPassSphere, journeyComplete, SPHERE_REWARD, ENDINGS, type Ending } from "./sphere-progress";

export type Character = { name: string; callsign: string; presentation: string; skin: string; hair: string; body: string; suit: string; accent: string; insignia: string };
export type Profile = { personality: string[]; interests: string[]; style: string[]; birthDate?: string; birthTime?: string; birthPlace?: string };
export type LogEntry = { id: string; t: number; type: string; label: string; xp: number; credits: number };
export type State = {
  character?: Character | undefined; profile?: Profile | undefined; xp: number; credits: number; awarded: string[]; log: LogEntry[];
  spheres: string[]; skills: Record<string, number>; owned: string[]; favourites: string[];
  notes: { t: number; text: string }[]; publicProfile: boolean; storeLocation: boolean; guild?: string | undefined; ending?: Ending;
  petSeed?: string; petName?: string;
};
const KEY = "celestara-v1";
const initial: State = { xp: 0, credits: 50, awarded: [], log: [], spheres: [], skills: {}, owned: [], favourites: [], notes: [], publicProfile: true, storeLocation: false };
let state: State = initial;
let loaded = false;
const subs = new Set<() => void>();
function load() { if (loaded || typeof window === "undefined") return; loaded = true; try { const s = localStorage.getItem(KEY); if (s) state = { ...initial, ...JSON.parse(s) }; } catch {} }
function set(p: Partial<State>) { state = { ...state, ...p }; localStorage.setItem(KEY, JSON.stringify(state)); subs.forEach((f) => f()); }

export function useGame() {
  return useSyncExternalStore((f) => { subs.add(f); if (!loaded) { load(); f(); } return () => subs.delete(f); }, () => state, () => initial);
}
export const game = {
  get: () => state,
  set,
  ensurePet() {
    load();
    if (!state.character || state.petSeed) return false;
    set({ petSeed: crypto.randomUUID() });
    return true;
  },
  renamePet(name: string) {
    load();
    const trimmed = name.trim().slice(0, 24);
    if (!state.petSeed || !trimmed) return false;
    set({ petName: trimmed });
    return true;
  },
  /** Award once per unique key — repeats give nothing (anti-farming). Returns true when awarded. */
  award(key: string, type: string, label: string, xp: number, credits = 0) {
    load();
    if (state.awarded.includes(key)) return false;
    const before = rankFor(state.xp).index;
    const entry = { id: key, t: Date.now(), type, label, xp, credits };
    set({ xp: state.xp + xp, credits: state.credits + credits, awarded: [...state.awarded, key], log: [entry, ...state.log].slice(0, 300) });
    const after = rankFor(state.xp).index;
    if (after > before) set({ credits: state.credits + 50 });
    return true;
  },
  buy(id: string, cost: number) { if (state.credits < cost || state.owned.includes(id)) return false; set({ credits: state.credits - cost, owned: [...state.owned, id] }); return true; },
  passSphere(id: string, answer: number) {
    load();
    if (!canPassSphere(id, answer, state.xp, state.spheres)) return false;
    set({ spheres: [...state.spheres, id] });
    this.award(`sphere:${id}`, "Sphere", `Passed the trial of ${id}`, SPHERE_REWARD.xp, SPHERE_REWARD.credits);
    return true;
  },
  chooseEnding(ending: Ending) {
    load();
    if (!journeyComplete(state.spheres) || !ENDINGS.some((e) => e.id === ending)) return false;
    set({ ending });
    return true;
  },
  reset() { state = initial; set({}); },
};
