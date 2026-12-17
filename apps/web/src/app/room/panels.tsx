import { useEffect, useRef, type ReactNode } from "react";
import { day, interpret } from "@/lib/room/interpret";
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
      <h3>01　Bring one question</h3>
      <p>
        Try “What would help me find work I enjoy?” or ask about someone close to you. I’ll focus on
        what you can notice and choose.
      </p>
      <h3>02　Cast your chart</h3>
      <p>
        Your birthday gives me your numerology, Nine Star Ki and Dreamspell signature. Add your
        local birth time and city for Western astrology, BaZi and planetary angularity. I’ll never
        guess a missing time.
      </p>
      <h3>03　Read the signs</h3>
      <p>
        I’ll bring those traditions together, suggest what to watch for in the coming weeks and
        offer a step you can take. Open “Your chart” to see how each method contributed.
      </p>
      <p>
        This preview uses calculated positions and written interpretations. It’s an invitation to
        reflect. No method can promise what will happen.
      </p>
      <p>
        Questions and birth details are processed locally. This room keeps readings in memory until
        you clear them, reload or leave. The separate tarot experience has its own{" "}
        <a href="/privacy">privacy notice</a>.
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

export const limitation = {
  incomplete:
    "I used your birthday only. A birth time and city are needed for the time-sensitive parts.",
  ambiguous: "The clock showed that time twice. I’ve left the time-sensitive parts out.",
  skipped:
    "That time was skipped by a clock change in this city. I’ve left the time-sensitive parts out.",
  zone: "I couldn’t verify the historical time zone. I used your birthday only.",
  complete: "",
};

export function Details({ chart, story }: { chart: Chart; story: ReturnType<typeof interpret> }) {
  const { natal, ki, dream } = chart;
  const n = natal?.nearest;
  return (
    <div className="or-guide">
      <p>
        These traditions use different conventions. The results below are experimental and haven’t
        been independently certified.
      </p>
      <h3>Numerology</h3>
      <p>
        Life Path {chart.path} · Birthday {chart.birthday} · Personal Year {chart.year}
      </p>
      {chart.nameNumbers.expression && (
        <p>
          Expression {chart.nameNumbers.expression} · Soul Urge {chart.nameNumbers.soul} ·
          Personality {chart.nameNumbers.personality}
        </p>
      )}
      <h3>Nine Star Ki</h3>
      <p>
        {ki.map((star) => star.number + " " + star.phase).join(" · ")}
        <br />
        Principal, character and energy stars, using fixed calendar boundaries.
      </p>
      <p>{story.rhythm}</p>
      <h3>Dreamspell</h3>
      <p>
        Kin {dream.kin} · Tone {dream.tone}
        <br />
        {story.prompt}
      </p>
      {natal && n ? (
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
            Year, month, day and hour, in local civil time with a midnight day boundary. Your Day
            Master is {natal.bazi.element}.
          </p>
          <p>{story.bazi}</p>
          <h3>Planetary angularity</h3>
          <p>
            {n.planet} is {n.orb}° from your {n.angle}.{" "}
            {n.close
              ? "It falls within the 5° range used in this reading."
              : "No planet falls within 5° of a chart angle, so I gave this no extra weight."}
          </p>
          <p>{story.sky}</p>
          <h3>Timing</h3>
          <p>{story.transit}</p>
          <p>
            The Moon next reaches its position in your birth chart on {day(natal.contacts.Moon)}.
            Use this as a moment to check in.
          </p>
        </>
      ) : (
        <p>{limitation[chart.status]}</p>
      )}
      <h3>Lunar phases</h3>
      <p>
        The next {chart.quarter.phase} falls on {day(chart.quarter.at)} in your current time zone.
      </p>
    </div>
  );
}
