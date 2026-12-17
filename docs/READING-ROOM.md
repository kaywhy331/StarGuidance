# Private reading room

In this local preview the visitor chooses one person, handles the deck and hears the reader’s first impression before asking a question. The same nine cards guide the whole conversation. A birthday is optional. This is a symbolic reading for reflection. It cannot establish someone’s private thoughts or guarantee an outcome.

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

1. Choose **Someone else** or **Myself**. A first name or nickname is enough for a reading about someone else. Only share their birth details with permission. A birthday from 1900 onward enables the date-based systems. Birth name, local time and city are optional. Pick the city from the search results. Unresolved, repeated or skipped local times omit the natal calculations.
2. Select **Take a seat**. Tap or swipe the deck to shuffle. Shuffle again if you like. Move the slider to cut the deck. Deal by hand or all at once and turn over nine cards in three rows. Open a face-up card to see the illustration at full size.
3. Read **What I notice first**. The reader starts in the middle row, looks for a repeated suit or a change from the earlier row, and gives a short impression of the person’s current situation. The cards in focus glow. Ambient sound is optional. **Listen** uses an English voice when the browser provides one locally.
4. Ask a question, then try a follow-up such as “Why do you say that?” or “What should I do?” Use the arrows to look back. **Birth notes** shows the supporting calculations when provided. **New reading** opens a separate sitting for another person. **My readings** restores each person’s original spread, orientations and answers until you clear the list, reload or leave.

## Draw and privacy

The local Next server commits a fresh seed before the first shuffle. The visitor’s last shuffle supplies a browser nonce. The first deal combines it with the chosen cut and the server seed through the existing committed draw in the tarot domain. This uses the 78-card deck, the nine-card matrix and reversals. Repeating that deal returns the original result, even with a changed cut. The local server caps this anonymous, in-memory draw cache at 256 entries and expires entries after an hour. Restarting the process also clears it. A displayed reading continues in the browser without consulting the cache.

Only the anonymous commitment and shuffle parameters enter the deal endpoint. The browser separately sends a question to the local safety check and any supplied birth details to the local Python calculation service through Next. The nickname stays in the browser. The chart response omits name, birth date, local time and city ID. This room writes no profile or reading rows and sends no content to an external model, product telemetry or a geocoder.

## How the reader responds

The preview uses hand-written English rules. Each upright and reversed card has a short interpretation and a directional value. The question selects a pair of positions. Those cards carry extra weight alongside the present or future row. The result selects a conditional answer and a brief explanation of the combination. Follow-ups can use the previous topic. Unrecognized questions can receive a general answer. The rules cannot understand all phrasing, and similar questions may repeat.

Birth information only supplies secondary context. When at least two available profile signals fit the reading, a single observation about temperament may appear. These associations are editorial choices. For a timing question, a lunar crossing or phase can suggest a day for reflection. The calculation does not establish when an event will happen.

## Calculation conventions

- The existing profile service modules provide Pythagorean numerology, fixed-boundary Nine Star Ki and Dreamspell. See [profile calculations](PROFILE-CALCULATIONS.md). Personal Year uses the current UTC year and the same component reduction as Life Path. The name numbers are shown only when supported.
- [GeoNames](https://www.geonames.org/) data via geonamescache 3.0.0 supplies city centers and IANA identifiers. The preview normalizes labels for search and uses the 5,000 population dataset. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the data. Python zoneinfo uses available system time zones or the pinned tzdata fallback. Small settlements and historical boundaries may need further verification.
- [Astronomy Engine](https://github.com/cosinekitty/astronomy/blob/master/source/python/README.md) 2.1.19 provides tropical geocentric longitudes and local horizon rotations. The Ascendant is the eastern horizon intersection and the Midheaven is the upper meridian intersection. Angularity here means ecliptic distance to the closest of four angles, with a 5° inclusion threshold. Geographic lines and house systems remain outside this preview.
- BaZi uses the Gregorian local civil day, midnight rollover and no equation-of-time correction. At 23:00 the hour stem uses the following day. The year begins at solar longitude 315° and solar months advance by 30°. The day count uses [7 January 2000](https://pillarwise.io/bazi-chart/2000/01/07) as a Jia Zi reference. Local checks cover this example and a solar-term crossing. These checks do not certify any system for production.

The [reader](../apps/web/public/art/room-reader.webp) and [table](../apps/web/public/art/room-table.webp) were generated for this project with OpenAI image generation. The illustrations use candlelight, dark velvet and an astrological dial. The playable deck uses the project’s existing card art. Ambient tones are synthesized in the browser.

## Verification

From the root, run `corepack pnpm lint`, `corepack pnpm typecheck`, `corepack pnpm test` and `corepack pnpm build`. In `apps/profile-engine` with the environment active, run `python -m pytest tests room`, `ruff check .` and `mypy .`. The explicit `room` argument includes the experimental chart tests. The ordinary service test run continues to use only the production dependencies.

With the compiled room running, use `corepack pnpm exec playwright install chromium` if needed and then `node apps/web/scripts/check-reading-room.mjs` from the root. You can point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at an existing headless Chromium executable. The script uses synthetic data and saves screenshots in the ignored `test-results` folder.

For a manual check, use 5 April 1990 at 14:32 in Los Angeles. Expect Leo rising and Mars near the Descendant. Changing the city to London gives a different closest planet even though the rising sign is the same. A New York birth at 01:30 on 3 November 2024 has two possible instants. Confirm the room shows a date-only reading with an explanation.

Before any public rollout, follow the reference, rights, expert review and activation requirements in [the calculation guide](PROFILE-CALCULATIONS.md). This local preview does not change the production service contracts or paid reports.
