import { beforeEach, describe, expect, it } from "vitest";
import { SPHERES } from "@/lib/content";
import { game } from "@/lib/game";
import { sphereAccess, journeyComplete } from "@/lib/sphere-progress";

describe("Seven Spheres journey", () => {
  beforeEach(() => { localStorage.clear(); game.reset(); });
  it.each([
    ["moon", 0], ["mercury", 150], ["venus", 400], ["sun", 900],
    ["mars", 1800], ["jupiter", 3200], ["saturn", 5000],
  ] as const)("%s retains its %i XP threshold", (id, xp) => {
    const index = SPHERES.findIndex((s) => s.id === id);
    const previous = SPHERES.slice(0, index).map((s) => s.id);
    expect(sphereAccess(id, xp, previous).unlocked).toBe(true);
    if (xp > 0) expect(sphereAccess(id, xp - 1, previous).unlocked).toBe(false);
  });
  it("requires every earlier gate, not just an equal number of completed gates", () => {
    expect(sphereAccess("saturn", 5000, ["moon", "mercury", "venus", "sun", "mars", "unknown"]).unlocked).toBe(false);
    expect(game.passSphere("saturn", 1)).toBe(false);
  });
  it("wrong answers award no XP or credits and leave the gate open", () => {
    expect(game.passSphere("moon", 0)).toBe(false);
    expect(game.get().xp).toBe(0);
    expect(game.get().credits).toBe(50);
    expect(game.get().spheres).toEqual([]);
  });
  it("awards 120 XP and 40 SC once per gate", () => {
    expect(game.passSphere("moon", 1)).toBe(true);
    expect(game.get().xp).toBe(120);
    expect(game.get().credits).toBe(90);
    expect(game.passSphere("moon", 1)).toBe(false);
    expect(game.get().xp).toBe(120);
    expect(game.get().credits).toBe(90);
  });
  it("rejects locked trials even if the answer is right", () => {
    expect(game.passSphere("mercury", 0)).toBe(false);
    expect(game.get().spheres).toEqual([]);
  });
  it("opens the finale only after all seven distinct gates", () => {
    expect(journeyComplete(["moon", "moon", "moon", "moon", "moon", "moon", "moon"])).toBe(false);
    expect(game.chooseEnding("return")).toBe(false);
    game.set({ xp: 5000 });
    for (const s of SPHERES) expect(game.passSphere(s.id, s.correct)).toBe(true);
    expect(journeyComplete(game.get().spheres)).toBe(true);
    expect(game.get().xp).toBe(5840);
    expect(game.chooseEnding("beyond")).toBe(true);
    expect(JSON.parse(localStorage.getItem("celestara-v1") ?? "{}").ending).toBe("beyond");
  });
});