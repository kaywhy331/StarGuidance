"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Person, Deck, Sitting } from "@/lib/room/types";
import { Icon, Emblem } from "./icons";
import { Sheet, Guide, Details } from "./panels";
import { Introduction } from "./introduction";
import { Ritual, Conversation } from "./table";
import "./room.css";

type Panel = "guide" | "journal" | "menu" | "chart" | null;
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

export function ReadingRoom({ signedIn }: { signedIn: boolean }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [pending, begin] = useState<{ person: Person; deck: Deck } | null>(null);
  const [entries, setEntries] = useState<Sitting[]>([]);
  const [active, select] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const { sound, toggle, ring } = useAmbience();
  const current = entries.find((row) => row.deal.draw.id === active);
  const table = !!(pending || current);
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
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [active, pending]);
  function start() {
    select("");
    begin(null);
    setPanel(null);
  }
  const finish = useCallback((sitting: Sitting) => {
    setEntries((rows) => [sitting, ...rows]);
    select(sitting.deal.draw.id);
    begin(null);
  }, []);
  const nav = (
    <>
      <button onClick={() => setPanel("guide")}>How it works</button>
      {table ? (
        <button onClick={start}>New reading</button>
      ) : (
        <Link href={signedIn ? "/readings" : "/free-reading"}>Other spreads</Link>
      )}
      <button onClick={() => setPanel("journal")}>
        <Icon name="book" size={18} />
        My readings
      </button>
    </>
  );
  return (
    <main className={"oracle " + (table ? "tr-room" : "or-birth tr-intro")}>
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
        <button className="or-brand" onClick={start} aria-label="StarGuidance home">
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

      {pending ? (
        <Ritual
          key={pending.deck.id}
          person={pending.person}
          deck={pending.deck}
          finish={finish}
          ring={ring}
        />
      ) : current ? (
        <Conversation
          key={active}
          sitting={current}
          profile={() => setPanel("chart")}
          ring={ring}
          append={(turn) =>
            setEntries((rows) =>
              rows.map((row) =>
                row.deal.draw.id === active ? { ...row, turns: [...row.turns, turn] } : row,
              ),
            )
          }
        />
      ) : (
        <Introduction
          join={(person, deck) => {
            begin({ person, deck });
            ring();
          }}
        />
      )}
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
              chart: "Birth notes",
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
                  ? "Readings stay here until you refresh or leave the room. Choose a person to return to their spread."
                  : "Your first reading will appear here. It will stay until you refresh or leave the room."}
              </p>

              {entries.map((item) => (
                <button
                  key={item.deal.draw.id}
                  className="or-entry"
                  onClick={() => {
                    begin(null);
                    select(item.deal.draw.id);
                    setPanel(null);
                  }}
                >
                  <span>
                    {item.person.self ? "My reading" : item.person.name}
                    <small>
                      {new Date(item.deal.draw.lockedAt).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      · {item.turns.length - 1} questions
                    </small>
                  </span>
                  <Icon name="arrow" size={17} />
                </button>
              ))}
              {entries.length > 0 && (
                <button
                  className="or-link"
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
          {panel === "chart" && current?.person.chart && <Details chart={current.person.chart} />}
        </Sheet>
      )}
    </main>
  );
}
