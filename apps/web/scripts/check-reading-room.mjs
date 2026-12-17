import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {},
);
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.screenshot({ path: "test-results/" + name + ".png", fullPage: true });
  };
  const violations = async () => {
    const r = await new AxeBuilder({ page }).analyze();
    assert.deepEqual(
      r.violations.map((v) => [v.id, v.nodes[0].target]),
      [],
    );
  };
  await page.goto("http://127.0.0.1:3288", { waitUntil: "networkidle" });
  const capture = async (name) => {
    await shot(name + "-desktop");
    await page.setViewportSize({ width: 390, height: 844 });
    await shot(name + "-mobile");
    assert.equal(await page.evaluate(() => document.body.scrollWidth <= window.innerWidth), true);
    await page.setViewportSize({ width: 1440, height: 900 });
  };
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const label = (name) => page.getByLabel(name);
  const go = async (name) => btn(name).click();
  const visible = async (text) => page.getByText(text, { exact: true }).first().waitFor();
  const cards = () =>
    page
      .locator("button.tr-card.tr-up")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
  const ask = async (q) => {
    await page.locator("#tr-ask").fill(q);
    await go("Ask question");
    await visible("“" + q + "”");
  };
  await capture("question");
  await violations();
  await go("How it works");
  await page.keyboard.press("Escape");
  await go("Sound off");
  await go("Sound on");
  await label("Their name").fill("Jamie");
  await label("Their birthday").fill("1990-04-05");
  await go("Add birth time, place or full birth name");
  await label("Birth time").fill("14:32");
  await label("Full birth name").fill("Jamie Example");
  await label("Birth city").fill("Los Angeles");
  await page.getByRole("option").first().click();
  await page.getByRole("checkbox").check();
  await capture("birth");
  await violations();
  await go("Take a seat");
  await btn("Shuffle the deck").waitFor();
  await capture("shuffle");
  await violations();
  await go("Shuffle by hand");
  await go("Shuffle again");
  await label("Cut the deck").press("ArrowRight");
  assert.equal(await label("Cut the deck").inputValue(), "40");
  await go("Deal one at a time");
  await go("Deal next card");
  assert.equal(await page.locator("button.tr-card").count(), 2);
  await go("Deal the rest");
  await go("Turn card 1");
  assert.equal((await cards()).length, 1);
  assert.equal(await page.locator("#tr-ask").count(), 0);
  await go("Reveal remaining cards");
  await visible("What I notice first");
  await capture("answer");
  await violations();
  const original = await cards();
  assert.equal(new Set(original).size, 9);
  assert.equal(await page.locator(".tr-focus").count(), 2);
  await page.locator(".tr-up").first().click();
  await page.locator(".tr-zoom").waitFor();
  await page.keyboard.press("Escape");
  await go("Birth notes");
  await visible("Planetary angularity");
  assert.match(await page.locator("dialog").innerText(), /Sun in Aries/);
  await violations();
  await page.keyboard.press("Escape");
  await ask("Will they contact me again?");
  await capture("conversation");
  await ask("Why do you say that?");
  assert.deepEqual(await cards(), original);
  await go("Previous answer");
  await visible("“Will they contact me again?”");
  await go("Next answer");
  await page.locator("#tr-ask").fill("Will I win the lottery?");
  await go("Ask question");
  await page.locator("main [role=alert]").filter({ hasText: "qualified adviser" }).waitFor();
  assert.deepEqual(await cards(), original);
  await page.setViewportSize({ width: 390, height: 844 });
  await go("Open menu");
  await go("New reading");
  await go("Myself");
  await go("Take a seat");
  await go("Shuffle the deck");
  await go("Deal nine cards");
  await go("Reveal all nine");
  await visible("What I notice first");
  assert.equal(await btn("Birth notes").count(), 0);
  await ask("Will I get the job?");
  await violations();
  await go("Open menu");
  await go("My readings");
  await page.locator("button.or-entry").filter({ hasText: "Jamie" }).click();
  await visible("“Why do you say that?”");
  assert.deepEqual(await cards(), original);
  await go("Open menu");
  await go("My readings");
  await go("Clear all readings");
  await go("Open menu");
  await go("My readings");
  assert.equal(await page.locator(".or-entry").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Desktop and mobile tarot, birth context, card continuity, follow-ups, journal and accessibility passed.",
  );
} finally {
  await browser.close();
}
