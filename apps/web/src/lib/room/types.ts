import type { LockedDraw, Suit } from "@starguidance/tarot-domain";
import type { Chart } from "./schema";

export type Person = { name: string; self: boolean; chart: Chart | null };
export type Card = {
  id: string;
  name: string;
  front: string;
  suit: Suit | null;
  reversed: boolean;
};
export type Deck = { id: string; commitment: string };
export type Deal = { draw: LockedDraw; cards: Card[] };
export type Passage = { lines: string[]; focus: number[]; topic: string; question?: string };
export type Sitting = { person: Person; deal: Deal; turns: Passage[] };
