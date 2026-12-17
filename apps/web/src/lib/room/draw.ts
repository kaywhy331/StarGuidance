import "server-only";
import { randomUUID } from "node:crypto";
import { DECK_VERSION, findSpread, tarotCards } from "@starguidance/tarot-content";
import {
  commitDrawServerSeed,
  createDrawServerSeed,
  finalizeCommittedDraw,
} from "@starguidance/tarot-domain";
import type { Deal } from "./types";

const spread = findSpread("nine-card-matrix")!;
type Ritual = { expires: number; commitment: string } & ({ seed: string } | { draw: Deal });
// Only this preview process holds the secret half of a pending shuffle. No
// identifying details or questions are accepted here. Expire unused sessions.
const rituals = new Map<string, Ritual>();
export function prepareDeck() {
  const now = Date.now();
  for (const [key, ritual] of rituals) if (ritual.expires < now) rituals.delete(key);
  while (rituals.size >= 256) rituals.delete(rituals.keys().next().value!);
  const id = randomUUID(),
    seed = createDrawServerSeed(),
    commitment = commitDrawServerSeed(seed);
  rituals.set(id, { seed, commitment, expires: now + 3600000 });
  return { id, commitment };
}
export function dealCards({
  id,
  nonce,
  cut,
  commitment,
}: {
  id: string;
  nonce: string;
  cut: number;
  commitment: string;
}): Deal | null {
  const entry = rituals.get(id);
  if (!entry || entry.expires < Date.now() || entry.commitment !== commitment) return null;
  if ("draw" in entry) return entry.draw;
  const draw = finalizeCommittedDraw({
    cards: tarotCards,
    deckVersion: DECK_VERSION,
    spread,
    sessionId: id,
    serverSeed: entry.seed,
    serverSeedCommitment: entry.commitment,
    clientNonce: nonce,
    cutIndex: cut,
    reversalMode: "reversals_enabled",
  });
  const cards = draw.assignments.map((a) => {
    const card = tarotCards.find((c) => c.id === a.cardId)!;
    return {
      id: card.id,
      name: card.name,
      front: card.artwork.frontAsset,
      suit: card.suit,
      reversed: a.orientation === "reversed",
    };
  });
  const result = { draw, cards };
  rituals.set(id, { draw: result, expires: entry.expires, commitment });
  return result;
}
