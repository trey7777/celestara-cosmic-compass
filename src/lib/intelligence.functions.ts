import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askIntelligence } from "./intelligence.server";

const short = z.string().max(60);
const schema = z.object({
  question: z.string().trim().min(1).max(500),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2000) })).max(8),
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
  about: short.optional(),
  player: z.object({ callsign: short.optional(), xp: z.number().int().min(0).max(1e7), spheres: z.array(short).max(7), interests: z.array(short).max(12), mission: z.string().max(200).optional() }),
  pet: z.object({ name: short, species: short, level: z.number().int().min(1).max(60), stage: short, homeStar: short, stats: z.record(short, z.number().min(0).max(100)) }).optional(),
});

export const askCelestara = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => askIntelligence(data));
