import { useState, useEffect, type FormEvent } from "react";
import type { Chart, City } from "@/lib/room/schema";
import type { Person, Deck } from "@/lib/room/types";
import { post } from "./room-request";
import { Icon } from "./icons";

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

export function Introduction({ join }: { join: (person: Person, deck: Deck) => void }) {
  const [self, setSelf] = useState(false);
  const [alias, setAlias] = useState("");
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const [clock, setClock] = useState("");
  const [place, setPlace] = useState("");
  const [city, setCity] = useState<City | null>(null);
  const [allow, setAllow] = useState(false);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function choose(personal: boolean) {
    if (personal === self) return;
    setSelf(personal);
    setAlias("");
    setName("");
    setBirth("");
    setClock("");
    setPlace("");
    setCity(null);
    setAllow(false);
    setError("");
    setMore(false);
  }
  async function begin(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!self && !alias.trim()) {
      setError("A first name or nickname is enough.");
      return;
    }
    if (!self && birth && !allow) {
      setError("Please confirm permission or leave the birth details blank.");
      return;
    }
    if ((place.trim() || clock || name.trim()) && !birth) {
      setError("Add a birthday to use the extra details, or clear them to read with tarot alone.");
      setMore(true);
      return;
    }
    if (place.trim() && !city) {
      setError("Choose a city from the suggestions or clear the field.");
      setMore(true);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const chart = birth
        ? await post<Chart>({ action: "chart", birth, clock, city: city?.id ?? "", name })
        : null;
      const deck = await post<Deck>({ action: "prepare" });
      join({ self, name: alias.trim() || "Me", chart }, deck);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="or-stage">
      <div className="or-content">
        <form onSubmit={begin} autoComplete="off">
          <div className="or-kicker">
            <Icon name="star" size={15} />
            Nine-card tarot reading
            <i />
          </div>
          <h1>
            Who’s on <br />
            <em>your mind?</em>
          </h1>
          <p className="or-intro">
            Think of one person. You’ll shuffle and deal nine cards, then I’ll tell you what I see
            before you ask.
          </p>
          <fieldset disabled={busy}>
            <div className="tr-who" role="group" aria-label="Who is this reading for?">
              <button type="button" aria-pressed={!self} onClick={() => choose(false)}>
                Someone else
              </button>
              <button type="button" aria-pressed={self} onClick={() => choose(true)}>
                Myself
              </button>
            </div>
            <div className="or-row">
              <label>
                {self ? "Your name" : "Their name"}
                <input
                  placeholder={self ? "Optional" : "Name or nickname"}
                  autoComplete="off"
                  required={!self}
                  maxLength={40}
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                />
              </label>
              <label>
                {self ? "Your birthday" : "Their birthday"} <small>Optional</small>
                <input
                  type="date"
                  min="1900-01-01"
                  max={new Date().toISOString().slice(0, 10)}
                  value={birth}
                  onChange={(e) => {
                    setBirth(e.target.value);
                    setAllow(false);
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              aria-expanded={more}
              className="tr-more"
              onClick={() => setMore(!more)}
            >
              <span aria-hidden="true">{more ? "−" : "+"}</span>{" "}
              {more ? "Hide extra details" : "Add birth time, place or full birth name"}
            </button>
            <div className="tr-extra" hidden={!more}>
              <div className="or-row">
                <label>
                  Birth time
                  <input type="time" value={clock} onChange={(e) => setClock(e.target.value)} />
                </label>
                <label>
                  Full birth name
                  <input
                    maxLength={200}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="For numerology"
                  />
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
            </div>
            {!self && birth && (
              <label className="tr-consent">
                <input
                  type="checkbox"
                  required
                  checked={allow}
                  onChange={(e) => setAllow(e.target.checked)}
                />
                I have permission to use their birth details.
              </label>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="or-alert">
              {error}
            </p>
          )}
          <button className="or-gold" disabled={busy}>
            {busy ? "Preparing the deck…" : "Take a seat"}
            <Icon name="arrow" size={22} />
          </button>
          <p className="or-private">
            <Icon name="lock" size={15} />
            Birth details are optional and never change the cards.
          </p>
        </form>
      </div>
    </div>
  );
}
