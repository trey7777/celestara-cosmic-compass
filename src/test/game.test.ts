import { describe, it, expect, beforeEach } from "vitest";
import { game } from "@/lib/game";
import { rankFor } from "@/lib/content";
describe("progression", () => {
  beforeEach(() => { localStorage.clear(); game.reset(); });
  it("awards a discovery only once", () => {
    expect(game.award("con:Ori", "Constellation", "Orion", 25)).toBe(true);
    expect(game.award("con:Ori", "Constellation", "Orion", 25)).toBe(false);
    expect(game.get().xp).toBe(25);
  });
  it("Navigator starts at 150 XP", () => { expect(rankFor(149).rank?.name).toBe("Cadet"); expect(rankFor(150).rank?.name).toBe("Navigator"); });
  it("Keeper of the Archive at 5000 XP", () => { expect(rankFor(5000).rank?.name).toBe("Keeper of the Archive"); });
});
