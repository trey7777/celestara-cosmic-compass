import { SPHERES } from "./content";

export const SPHERE_REWARD = { xp: 120, credits: 40 };
export const ENDINGS = [
  { id: "return", name: "Return", subtitle: "Carry the light", text: "You return to the first sky with a different question. Knowledge kept is a treasure; knowledge shared becomes a constellation. You choose to teach, to listen, and to help others find their own way." },
  { id: "remain", name: "Remain", subtitle: "Keep the Archive", text: "You stay where the seven paths meet. Not to guard a final answer, but to preserve the questions. The Archive remains open, and every new observer changes what it contains." },
  { id: "beyond", name: "Go beyond", subtitle: "Become the question", text: "You pass beyond the last gate. There is no map here, only the light of what you have learned. You leave certainty behind and choose a universe that can still surprise you." },
] as const;
export type Ending = (typeof ENDINGS)[number]["id"];

export function sphereAccess(id: string, xp: number, completed: readonly string[]) {
  const index = SPHERES.findIndex((s) => s.id === id);
  const sphere = SPHERES[index];
  if (!sphere) return { unlocked: false, done: false, missing: [], xpNeeded: 0 };
  const missing = SPHERES.slice(0, index).filter((s) => !completed.includes(s.id));
  return { unlocked: xp >= sphere.xp && missing.length === 0, done: completed.includes(id), missing, xpNeeded: Math.max(0, sphere.xp - xp) };
}
export function canPassSphere(id: string, answer: number, xp: number, completed: readonly string[]) {
  const sphere = SPHERES.find((s) => s.id === id);
  const access = sphereAccess(id, xp, completed);
  return !!sphere && access.unlocked && !access.done && answer === sphere.correct;
}
export function journeyComplete(completed: readonly string[]) {
  return SPHERES.every((s) => completed.includes(s.id));
}