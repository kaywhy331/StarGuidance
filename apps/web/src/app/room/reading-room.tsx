"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { interpret } from "@/lib/room/interpret";
import type { Chart, City } from "@/lib/room/schema";
import { Icon, Emblem } from "./icons";
import { Sheet, Guide, Details, limitation } from "./panels";
import { Listen } from "./listen";
import "./room.css";

const topics = [
  ["love", "Love", "What’s ahead for my love life?"],
  ["work", "Career", "Is now a good time to change careers?"],
  ["money", "Money", "What could bring me more financial stability?"],
  ["path", "Life path", "What’s the next turning point on my path?"],
] as const;
type Entry = { question: string; chart: Chart; origin: string; created: number };
type Step = "question" | "birth" | "reveal" | "answer";
type Panel = "guide" | "journal" | "menu" | "chart" | null;

async function post<T>(data: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch("/api/room", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: signal ?? null,
  });
  if (!response.ok)
    throw Error(
      response.status === 422
        ? "Check your birth details and choose a city from the list."
        : "I couldn’t reach the reading room. Please try again.",
    );
  return response.json();
}

function chime(ctx: AudioContext, notes: number[]) {
  notes.forEach((frequency, index) => {
    const tone = ctx.createOscillator();
    const volume = ctx.createGain();
    const start = ctx.currentTime + index * 0.26;
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.036, start + 0.08);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 5);
    tone.connect(volume).connect(ctx.destination);
    tone.start(start);
    tone.stop(start + 5);
  });
}
function useAmbience() {
  const [sound, setSound] = useState(false);
  const ref = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!sound) return;
    const ctx = new AudioContext();
    ref.current = ctx;
    const play = () => chime(ctx, [293.66, 440, 587.33, 659.25]);
    play();
    const timer = window.setInterval(play, 17500);
    for (const hz of [110, 110.2, 164.81, 220.1]) {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.009, ctx.currentTime + 3);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
    }
    return () => {
      window.clearInterval(timer);
      ref.current = null;
      void ctx.close();
    };
  }, [sound]);
  return {
    sound,
    toggle: () => setSound(!sound),
    ring: () => {
      if (ref.current) chime(ref.current, [440, 554.37, 659.25]);
    },
  };
}

function CityField({
  value,
  city,
  onChange,
}: {
  value: string;
  city: City | null;
  onChange: (value: string, city: City | null) => void;
}) {
  const [choices, setChoices] = useState<City[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, select] = useState(-1);
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (value.trim().length < 2 || city || !open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      post<City[]>({ action: "cities", query: value.trim() }, controller.signal)
        .then((results) => {
          if (controller.signal.aborted) return;
          setChoices(results);
          setHint(results.length ? "" : "No match. Try a nearby city or leave blank.");
        })
        .catch(() => {
          if (!controller.signal.aborted) setHint("City search unavailable. Try again.");
        });
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, city, open]);
  function pick(c: City) {
    onChange(c.label, c);
    setOpen(false);
    setChoices([]);
    select(-1);
  }
  const show = open && !city && value.trim().length >= 2;
  return (
    <div className="or-city">
      <label htmlFor="or-place">
        Birth city / country <small>Optional</small>
      </label>
      <div className="or-place">
        <Icon name="pin" size={18} />
        <input
          id="or-place"
          placeholder="Search for a city"
          role="combobox"
          aria-autocomplete="list"
          aria-controls="or-options"
          aria-expanded={show}
          aria-activedescendant={choices[selected] ? "place" + selected : undefined}
          maxLength={100}
          autoComplete="off"
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={(e) => {
            onChange(e.target.value, null);
            setOpen(true);
            select(-1);
            setHint("Searching…");
            setChoices([]);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
            }
            if (!choices.length) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              const next =
                e.key === "ArrowDown"
                  ? (selected + 1) % choices.length
                  : selected <= 0
                    ? choices.length - 1
                    : selected - 1;
              select(next);
              document.getElementById("place" + next)?.scrollIntoView({ block: "nearest" });
            }
            if (e.key === "Enter" && show) {
              e.preventDefault();
              pick(choices[selected] ?? choices[0]!);
            }
          }}
        />
      </div>
      <ul id="or-options" role="listbox" aria-label="Birth cities" hidden={!show}>
        {choices.map((item, index) => (
          <li
            key={item.id}
            aria-selected={index === selected}
            role="option"
            id={"place" + index}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(item)}
          >
            {item.label}
          </li>
        ))}
        {hint && <li role="presentation">{hint}</li>}
      </ul>
    </div>
  );
}

export function ReadingRoom({ signedIn }: { signedIn: boolean }) {
  const [step, setStep] = useState<Step>("question");
  const [panel, setPanel] = useState<Panel>(null);
  const [question, ask] = useState("");
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const [clock, setClock] = useState("");
  const [place, setPlace] = useState("");
  const [city, setCity] = useState<City | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [current, setCurrent] = useState<Entry | null>(null);
  const [follow, setFollow] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const { sound, toggle, ring } = useAmbience();
  const area = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const story = current && interpret(current.question, current.chart, current.origin);
  const isReading = step === "answer";
  useEffect(() => {
    const sync = () => setExpanded(Boolean(document.fullscreenElement));
    const timer = window.setTimeout(() => setCanExpand(document.fullscreenEnabled), 0);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("fullscreenchange", sync);
    };
  }, []);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (step === "reveal") {
      const timeout = window.setTimeout(
        () => setStep("answer"),
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800,
      );
      return () => clearTimeout(timeout);
    }
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step, current]);
  function enter(next: Step) {
    setPanel(null);
    setError("");
    setStep(next);
    setFollow("");
  }
  function start() {
    resetBirth();
    ask("");
    setCurrent(null);
    enter("question");
  }
  function resetBirth() {
    setBirth("");
    setName("");
    setClock("");
    setPlace("");
    setCity(null);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const q = (isReading ? follow : question).trim();
    if (q.length < 3) {
      setError("Ask me a question first, or choose a topic for inspiration.");
      area.current?.focus();
      return;
    }
    setBusy(true);
    try {
      if (step !== "birth") {
        const result = await post<{ message: string }>({ action: "check", question: q });
        if (result.message) {
          setError(result.message);
          return;
        }
        if (step === "question") {
          ring();
          enter("birth");
          return;
        }
      }
      if (step === "birth" && place.trim() && !city) {
        setError("Choose a city from the suggestions or leave the field blank.");
        return;
      }
      const chart =
        isReading && current
          ? current.chart
          : await post<Chart>({ action: "chart", birth, clock, city: city?.id ?? "", name });
      const entry = {
        question: q,
        chart,
        created: Date.now(),
        origin: isReading && current ? current.origin : q,
      };
      setCurrent(entry);
      setEntries((prev) => [entry, ...prev]);
      resetBirth();
      ask("");
      ring();
      enter("reveal");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const nav = (
    <>
      <button onClick={() => setPanel("guide")}>How it works</button>
      <Link href={signedIn ? "/readings" : "/free-reading"}>Tarot reading</Link>
      <button onClick={() => setPanel("journal")}>
        <Icon name="book" size={18} />
        My readings
      </button>
    </>
  );
  const alert = error && (
    <p role="alert" className="or-alert">
      {error}
    </p>
  );
  return (
    <main className={"oracle or-" + step}>
      <div aria-hidden="true" className="or-scene">
        <div className="or-light" />
        <div className="or-dust">
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 61) % 101) + "%",
                top: ((i * 37) % 99) + "%",
                animationDelay: -i * 0.93 + "s",
              }}
            />
          ))}
        </div>
      </div>
      <header className="or-header">
        <button className="or-brand" disabled={busy} onClick={start} aria-label="StarGuidance home">
          <Emblem />
          StarGuidance
        </button>
        <nav aria-label="Reading room">{nav}</nav>
        <button
          className="or-sound"
          aria-pressed={sound}
          aria-label={sound ? "Sound on" : "Sound off"}
          onClick={toggle}
        >
          <Icon name={sound ? "sound" : "mute"} size={18} />
          <span>Sound {sound ? "on" : "off"}</span>
        </button>
        <button className="or-menu" aria-label="Open menu" onClick={() => setPanel("menu")}>
          <Icon name="menu" size={24} />
        </button>
      </header>
      <div className="or-stage">
        <div className="or-content" key={step}>
          {step === "question" && (
            <form onSubmit={submit}>
              <div className="or-kicker">
                <Icon name="star" size={15} /> A private reading <i />
              </div>
              <h1 tabIndex={-1} ref={heading}>
                What would you
                <br />
                <em>like to know?</em>
              </h1>
              <p className="or-intro">
                Ask me a question. I’ll look to your birth chart and the sky ahead for guidance.
              </p>
              <div className="or-questionbox">
                <textarea
                  aria-label="Your question"
                  ref={area}
                  value={question}
                  onChange={(e) => {
                    ask(e.target.value);
                    setError("");
                  }}
                  placeholder="Type your question here…"
                  maxLength={400}
                  rows={3}
                  disabled={busy}
                />
                <span>{question.length} / 400</span>
              </div>
              <div className="or-topics">
                {topics.map(([icon, label, q]) => (
                  <button
                    key={label}
                    disabled={busy}
                    type="button"
                    aria-pressed={question === q}
                    onClick={() => {
                      ask(q);
                      setError("");
                      area.current?.focus();
                    }}
                  >
                    <Icon name={icon} size={17} />
                    {label}
                  </button>
                ))}
              </div>
              {alert}
              <button type="submit" disabled={busy} className="or-gold">
                {busy ? "One moment…" : "Begin my reading"}
                <Icon name="arrow" size={22} />
              </button>
              <p className="or-private">
                <Icon name="lock" size={15} />
                Private by design <b>·</b> No account needed
              </p>
            </form>
          )}
          {step === "birth" && (
            <form onSubmit={submit} autoComplete="off">
              <button
                type="button"
                className="or-link"
                disabled={busy}
                onClick={() => enter("question")}
              >
                <Icon name="back" size={18} />
                Your question
              </button>
              <h1 tabIndex={-1} ref={heading}>
                Your <em>birth details</em>
              </h1>
              <p className="or-intro">
                Use the local time on your birth record. Your city helps me find your rising sign
                and chart angles. Leave either blank if you’re unsure.
              </p>
              <fieldset disabled={busy}>
                <label>
                  Full birth name <small>Optional</small>
                  <input
                    value={name}
                    maxLength={200}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="For name numerology"
                  />
                </label>
                <div className="or-row">
                  <label>
                    Date of birth <span aria-hidden="true">*</span>
                    <input
                      type="date"
                      required
                      min="1900-01-01"
                      max={new Date().toISOString().slice(0, 10)}
                      value={birth}
                      onChange={(e) => setBirth(e.target.value)}
                    />
                  </label>
                  <label>
                    Birth time <small>Optional</small>
                    <input type="time" value={clock} onChange={(e) => setClock(e.target.value)} />
                  </label>
                </div>
                <CityField
                  value={place}
                  city={city}
                  onChange={(v, c) => {
                    setPlace(v);
                    setCity(c);
                    setError("");
                  }}
                />
              </fieldset>
              {alert}
              <button type="submit" className="or-gold" disabled={busy}>
                {busy ? "Casting your chart…" : "Reveal my reading"}
                <Icon name="star" />
              </button>
              <p className="or-private">
                <Icon name="lock" size={15} />
                Your birth details aren’t saved.
              </p>
            </form>
          )}
          {step === "reveal" && (
            <div role="status" className="or-cast">
              <Emblem />
              <h1>
                Reading <em>your stars…</em>
              </h1>
              <button className="or-link" onClick={() => enter("answer")}>
                Skip animation
              </button>
            </div>
          )}
          {isReading && current && story && (
            <article>
              <div className="or-kicker">
                <Icon name="star" size={15} />
                Your reading
                <i />
              </div>
              <h1 tabIndex={-1} ref={heading}>
                {story.title}
              </h1>
              <blockquote>“{current.question}”</blockquote>
              {limitation[current.chart.status] && (
                <p className="or-limit">{limitation[current.chart.status]}</p>
              )}
              <div className="or-prose">
                {story.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="or-tools">
                <button onClick={() => setPanel("chart")}>
                  <Icon name="moon" size={17} />
                  Your chart
                </button>
                <Listen key={current.created} paragraphs={story.paragraphs} />
                <button onClick={start}>
                  New reading <Icon name="arrow" size={17} />
                </button>
              </div>
              <form className="or-follow" onSubmit={submit}>
                <input
                  disabled={busy}
                  value={follow}
                  aria-label="Follow-up question"
                  placeholder="Ask a follow-up question…"
                  maxLength={400}
                  onChange={(e) => {
                    setFollow(e.target.value);
                    setError("");
                  }}
                />
                <button disabled={busy} type="submit" aria-label="Ask follow-up">
                  <Icon name="arrow" />
                </button>
              </form>
              {alert}
              <p className="or-note">
                An experimental reading for reflection. Your choices shape what follows.
              </p>
            </article>
          )}
        </div>
      </div>
      {canExpand && (
        <button
          className="or-full"
          aria-label={expanded ? "Exit full screen" : "Full screen"}
          onClick={() => {
            const change = expanded
              ? document.exitFullscreen()
              : document.documentElement.requestFullscreen();
            void change.catch(() => setCanExpand(false));
          }}
        >
          <Icon name={expanded ? "collapse" : "full"} />
        </button>
      )}
      {panel && (
        <Sheet
          title={
            {
              menu: "Reading room",
              guide: "How it works",
              journal: "My readings",
              chart: "Your chart",
            }[panel]
          }
          close={() => setPanel(null)}
        >
          {panel === "guide" && <Guide />}
          {panel === "menu" && <nav className="or-links">{nav}</nav>}
          {panel === "journal" && (
            <div className="or-guide">
              <p>
                {entries.length
                  ? "Readings stay here until you refresh or leave the room."
                  : "Your first reading will appear here. It will stay until you refresh or leave the room."}
              </p>
              {entries.map((item) => (
                <button
                  className="or-entry"
                  key={item.created}
                  disabled={busy}
                  onClick={() => {
                    setCurrent(item);
                    resetBirth();
                    ask("");
                    enter("answer");
                  }}
                >
                  <span>{item.question}</span>
                  <Icon name="arrow" size={17} />
                </button>
              ))}
              {entries.length > 0 && (
                <button
                  className="or-link"
                  disabled={busy}
                  onClick={() => {
                    setEntries([]);
                    start();
                  }}
                >
                  Clear all readings
                </button>
              )}
            </div>
          )}
          {panel === "chart" && current && story && <Details chart={current.chart} story={story} />}
        </Sheet>
      )}
    </main>
  );
}
