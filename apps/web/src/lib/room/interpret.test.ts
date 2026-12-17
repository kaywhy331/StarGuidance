import { describe, it, expect } from "vitest";
import { tarotCards } from "@starguidance/tarot-content";
import { dealCards, prepareDeck } from "./draw";
import { answer, firstLook } from "./interpret";
import { signal } from "./signals";
import type { Card, Person } from "./types";
const person: Person = { name: "Ari", self: false, chart: null };
const params = { ...prepareDeck(), nonce: "A".repeat(43), cut: 17 };
const deal = dealCards(params)!;
const opening = firstLook(person, deal.cards);
const session = { person, deal, turns: [opening] };
describe("Nine cards for one person", () => {
  it.each([
    ["Will my ex call me again?", "contact"],
    ["Will my ex and I get back together?", "return"],
    ["Is she seeing someone else?", "other"],
    ["Should I move on?", "leave"],
    ["Will he text me back?", "reply"],
    ["Does he care about me?", "feelings"],
  ])("listens to the intent of %s", (question, topic) => {
    expect(answer(session, question).topic).toBe(topic);
  });
  it("grounds a question about private feelings in something observable", () => {
    const result = answer(session, "Does she secretly love me?", true);
    expect(result.lines[0]).toContain("thoughts");
    expect(result.lines.at(-1)).toContain("Notice");
  });
  it("bases the outlook on the spread and keeps any birth context secondary", () => {
    const deck = tarotCards.map(({ id, suit, name }): Card => ({
      id,
      suit,
      name,
      front: "",
      reversed: false,
    }));
    const query = "Will they call me?";
    const positive = deck.filter((c) => signal(c).direction > 0).slice(0, 9);
    const negative = deck.filter((c) => signal(c).direction < 0).slice(0, 9);
    const reading = { ...session, deal: { ...deal, cards: positive } };
    const day = "2000-01-01T12:00Z";
    const star = { number: 9, phase: "fire" as const };
    const context: Person = {
      ...person,
      chart: {
        path: 1,
        birthday: 1,
        year: 1,
        ki: [star, star, star],
        dream: { title: "Test", kin: 1, tone: 1 },
        quarter: { phase: "New Moon", at: day },
        status: "incomplete",
        natal: null,
        nameNumbers: { soul: null, expression: null, personality: null },
      },
    };
    const without = answer(reading, query);
    const withBirth = answer({ ...reading, person: context }, query);
    expect(withBirth.lines.slice(0, 2)).toEqual(without.lines);
    expect(withBirth.lines.at(-1)).toContain("birth details");
    expect(answer({ ...session, deal: { ...deal, cards: negative } }, query).lines[0]).not.toEqual(
      without.lines[0],
    );
  });
  it("locks a real nine-card draw, including orientation, on the first deal", () => {
    expect(new Set(deal.cards.map((c) => c.id)).size).toBe(9);
    expect(dealCards({ ...params, cut: 45 })).toEqual(deal);
    expect(dealCards({ ...params, commitment: "x" })).toBeNull();
    expect(dealCards({ ...params, id: prepareDeck().id })).toBeNull();
  });
  it("has a signal for all 78 cards and both orientations", () => {
    expect(tarotCards.length).toBe(78);
    for (const { id, name, suit } of tarotCards) {
      const card: Card = { id, name, suit, front: "", reversed: false };
      expect(signal(card).image.length).toBeGreaterThan(4);
      expect(signal(card).image).not.toBe(signal({ ...card, reversed: true }).image);
    }
  });
  it("reads the present before hearing a question", () => {
    expect(opening.lines.join(" ")).toContain("Ari");
    expect(opening.focus).toContain(4);
    expect(opening.focus.every((i) => i >= 3 && i <= 5)).toBe(true);
    expect(opening.question).toBeUndefined();
  });
  it("keeps context for a follow-up and allows a new subject on the same cards", () => {
    const q = answer(session, "Will they contact me again?");
    expect(q.topic).toBe("contact");
    const next = { ...session, turns: [opening, q] };
    expect(answer(next, "How soon?").topic).toBe("contact");
    expect(answer(next, "How soon?").focus).not.toEqual(q.focus);
    expect(answer(next, "How is their career going?").focus).not.toEqual(q.focus);
    expect(answer(next, "Why do you say that?").focus).not.toEqual(q.focus);
    expect(answer(next, "How is their career going?").topic).toBe("work");
    const pat = answer(
      { ...session, person: { ...person, name: "Pat" } },
      "Will they contact me again?",
    );
    expect(pat.lines[0]).toContain("Pat");
    expect(pat.lines[0]!.replace("Pat", "Ari")).toBe(q.lines[0]);
    expect(pat.focus).toEqual(q.focus);
    expect(dealCards(params)).toEqual(deal);
  });
});
