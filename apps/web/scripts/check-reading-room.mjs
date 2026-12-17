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
  const capture = async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await shot("oracle-desktop");
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("oracle-mobile");
    await page.setViewportSize({ width: 1440, height: 900 });
  };
  await capture();

  await violations();
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const label = (name) => page.getByLabel(name);
  const go = async (name) => btn(name).click();
  const visible = async (text) => page.getByText(text, { exact: true }).first().waitFor();
  await go("How it works");
  await page.keyboard.press("Escape");
  await go("Sound off");
  await go("Sound on");
  await go("Love");
  await go("Begin my reading");
  await label("Full birth name").fill("Maria Example");
  await label("Date of birth").fill("1990-04-05");
  await label("Birth time").fill("14:32");
  await label("Birth city").fill("Los Angeles");
  await page.getByRole("option").first().click();
  await shot("birth");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("details-mobile");
  await page.setViewportSize({ width: 1440, height: 900 });
  await violations();
  await go("Reveal my reading");
  await btn("Your chart").waitFor();
  await shot("answer");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("result-mobile");
  await page.setViewportSize({ width: 1440, height: 900 });
  await violations();
  assert.match(await page.locator("article").innerText(), /Venus in Aquarius/);
  await go("Your chart");
  await visible("Planetary angularity");
  await shot("chart");
  await violations();
  await page.keyboard.press("Escape");
  await label("Follow-up question").fill("When should I ask?");
  await go("Ask follow-up");
  await visible("“When should I ask?”");
  await go("My readings");
  assert.equal(await page.locator(".or-entry").count(), 2);
  await page.locator(".or-entry").last().click();
  await visible("“What’s ahead for my love life?”");
  await go("New reading");
  await label("Your question").fill("Will I win the lottery?");
  await go("Begin my reading");
  await page.locator("main").getByRole("alert").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await go("Career");
  await go("Begin my reading");
  await label("Date of birth").fill("1987-07-26");
  await shot("birthmobile");
  await go("Reveal my reading");
  await btn("Your chart").waitFor();
  await shot("answermobile");
  await go("Your chart");
  assert.match(await page.getByRole("dialog").innerText(), /Life Path 22/);
  await page.keyboard.press("Escape");
  await go("Open menu");
  await go("My readings");
  await go("Clear all readings");
  await label("Your question").waitFor();
  await violations();
  await go("Money");
  await go("Begin my reading");
  await label("Birth city").fill("New York");
  await page.getByRole("option").first().waitFor();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await label("Date of birth").fill("2024-11-03");
  await label("Birth time").fill("01:30");
  await go("Reveal my reading");
  await btn("Your chart").waitFor();
  assert.match(await page.locator("article").innerText(), /twice/);
  assert.deepEqual(errors, []);
  console.log("Reading room browser checks passed");
} finally {
  await browser.close();
}
