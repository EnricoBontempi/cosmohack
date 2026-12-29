import { expect, test, type Browser, type Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import sharp from "sharp";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import type { CityId } from "../../shared/catalog";
import { CANCELLED_TITLE, ORGANISER_GONE, SIMULATED_PEOPLE } from "../../shared/plans/texts";

// Real people use cities no other test fills: Lisbon, Berlin, Tokyo and Bangkok. Demo worlds are their own.

const client = new ConvexHttpClient("http://127.0.0.1:3210");
const together = { skipQueue: true };
const dir = process.env.SHOTS_DIR;

type Who = { token: string; profileId: Id<"profiles">; nickname: string };

/** A real person with a photo, made straight on the server: these tests are about what comes after. */
async function person(cityId: CityId, nickname: string): Promise<Who> {
  const token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");
  await client.mutation(
    api.profiles.create,
    {
      token, nickname, adult: true, gender: "undisclosed", homeCountry: "IT", homeCity: "Bari", languages: ["en"],
      prompts: [{ key: "place", text: "the coffee is good" }, { key: "along", text: "you walk fast" }],
      cityId, role: "new", university: "Other", arriveMonth: "2027-01", leaveMonth: "2027-06", topics: ["food"],
    },
    together,
  );
  const photo = await sharp({ create: { width: 4, height: 5, channels: 3, background: "#006D77" } }).jpeg().toBuffer();
  const url = await client.mutation(api.profiles.getUploadUrl, { token }, together);
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: new Uint8Array(photo) });
  const { storageId } = (await response.json()) as { storageId: Id<"_storage"> };
  await client.mutation(api.profiles.setPhotos, { token, photos: [{ storageId }] }, together);
  const me = await client.query(api.profiles.me, { token });
  return { token, profileId: me!.profileId, nickname };
}

const createPlan = (by: Who, title: string, capacity = 6) =>
  client.mutation(
    api.plans.create,
    { token: by.token, title, description: "A walk and a long chat by the water.", startsAt: Date.now() + 26 * 60 * 60 * 1000, capacity, placeName: "Main square" },
    together,
  );
const joinByServer = (who: Who, planId: Id<"plans">) => client.mutation(api.plans.join, { token: who.token, planId }, together);
const planOf = (who: Who, planId: Id<"plans">) => client.query(api.plans.get, { token: who.token, planId });

/** A phone of its own, already signed in as them. */
async function phone(browser: Browser, who: Who, path: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.addInitScript((token) => {
    localStorage.setItem("mylocal.token.real", token);
    localStorage.setItem("mylocal.mode", "real");
  }, who.token);
  await page.goto(path);
  return page;
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const chatLog = (page: Page) => page.getByRole("log", { name: "Messages" });
/** The safety reminder shows once, the first time somebody is in a group. */
const gotIt = (page: Page) => button(page, "Got it").click();

async function say(page: Page, text: string) {
  await page.getByRole("textbox", { name: "Message" }).fill(text);
  await button(page, "Send").click();
}

async function enterPlansDemo(page: Page) {
  await page.goto("/");
  await button(page, "Try Plans").click();
  await button(page, "New York").click();
  await button(page, "New here").click();
  await expect(page.getByRole("main", { name: "Plans in New York" })).toBeVisible();
}

/** Nothing sideways and the three sections whole, on a phone, a small phone and a computer. */
async function fits(page: Page, name: string, sections = true) {
  const size = page.viewportSize()!;
  for (const [width, height] of [[390, 844], [360, 640], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (sections) {
      for (const section of ["Meet Your Local", "Housing", "Plans"]) {
        await expect(page.getByRole("link", { name: section, exact: true })).toBeInViewport({ ratio: 1 });
      }
    }
    if (dir) await page.screenshot({ path: `${dir}/plans-${name}-${width}.png` });
  }
  await page.setViewportSize(size);
}

test("demo: scroll, open a plan, look at who goes, join, chat and leave", async ({ page }) => {
  await enterPlansDemo(page);
  const feed = page.getByRole("main", { name: "Plans in New York" });
  const cards = feed.getByRole("article");
  await expect(cards.first()).toBeInViewport();
  await fits(page, "feed");

  await feed.focus();
  await page.keyboard.press("ArrowDown");
  await expect(cards.nth(1)).toBeInViewport({ ratio: 0.9 });
  await page.keyboard.press("ArrowUp");
  await expect(cards.first()).toBeInViewport({ ratio: 0.9 });

  await cards.first().getByRole("link").click();
  await expect(button(page, "Join")).toBeVisible();
  const going = page.getByText(/^\d of \d going · /);
  const before = await going.textContent();
  await fits(page, "detail", false);
  // The first row is who organises.
  await page.getByRole("main").getByRole("listitem").first().getByRole("button").click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("Simulated person");
  await expect(sheet.getByRole("button", { name: "Block or report" })).toBeVisible();
  await button(page, "Close").click();

  await button(page, "Join").click();
  await gotIt(page);
  const log = chatLog(page);
  await expect(log).toContainText("Alex joined");
  await expect(log).toContainText(SIMULATED_PEOPLE);
  await expect(log).toContainText(/Welcome! Glad|good to have you here|one more! Welcome|Welcome to the group/);
  await say(page, "Hello from the test");
  await expect(log.getByText("Hello from the test")).toBeVisible();
  await fits(page, "room", false);

  await page.getByRole("button", { name: "More options" }).click();
  await button(page, "Leave plan").click();
  await button(page, "Leave").click();
  await expect(button(page, "Join")).toBeVisible();
  await expect(going).toHaveText(before!);
});

test("demo: a new plan fills up in less than a minute, with different greetings", async ({ page }) => {
  await enterPlansDemo(page);
  await page.getByRole("link", { name: "Create" }).click();
  await button(page, "Preview").click();
  await expect(page.getByRole("alert")).toBeInViewport();
  await page.getByRole("textbox", { name: "Title" }).fill("Board games tonight");
  await page.getByRole("textbox", { name: "Description" }).fill("Cards, dice and something to drink.");
  await fits(page, "new");
  await button(page, "Preview").click();
  await expect(page.getByText("Everyone in New York can see this plan and your profile.")).toBeVisible();
  await fits(page, "preview");
  await button(page, "Edit").click();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Board games tonight");
  await button(page, "Preview").click();
  await button(page, "Publish").click();

  await gotIt(page);
  const log = chatLog(page);
  await expect(log).toContainText("Your plan is live. People can join now.");
  await expect(page.getByText("6 of 6 · Full")).toBeVisible({ timeout: 60_000 });
  await expect(log.getByText(/ joined$/)).toHaveCount(5);
  // Somebody else's message is their name over their words.
  const words = log.locator("div > p:last-child");
  await expect.poll(() => words.count(), { timeout: 20_000 }).toBeGreaterThanOrEqual(5);
  const greetings = await words.allTextContents();
  expect(new Set(greetings).size).toBe(greetings.length);
  await fits(page, "full", false);

  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("region", { name: "Coming up" })).toContainText("Board games tonight");
  await fits(page, "mine");
});

test("two real people: one creates, the other joins, they write, the plan is cancelled", async ({ browser }) => {
  const nina = await person("lisbon", "Nina");
  const omar = await person("lisbon", "Omar");
  const planId = await createPlan(nina, "Sunset by the river");
  const host = await phone(browser, nina, `/plans/${planId}/chat`);
  await gotIt(host);
  const guest = await phone(browser, omar, "/plans");
  await guest.getByRole("article", { name: "Sunset by the river" }).getByRole("link").click();
  await button(guest, "Join").click();
  await gotIt(guest);

  await expect(chatLog(host)).toContainText("Omar joined");
  await say(guest, "Is it by the bridge?");
  await expect(chatLog(host)).toContainText("Is it by the bridge?");
  await say(host, "Yes, under it");
  await expect(chatLog(guest)).toContainText("Yes, under it");
  // Nobody here is simulated.
  await expect(chatLog(guest)).not.toContainText(SIMULATED_PEOPLE);

  await host.getByRole("button", { name: "More options" }).click();
  await button(host, "Cancel plan").click();
  await button(host, "Cancel the plan").click();
  await expect(chatLog(guest)).toContainText("The plan was cancelled");
  await expect(guest.getByText("Cancelled", { exact: true })).toBeVisible();
});

test("two phones tap Join on the last spot at once, five times over", async ({ browser }) => {
  test.setTimeout(120_000);
  for (let round = 1; round <= 5; round++) {
    const [host, second, third, fourth] = [
      await person("berlin", `Host${round}`),
      await person("berlin", `Two${round}`),
      await person("berlin", `Three${round}`),
      await person("berlin", `Four${round}`),
    ];
    const planId = await createPlan(host, `Last spot ${round}`, 3);
    await joinByServer(second, planId);
    const phones = [await phone(browser, third, `/plans/${planId}`), await phone(browser, fourth, `/plans/${planId}`)];
    for (const page of phones) await expect(button(page, "Join")).toBeEnabled();

    await Promise.all(phones.map((page) => button(page, "Join").click()));

    const inChat = async (page: Page) => chatLog(page).isVisible();
    const lost = (page: Page) => page.getByRole("alert").filter({ hasText: "Someone just took the last spot." });
    await expect(async () => {
      const results = await Promise.all(phones.map(async (page) => ({ won: await inChat(page), lost: await lost(page).isVisible() })));
      expect(results.filter((r) => r.won && !r.lost)).toHaveLength(1);
      expect(results.filter((r) => r.lost && !r.won)).toHaveLength(1);
    }).toPass();
    expect((await planOf(host, planId))!.memberCount).toBe(3);
    for (const page of phones) await page.context().close();
  }
});

test("blocking inside a plan: the two no longer see each other", async ({ browser }) => {
  const rosa = await person("tokyo", "Rosa");
  const ivan = await person("tokyo", "Ivan");
  const planId = await createPlan(rosa, "Ramen night");
  const host = await phone(browser, rosa, `/plans/${planId}/chat`);
  await gotIt(host);
  await joinByServer(ivan, planId);
  const guest = await phone(browser, ivan, `/plans/${planId}/chat`);
  await gotIt(guest);

  await guest.getByRole("button", { name: "Rosa" }).click();
  await button(guest, "Block or report").click();
  await button(guest, "Block").click();
  await button(guest, "Block").click();

  await expect(guest.getByRole("heading", { name: "You're no longer in this plan" })).toBeVisible();
  await expect(guest.getByRole("main", { name: "Plans in Tokyo" }).or(guest.getByRole("heading", { name: /No plans in Tokyo/ }))).toBeVisible();
  await expect(guest.getByRole("article", { name: "Ramen night" })).toHaveCount(0);
  await expect(host.getByText("1 of 6 · 5 spots left")).toBeVisible();
  await expect(chatLog(host)).not.toContainText("Ivan");
  await expect(host.getByRole("button", { name: "Ivan" })).toHaveCount(0);
});

test("the organiser deletes their account: the plan is cancelled and its words are gone", async ({ browser }) => {
  const lena = await person("bangkok", "Lena");
  const pavel = await person("bangkok", "Pavel");
  const planId = await createPlan(lena, "Night market stroll");
  await joinByServer(pavel, planId);
  const guest = await phone(browser, pavel, `/plans/${planId}`);
  await expect(guest.getByRole("heading", { name: "Night market stroll" })).toBeVisible();

  await client.mutation(api.profiles.deleteMe, { token: lena.token }, together);

  await expect(guest.getByRole("heading", { name: CANCELLED_TITLE })).toBeVisible();
  await expect(guest.getByRole("main")).toContainText(ORGANISER_GONE);
  await expect(guest.getByRole("contentinfo")).toContainText("This plan was cancelled");
  await expect(guest.getByRole("main")).not.toContainText(/Night market|long chat|Main square|Lena/);
});

test("an address that leads nowhere and a plan of another world look the same", async ({ browser, page }) => {
  await enterPlansDemo(page);
  const demoPlan = await page.getByRole("main").getByRole("article").first().getByRole("link").getAttribute("href");
  const real = await person("bangkok", "Sara");
  for (const path of [demoPlan!, "/plans/nothing-here", `${demoPlan}/chat`]) {
    const other = await phone(browser, real, path);
    await expect(other.getByRole("heading", { name: "This isn't here anymore." })).toBeVisible();
    await other.context().close();
  }
});
