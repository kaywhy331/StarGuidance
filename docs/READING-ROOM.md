# Private reading room

This local preview adds a question-led reading to StarGuidance. Visitors can ask about a decision, a relationship, work or another concern. The chart provides a way to reflect on what to do and when to check in. Its symbolism cannot establish facts about another person or guarantee an outcome.

## Run the preview

Use Node 24, Corepack and Python 3.12 with uv. From the repository root, run these setup commands once.

```sh
corepack pnpm install --frozen-lockfile
cd apps/profile-engine
uv venv --python 3.12 .venv
uv pip install -e ".[dev]" -r room/requirements.txt
cd ../..
corepack pnpm build
```

Start the compiled site with `node scripts/reading-room.mjs --built` and visit [the reading room](http://127.0.0.1:3288). For live development, omit `--built`. The launcher binds Next and the Python service to loopback on ports 3288 and 8873. Stop both with Ctrl+C. No AI provider, payment account or remote database is required.

The launcher explicitly selects the existing local runtime and sets `STARGUIDANCE_ROOM_PREVIEW=true`. The normal homepage remains in use outside that mode. The preview API returns 404 when the flag is off, the hosted runtime is detected or the local runtime is unauthorized. The production profile service does not mount these routes. Leave the certified component gates unchanged.

## Experience and data

1. Type a question or edit a suggested one. The existing StarGuidance safety classifier handles sensitive requests before the form appears.
2. Enter a birthday from 1900 onward. Full birth name, time and city are optional for this guest experience. Pick the city from local search results. Birth time is the clock time on the birth record. The service handles historical offsets. Repeated or skipped times, unresolved zones and missing details omit the natal calculations.
3. Read the interpretation and open **Your chart** to see the inputs behind it. The ambient soundtrack starts only on request. **Listen** appears when the browser advertises an English voice available on the device.
4. Ask a follow-up about timing, a next step or an alternative. The session reuses the calculated chart and the initial question as context. **My readings** reopens earlier answers. Clearing the list, leaving the room or reloading discards the in-memory journal. **Tarot reading** opens the separate existing experience.

The browser sends the question to a local preflight check and sends birth details separately to the local calculation service through Next. The service caches only the public city index. The response contains derived values, with no name, birth date, birth time or city ID. The guest room writes no profile or reading rows. No raw data enters the tarot draw, an AI prompt, product telemetry or a URL.

## Calculation conventions for preview v1

- The existing profile service modules provide Pythagorean numerology, fixed-boundary Nine Star Ki and Dreamspell. See [profile calculations](PROFILE-CALCULATIONS.md). Personal Year uses the current UTC year and the same component reduction as Life Path. The name numbers are shown only when supported.
- [GeoNames](https://www.geonames.org/) data via geonamescache 3.0.0 supplies city centers and IANA identifiers. The preview normalizes labels for search and uses the 5,000 population dataset. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the data. Python zoneinfo uses available system time zones or the pinned tzdata fallback. Small settlements and historical boundaries may need further verification.
- [Astronomy Engine](https://github.com/cosinekitty/astronomy/blob/master/source/python/README.md) 2.1.19 provides tropical geocentric longitudes and local horizon rotations. The Ascendant is the eastern horizon intersection and the Midheaven is the upper meridian intersection. Angularity here means ecliptic distance to the closest of four angles, with a 5° inclusion threshold. Geographic lines and house systems remain outside this preview.
- BaZi uses the Gregorian local civil day, midnight rollover and no equation-of-time correction. At 23:00 the hour stem uses the following day. The year begins at solar longitude 315° and solar months advance by 30°. The day count uses [7 January 2000](https://pillarwise.io/bazi-chart/2000/01/07) as a Jia Zi reference. Local checks cover this example and a solar-term crossing. These checks do not certify any system for production.
- The interpreter uses written rules for English topics, with a general reading when it finds no specific match. Personal Year selects an active or slower outlook. The topic selects a natal point. Life Path or Soul Urge, the relevant placement, close angles, the Ki phase and BaZi Day Master inform the interpretation. Dreamspell supplies a reflection prompt. The engine searches for the next lunar crossing of the selected point or gives the next quarter phase when natal timing is unavailable. Dates are shown in the browser’s current time zone. These are prompts for observation. They do not predict the date of an event.

The [original illustration](../apps/web/public/art/oracle-room.webp) was generated for this project with OpenAI image generation. The brief specified a candlelit reader with an illuminated glass sphere, violet velvet and a Gothic window, with negative space on the left. The WebP is 1672 × 941, SHA-256 `898798549729adb13a7adaddebd34f051402a147fbf80bcfcf29fc19ca6e91fb`. All ambient tones are synthesized in the browser.

## Verification

From the root, run `corepack pnpm lint`, `corepack pnpm typecheck`, `corepack pnpm test` and `corepack pnpm build`. In `apps/profile-engine` with the environment active, run `python -m pytest tests room`, `ruff check .` and `mypy .`. The explicit `room` argument includes the experimental chart tests. The ordinary service test run continues to use only the production dependencies.

With the compiled room running, use `corepack pnpm exec playwright install chromium` if needed and then `node apps/web/scripts/check-reading-room.mjs` from the root. You can point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at an existing headless Chromium executable. The script uses synthetic data and saves screenshots in the ignored `test-results` folder.

For a manual check, use 5 April 1990 at 14:32 in Los Angeles. Expect Leo rising and Mars near the Descendant. Changing the city to London gives a different closest planet even though the rising sign is the same. A New York birth at 01:30 on 3 November 2024 has two possible instants. Confirm the room shows a date-only reading with an explanation.

Before any public rollout, follow the reference, rights, expert review and activation requirements in [the calculation guide](PROFILE-CALCULATIONS.md). This local preview does not change the production service contracts or paid reports.
