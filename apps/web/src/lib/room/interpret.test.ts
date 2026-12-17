import { describe, expect, it } from "vitest";
import { interpret } from "./interpret";
import type { Chart } from "./schema";
const stamp = "2030-01-08T12:00:00Z";
const chart: Chart = {
  nameNumbers: { expression: null, soul: null, personality: null },
  path: 1,
  birthday: 5,
  year: 1,
  ki: [
    { number: 1, phase: "water" },
    { number: 6, phase: "metal" },
    { number: 9, phase: "fire" },
  ],
  dream: { kin: 237, tone: 3, title: "Red Electric Earth" },
  quarter: { phase: "Full Moon", at: stamp },
  status: "complete",
  natal: {
    signs: { Venus: "Aquarius", Midheaven: "Taurus" },
    nearest: { planet: "Mars", angle: "Descendant", orb: 1.6, close: true },
    bazi: { pillars: ["Geng Wu", "Geng Chen", "Geng Zi", "Gui Wei"], element: "Metal" },
    contacts: {
      Sun: stamp,
      Moon: stamp,
      Mercury: stamp,
      Venus: stamp,
      Mars: stamp,
      Saturn: stamp,
      Midheaven: "2030-01-19T12:00:00Z",
    },
  },
};
describe("Question-specific interpretations", () => {
  it("changes the focus and the timing without changing the chart", () => {
    const love = interpret("What’s next in my love life?", chart);
    const job = interpret("Will I get a promotion?", chart);
    expect(love.sky).toContain("Venus in Aquarius");
    expect(love.sky).toContain("Mars near your Descendant");
    expect(job.sky).toContain("Midheaven in Taurus");
    expect(job.transit).not.toEqual(love.transit);
    expect(love.paragraphs.join(" ")).toMatch(/Nine Star Ki.*BaZi.*Dreamspell/);
    expect(job.paragraphs.join(" ")).not.toContain("undefined");
  });
  it("answers a follow-up with the original focus", () => {
    const next = interpret("When should I ask?", chart, "Should I change jobs?");
    expect(next.title).toBe("A time to check in");
    expect(next.paragraphs.join(" ")).toContain("Midheaven");
  });
  it("does not invent chart points or an hour for date-only readings", () => {
    const result = interpret("Will I find love?", { ...chart, natal: null, status: "incomplete" });
    expect(result.sky).toBe("");
    expect(result.transit).toBe("");
    expect(result.paragraphs.join(" ")).toContain("Full Moon");
    expect(result.paragraphs.join(" ")).not.toMatch(/Venus|Mars|BaZi|undefined/);
  });
});
