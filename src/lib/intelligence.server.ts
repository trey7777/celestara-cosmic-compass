import { generateResponse, GatewayError, PaymentRequiredError, RateLimitError } from "@lovable.dev/ai-gateway";
import { MYTH_NOTES } from "./mythology";
import { skyBrief } from "./sky-brief";
import { SPHERES, rankFor } from "./content";
import { sphereAccess } from "./sphere-progress";
import { STARS, DEEP_SKY } from "./stars";

export type AskInput = {
  question: string; history: { role: "user" | "assistant"; text: string }[];
  lat?: number | undefined; lon?: number | undefined; about?: string | undefined;
  player: { callsign?: string | undefined; xp: number; spheres: string[]; interests: string[]; mission?: string | undefined };
  pet?: { name: string; species: string; level: number; stage: string; homeStar: string; stats: Record<string, number> } | undefined;
};
export type AskResult = { answer: string } | { error: string };

const RULES = `You are CELESTARA Intelligence, the guide inside a sky-exploration app. Answer the player's question briefly and warmly (under 170 words).
Use only the labelled sections that apply, each starting on its own line with exactly one of these labels, in this order:
ASTRONOMY: measured or calculated facts. For positions and visibility use ONLY the SKY DATA block. Never say an object is visible if it is marked BELOW HORIZON, and mention daylight or twilight when it hides an object. If there is no sky data, say location is off and give no current positions. Weather is unknown.
HISTORY & MYTH: what ancient sources actually say. Prefer the REFERENCE NOTES and name the culture or text. Say when traditions differ or evidence is thin.
INTERPRETATION: philosophical or symbolic readings, presented as readings, not facts.
CELESTARA FICTION: the game's invented story, spheres, gatekeepers, Archive and the player's companion.
Astrology is a historical and symbolic tradition, never a science: do not say birth dates or planets shape personality or fate.
For sphere trials, teach the idea behind the question instead of naming the correct option.
Plain text only: no markdown, no bullet symbols, no headings other than the labels. If the question is unrelated to the sky, its history or the game, say so in one sentence.`;

export function buildContext(input: AskInput, now: Date) {
  const { player, pet } = input;
  const rank = rankFor(player.xp);
  const next = SPHERES.find((s) => !player.spheres.includes(s.id));
  const access = next ? sphereAccess(next.id, player.xp, player.spheres) : null;
  const names = [...STARS, ...DEEP_SKY].map((o) => o.name);
  const q = input.question.toLowerCase();
  const focus = [...new Set([input.about, pet?.homeStar, ...names.filter((n) => q.includes(n.toLowerCase().split(" (")[0] ?? n))].filter((x): x is string => !!x))];
  const parts = [
    "SKY DATA:\n" + (input.lat != null && input.lon != null ? skyBrief(now, input.lat, input.lon, focus) : "No location shared, so no current positions are available."),
    `PLAYER: ${player.callsign ?? "unregistered explorer"}; rank ${rank.rank.name} with ${player.xp} XP${rank.next ? ` (${rank.next.xp - player.xp} XP to ${rank.next.name})` : ""}; spheres passed: ${player.spheres.join(", ") || "none"}; interests: ${player.interests.join(", ") || "not given"}.`,
    next && access ? `NEXT SPHERE: ${next.name} (${next.realm}). Needs ${next.xp} XP and every earlier sphere passed. ${access.unlocked ? "It is open now — pass its trial on the Spheres page." : `Still needed: ${access.xpNeeded} XP${access.missing.length ? ` and ${access.missing.map((m) => m.name).join(", ")}` : ""}.`} XP comes from identifying constellations and objects in Live Sky, target locks, reading Archive records and missions.` : "NEXT SPHERE: all seven are passed; the player can choose an ending on the Spheres page.",
    player.mission ? `CURRENT MISSION: ${player.mission}` : "",
    input.about ? `SELECTED OBJECT: ${input.about}` : "",
    pet ? `COMPANION (fiction): ${pet.name}, a level ${pet.level} ${pet.species} (${pet.stage}); stats ${Object.entries(pet.stats).map(([k, v]) => `${k} ${v}`).join(", ")}; its home star is the real star ${pet.homeStar}.` : "",
    "REFERENCE NOTES:\n" + Object.entries(MYTH_NOTES).map(([k, v]) => `${k}: ${v}`).join("\n"),
  ];
  return parts.filter(Boolean).join("\n\n");
}

export async function askIntelligence(input: AskInput): Promise<AskResult> {
  try {
    const res = await generateResponse({
      model: "openai/gpt-6.1-sol",
      instructions: `${RULES}\n\n${buildContext(input, new Date())}`,
      input: [
        ...input.history.map((m) => ({ role: m.role, content: m.text })),
        { role: "user" as const, content: input.question },
      ],
    });
    let answer = "";
    for (const item of res.output) if (item.type === "message") for (const c of item.content) if (c.type === "output_text") answer += c.text;
    return answer.trim() ? { answer: answer.trim() } : { error: "CELESTARA Intelligence returned no answer. Please ask again." };
  } catch (e) {
    console.error("intelligence failed", e instanceof GatewayError ? { code: e.code, status: e.httpStatus, ids: e.ids } : e);
    if (e instanceof PaymentRequiredError) return { error: "CELESTARA Intelligence is paused because the AI credits for this app have run out." };
    if (e instanceof RateLimitError) return { error: "Too many questions at once. Wait a moment, then ask again." };
    return { error: "CELESTARA Intelligence could not answer just now. Please try again." };
  }
}
