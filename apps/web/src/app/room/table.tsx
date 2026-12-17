import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Icon } from "./icons";
import { Sheet } from "./panels";
import { Listen } from "./listen";
import { post } from "./room-request";
import { answer, firstLook } from "@/lib/room/interpret";
import type { Card, Deck, Deal, Person, Passage, Sitting } from "@/lib/room/types";

function reduced() {
  return (
    document.documentElement.dataset.motion === "reduced" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const slots = Array.from({ length: 9 }, (_, i) => i);

function fanStyle(i: number, cut: number, ready: boolean) {
  const side = i < (cut / 78) * 17 ? -1 : 1;
  return {
    "--i": i,
    "--angle": (i - 8) * 6.4 + (ready ? side * 3 : 0) + "deg",
    "--side": i % 2 ? 1 : -1,
    "--split": ready ? side : 0,
  } as CSSProperties;
}
export function Reader({ person }: { person: Person }) {
  return (
    <div className="tr-reader">
      <i aria-hidden="true" />
      <div className="or-kicker">
        Nine-card reading <span>For {person.self ? "you" : person.name}</span>
      </div>
    </div>
  );
}
function faceStyle(c: Card) {
  return {
    backgroundImage: "url(" + c.front + ")",
    transform: "rotate(" + (c.reversed ? 180 : 0) + "deg)",
  };
}
function caption(c: Card) {
  return c.name + (c.reversed ? ", reversed" : "");
}
function Matrix({
  cards,
  placed,
  up,
  advance,
  focus = [],
}: {
  cards: Card[];
  placed: number;
  up: number;
  advance?: () => void;
  focus?: number[];
}) {
  const [large, zoom] = useState<Card | null>(null);
  return (
    <div className="tr-grid" role="group" aria-label="Nine-card spread">
      {slots.map((i) => {
        const c = cards[i]!;
        const turned = i < up;
        const next = i === up && placed === 9 && advance;
        const title = turned
          ? caption(c)
          : next
            ? "Turn card " + (i + 1)
            : "Card " + (i + 1) + " face down";
        return (
          <div className="tr-slot" key={i}>
            {i < placed ? (
              <button
                type="button"
                className={
                  "tr-card" +
                  (turned ? " tr-up" : "") +
                  (next ? " tr-next" : "") +
                  (focus.includes(i) ? " tr-focus" : "")
                }
                aria-label={title}
                disabled={!turned && !next}
                onClick={() => (turned ? zoom(c) : advance?.())}
                title={title}
              >
                <span className="tr-flipper">
                  <i className="tr-back" />
                  <i className="tr-face">
                    <span style={faceStyle(c)} />
                  </i>
                </span>
              </button>
            ) : (
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            )}
          </div>
        );
      })}
      {large && (
        <Sheet title={caption(large)} close={() => zoom(null)}>
          <div className="tr-zoom" style={faceStyle(large)} />
        </Sheet>
      )}
    </div>
  );
}

export function Ritual({
  person,
  deck,
  ring,
  finish,
}: {
  person: Person;
  deck: Deck;
  ring: () => void;
  finish: (reading: Sitting) => void;
}) {
  const [nonce, setNonce] = useState("");
  const [cut, setCut] = useState(39);
  const [mixing, setMixing] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [deal, setDeal] = useState<Deal | null>(null);
  const [placed, place] = useState(0);
  const [up, turn] = useState(0);
  const [auto, setAuto] = useState(false);
  const [all, setAll] = useState(false);
  const down = useRef<number | null>(null);
  const mixTimeout = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(mixTimeout.current), []);
  function shuffle() {
    if (mixing || pending || deal) return;
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    setNonce(
      btoa(String.fromCharCode(...bytes))
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replace(/=+$/, ""),
    );
    setMixing(true);
    ring();
    mixTimeout.current = window.setTimeout(() => setMixing(false), reduced() ? 10 : 1250);
  }
  async function give(allCards: boolean) {
    if (pending || mixing || placed === 9 || auto) return;
    setError("");
    setPending(true);
    try {
      if (!deal) setDeal(await post<Deal>({ action: "deal", ...deck, nonce, cut }));
      place((n) => n + 1);
      setAuto(allCards);
      ring();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try dealing again.");
    } finally {
      setPending(false);
    }
  }
  useEffect(() => {
    if (!deal) return;
    const quick = reduced();
    if (auto && placed < 9) {
      const id = window.setTimeout(() => place(quick ? 9 : placed + 1), quick ? 0 : 195);
      return () => window.clearTimeout(id);
    }
    if (all && up < 9) {
      const id = window.setTimeout(() => turn(quick ? 9 : up + 1), quick ? 0 : 220);
      return () => window.clearTimeout(id);
    }
    if (up === 9) {
      const id = window.setTimeout(
        () => finish({ person, deal, turns: [firstLook(person, deal.cards)] }),
        quick ? 0 : 680,
      );
      return () => window.clearTimeout(id);
    }
  }, [auto, placed, up, all, deal, finish, person]);
  const manual = placed > 0 && !auto;
  return (
    <div className="tr-table">
      <div className="tr-surface">
        {!deal ? (
          <button
            type="button"
            disabled={mixing || pending}
            className={"tr-fan" + (mixing ? " tr-mix" : "")}
            aria-label="Shuffle by hand"
            onClick={shuffle}
            onPointerDown={(e) => {
              down.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (down.current !== null && Math.abs(e.clientX - down.current) > 36) {
                down.current = null;
                shuffle();
              }
            }}
            onPointerUp={() => {
              down.current = null;
            }}
            onPointerCancel={() => {
              down.current = null;
            }}
          >
            {Array.from({ length: 17 }, (_, i) => (
              <span aria-hidden="true" key={i} style={fanStyle(i, cut, !!nonce)}>
                <i className="tr-back" />
              </span>
            ))}
          </button>
        ) : (
          <Matrix
            cards={deal.cards}
            placed={placed}
            up={up}
            {...(!all && up < 9
              ? {
                  advance: () => {
                    turn(up + 1);
                    ring();
                  },
                }
              : {})}
          />
        )}
      </div>
      <section className="tr-side">
        <Reader person={person} />
        {!deal ? (
          <>
            <h1>{!nonce ? "Take the deck." : mixing ? "Shuffling…" : "Make your cut."}</h1>
            {!nonce || mixing ? (
              <p>
                Hold {person.self ? "your situation" : person.name} in mind. Run your finger across
                the cards or tap the deck to shuffle.
              </p>
            ) : (
              <>
                <p>Cut wherever feels right. You can shuffle again before you deal.</p>
                <label className="tr-cut">
                  Cut the deck <span>{cut} / 78</span>
                  <input
                    aria-label="Cut the deck"
                    type="range"
                    min="1"
                    max="77"
                    value={cut}
                    onChange={(e) => setCut(Number(e.target.value))}
                  />
                </label>
              </>
            )}
            {!nonce || mixing ? (
              <button className="or-gold" onClick={shuffle} disabled={mixing}>
                {mixing ? "Shuffling…" : "Shuffle the deck"} <Icon name="star" size={17} />
              </button>
            ) : (
              <>
                <button className="or-gold" disabled={pending} onClick={() => give(true)}>
                  Deal nine cards <Icon name="arrow" />
                </button>
                <div className="tr-actions">
                  <button onClick={() => give(false)} disabled={pending}>
                    Deal one at a time
                  </button>
                  <button disabled={pending} onClick={shuffle}>
                    Shuffle again
                  </button>
                </div>
              </>
            )}
          </>
        ) : placed < 9 ? (
          <>
            <h1>Lay out the cards.</h1>
            <p role="status">{placed} of 9 cards on the table.</p>
            {manual && (
              <button className="or-gold" onClick={() => give(false)}>
                Deal next card <Icon name="arrow" />
              </button>
            )}
            <button className="tr-quiet" onClick={() => place(9)}>
              {manual ? "Deal the rest" : "Skip animation"}
            </button>
          </>
        ) : (
          <>
            <h1>{up === 9 ? "Let me look…" : "Turn them over."}</h1>
            <p role="status">
              {up} of 9 revealed.{" "}
              {up === 0
                ? "Turn over each card, or reveal them together. I’ll read the whole spread first."
                : ""}
            </p>
            {up < 9 && (
              <button
                className="or-gold"
                onClick={() => {
                  if (all) {
                    turn(9);
                  } else {
                    setAll(true);
                    ring();
                  }
                }}
              >
                {all ? "Skip animation" : up ? "Reveal remaining cards" : "Reveal all nine"}{" "}
                <Icon name="star" size={17} />
              </button>
            )}
          </>
        )}
        {error && (
          <p className="or-alert" role="alert">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}

export function Conversation({
  sitting,
  append,
  ring,
  profile,
}: {
  sitting: Sitting;
  append: (passage: Passage) => void;
  ring: () => void;
  profile: () => void;
}) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(sitting.turns.length - 1);
  const { turns, person } = sitting;
  const passage = turns[index]!;
  const reading = useRef<HTMLElement>(null);
  useEffect(() => {
    if (index > 0 && reading.current && reading.current.getBoundingClientRect().top < 0)
      reading.current.scrollIntoView({
        block: "start",
        behavior: reduced() ? "instant" : "smooth",
      });
  }, [index]);
  async function ask(event: FormEvent) {
    event.preventDefault();
    const question = query.trim();
    if (busy || question.length < 3) {
      setError("Ask me a little more about what’s on your mind.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { message, privateClaim } = await post<{ message: string; privateClaim?: boolean }>({
        action: "check",
        question,
      });
      if (message) {
        setError(message);
        return;
      }
      const next = answer({ ...sitting, turns: turns.slice(0, index + 1) }, question, privateClaim);
      append(next);
      setIndex(turns.length);
      setQuery("");
      ring();
    } catch {
      setError("I couldn’t read that question. Your cards are still here. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="tr-table tr-talk">
      <div className="tr-surface">
        <Matrix cards={sitting.deal.cards} placed={9} up={9} focus={passage.focus} />
      </div>
      <section ref={reading} className="tr-side">
        <Reader person={person} />
        <div aria-live="polite" aria-atomic="true" className="tr-prose" key={index}>
          {passage.question ? (
            <h1 className="tr-quoted">“{passage.question}”</h1>
          ) : (
            <h1>What I notice first</h1>
          )}
          {passage.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="tr-actions">
          <Listen key={index} paragraphs={passage.lines} />
          {person.chart && (
            <button onClick={profile}>
              <Icon name="moon" size={15} />
              Birth notes
            </button>
          )}
          {turns.length > 1 && (
            <div className="tr-pager">
              <button
                aria-label="Previous answer"
                disabled={busy || index === 0}
                onClick={() => setIndex(index - 1)}
              >
                <Icon name="back" size={16} />
              </button>
              {index + 1} / {turns.length}
              <button
                aria-label="Next answer"
                disabled={busy || index === turns.length - 1}
                onClick={() => setIndex(index + 1)}
              >
                <Icon name="arrow" size={16} />
              </button>
            </div>
          )}
        </div>
        <form className="or-follow" onSubmit={ask}>
          <label htmlFor="tr-ask">
            {index === 0
              ? "Now, what would you like to ask" +
                (person.self ? "?" : " about " + person.name + "?")
              : "What else is on your mind?"}
          </label>
          <div>
            <input
              id="tr-ask"
              autoComplete="off"
              placeholder={index ? "Ask a follow-up…" : "Ask your question…"}
              disabled={busy}
              value={query}
              maxLength={400}
              onChange={(e) => {
                setQuery(e.target.value);
                setError("");
              }}
            />
            <button disabled={busy} aria-label="Ask question">
              <Icon name="arrow" />
            </button>
          </div>
          {error && (
            <p role="alert" className="or-alert">
              {error}
            </p>
          )}
        </form>
        <small>The same nine cards stay with us throughout this reading.</small>
      </section>
    </div>
  );
}
