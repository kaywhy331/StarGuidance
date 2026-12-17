import { useEffect, useRef, type ReactNode } from "react";

import type { Chart } from "@/lib/room/schema";
import { Icon } from "./icons";

export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = ref.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      className="or-dialog"
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <button type="button" aria-label="Close" onClick={close} className="or-close">
          <Icon name="close" />
        </button>
        <h2>{title}</h2>
        {children}
      </section>
    </dialog>
  );
}

export function Guide() {
  return (
    <div className="or-guide">
      <h3>01　Choose one person</h3>
      <p>
        Use a first name or nickname. Birth details can give me a little context about temperament.
        Only share someone else’s details with permission. You can leave them blank.
      </p>
      <h3>02　Shuffle and deal</h3>
      <p>
        Swipe across the deck or tap to shuffle. Make your cut, lay nine cards in three rows and
        turn them over. The cards are chosen independently of anything you’ve shared.
      </p>
      <h3>03　Let me look first</h3>
      <p>
        I’ll read the pattern in front of us, starting with what seems to be happening now. Then ask
        what’s on your mind. The cards I’m looking at will glow. Tap any card for a closer look.
      </p>
      <p>
        Come back to a spread under My readings or start a new one for another person. This private
        journal clears when you reload or leave the room.
      </p>
      <p>
        This local preview uses written interpretations for reflection. It cannot know someone’s
        private thoughts or promise an outcome.
      </p>
      <small>
        City data from{" "}
        <a rel="noreferrer" target="_blank" href="https://www.geonames.org/">
          GeoNames
        </a>{" "}
        (
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        ), formatted for search. Sky positions by Astronomy Engine.
      </small>
    </div>
  );
}

export function Details({ chart }: { chart: Chart }) {
  const { natal, ki, dream } = chart;
  return (
    <div className="or-guide">
      <p>
        These details can suggest tendencies. The same nine cards guide every answer. These
        calculations are experimental and haven’t been independently certified.
      </p>
      <h3>Numerology</h3>
      <p>
        Life Path {chart.path} · Birthday {chart.birthday} · Personal Year {chart.year}
      </p>
      {!!chart.nameNumbers.expression && (
        <p>
          Expression {chart.nameNumbers.expression} · Soul Urge {chart.nameNumbers.soul} ·
          Personality {chart.nameNumbers.personality}
        </p>
      )}
      <h3>Nine Star Ki</h3>
      <p>{ki.map((s) => s.number + " " + s.phase).join(" · ")}</p>
      <h3>Dreamspell</h3>
      <p>
        {dream.title} · Kin {dream.kin} · Tone {dream.tone}
      </p>
      {natal ? (
        <>
          <h3>Western astrology</h3>
          <p>
            Sun in {natal.signs.Sun} · Moon in {natal.signs.Moon} · {natal.signs.Ascendant} rising
          </p>
          <details>
            <summary>All placements</summary>
            <dl>
              {Object.entries(natal.signs).map(([name, sign]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{sign}</dd>
                </div>
              ))}
            </dl>
          </details>
          <h3>BaZi · Four Pillars</h3>
          <p>
            {natal.bazi.pillars.join(" · ")}
            <br />
            Day Master element · {natal.bazi.element}
          </p>
          <h3>Planetary angularity</h3>
          <p>
            {natal.nearest.planet} lies {natal.nearest.orb}° from the {natal.nearest.angle}.{" "}
            {natal.nearest.close
              ? "It falls within the 5° range used here."
              : "No planet is within 5° of an angle."}
          </p>
        </>
      ) : (
        <p>
          {chart.status === "ambiguous"
            ? "That local time occurred twice."
            : chart.status === "skipped"
              ? "A clock change skipped that time."
              : chart.status === "zone"
                ? "The time zone could not be verified."
                : "Time and city are needed for a full chart."}{" "}
          Only date and available name calculations were used.
        </p>
      )}
    </div>
  );
}
