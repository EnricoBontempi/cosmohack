import { expect, test, type Page } from "@playwright/test";
import { CITIES } from "../../shared/catalog";
import { DEMO_BOTS } from "../../shared/demoPeople";
import { enterDemo, lockMission, matchInDemo, sayYes, topName } from "./demo.helpers";
import { shoot } from "./screens";

for (const role of ["New here", "Local"] as const) {
  test(`enters the demo as ${role}, stays after a reload and leaves`, async ({ page }) => {
    await enterDemo(page, role);
    await expect(page.getByRole("button", { name: "Demo: simulated people" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: /^(Locals|New) in / })).toBeVisible();
    await shoot(page, "shell");
    await page.getByRole("button", { name: "Demo: simulated people" }).click();
    await shoot(page, "demo-panel");
    await page.getByRole("button", { name: "Exit demo" }).click();
    await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
  });
}

test("swipes with buttons and by dragging, undoes a no and opens a profile", async ({ page }) => {
  await enterDemo(page, "New here");
  const first = (await topName(page).getAttribute("aria-label"))!;
  await shoot(page, "discover");

  await page.getByRole("button", { name: "Not today" }).click();
  await expect(topName(page)).not.toHaveAttribute("aria-label", first);
  await page.getByRole("button", { name: "Undo last no" }).click();
  await expect(topName(page)).toHaveAttribute("aria-label", first);

  const box = (await topName(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 150, box.y + box.height / 3, { steps: 10 });
  await shoot(page, "dragging");
  await page.mouse.up();
  await expect(topName(page)).not.toHaveAttribute("aria-label", first);

  const second = (await topName(page).getAttribute("aria-label"))!;
  await topName(page).getByRole("button", { name: new RegExp(`^${second}`) }).click();
  await expect(page.getByRole("dialog", { name: second })).toContainText("Speaks");
  await shoot(page, "person-sheet");
});

test("the second yes is a match, shown once and listed", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "Matches" }).click();
  await expect(page.getByText("No matches yet.")).toBeVisible();
  await shoot(page, "matches-empty");
  await page.getByRole("link", { name: "Discover" }).click();

  await sayYes(page);
  const second = (await topName(page).getAttribute("aria-label"))!;
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await sayYes(page);
  await expect(page.getByRole("heading", { name: "You picked each other." })).toBeVisible();
  await page.waitForTimeout(1200);
  await shoot(page, "match");
  await page.getByRole("button", { name: "Keep swiping" }).click();

  await page.reload();
  await expect(page.getByRole("heading", { name: /^(Locals|New) in / })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Matches" }).click();
  await expect(page.getByRole("link", { name: new RegExp(second) })).toBeVisible();
  await shoot(page, "matches");
});

test("two people swipe missions until one locks", async ({ page }) => {
  await matchInDemo(page, "New here");
  await lockMission(page);
  await page.getByRole("button", { name: "Open chat" }).click();
  await expect(page).toHaveURL(/\/matches\/[^/]+$/);
});

test("a quick reply gets an answer, and the field stays visible with a keyboard up", async ({ page }) => {
  await matchInDemo(page, "New here");
  await lockMission(page);
  await page.getByRole("button", { name: "Open chat" }).click();
  await page.getByRole("button", { name: "Today?" }).click();
  await expect(page.getByRole("log")).toContainText("Today works. Put a time on the plan up there and I'll say yes.");
  await shoot(page, "chat");

  await page.setViewportSize({ width: 360, height: 360 });
  await expect(page.getByRole("textbox", { name: "Message" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "We're together" })).toBeInViewport();
});

async function finishMission(page: Page, role: "New here" | "Local") {
  await matchInDemo(page, role);
  await lockMission(page);
  await page.getByRole("button", { name: "Open chat" }).click();
  await page.getByRole("button", { name: "We're together" }).click();
  await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
  await page.waitForTimeout(900);
  await shoot(page, `stamp-${role === "Local" ? "local" : "new"}`);
}

test("meeting gives a stamp and a passport with three", async ({ page }) => {
  await finishMission(page, "New here");
  await expect(page.getByRole("dialog")).not.toContainText("showed");
  await page.getByRole("button", { name: "Made me laugh" }).click();
  await expect(page.getByText("Leave one compliment?")).toHaveCount(0);
  await page.getByRole("button", { name: "See passport" }).click();
  await expect(page.getByText("3 of 32 stamps")).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText(/Guide|people/);
  await shoot(page, "passport-new");
});

test("a Local reaches Go-to guide", async ({ page }) => {
  await finishMission(page, "Local");
  await expect(page.getByRole("dialog")).toContainText("You showed 5 people around");
  await page.getByRole("button", { name: "See passport" }).click();
  await expect(page.getByRole("main")).toContainText("Go-to guide");
  await shoot(page, "passport-local");
});

const milanLocals = DEMO_BOTS.filter((bot) => bot.cityId === "milan" && bot.role === "local");

/** Says no to the top card and returns who it was. */
async function sayNo(page: Page): Promise<string> {
  const name = (await topName(page).getAttribute("aria-label"))!;
  await page.getByRole("button", { name: "Not today" }).click();
  await expect(page.locator(`[data-top] article[aria-label="${name}"]`)).toHaveCount(0);
  return name;
}

for (const [option, gender] of [["Women", "woman"], ["Men", "man"], ["Non-binary", "nonbinary"]] as const) {
  test(`${option}: only them, and at the end one tap shows everyone`, async ({ page }) => {
    const wanted = milanLocals.filter((bot) => bot.gender === gender).map((bot) => bot.nickname);
    expect(wanted.length).toBeGreaterThanOrEqual(3);
    await enterDemo(page, "New here");
    await page.getByRole("group", { name: "Who you see" }).getByRole("button", { name: option, exact: true }).click();
    await expect(async () => expect(wanted).toContain(await topName(page).getAttribute("aria-label", { timeout: 1000 }))).toPass();
    await shoot(page, `only-${gender}`);

    const seen: string[] = [];
    while (seen.length < wanted.length) seen.push(await sayNo(page));
    expect(seen.sort()).toEqual(wanted.sort());
    await expect(page.getByRole("heading", { name: "No one else with these filters" })).toBeVisible();
    await expect(page.getByText(`${milanLocals.length - wanted.length} people hidden by your filters.`)).toBeVisible();
    await shoot(page, "no-more-cards");
    await page.getByRole("button", { name: "Show everyone" }).click();
    await expect(topName(page)).toBeVisible();
    expect(wanted).not.toContain(await topName(page).getAttribute("aria-label"));
  });
}

test("the filter panel narrows by language and says that it is on", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByLabel("Add a language").fill("Ital");
  await page.getByRole("button", { name: "Italian" }).click();
  await shoot(page, "filters");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByRole("img", { name: "More filters are on" })).toBeVisible();
  await expect(topName(page)).toBeVisible();
});

test("the end of the cards is not the end: skipped people come back", async ({ page }) => {
  await enterDemo(page, "New here");
  for (let count = 0; count < milanLocals.length; count++) await sayNo(page);
  await expect(page.getByRole("heading", { name: "You've seen everyone in Milan" })).toBeVisible();
  await shoot(page, "seen-everyone");
  await page.getByRole("button", { name: `Look again at ${milanLocals.length} people you skipped` }).click();
  await expect(topName(page)).toBeVisible();
  await sayNo(page);
  await expect(topName(page)).toBeVisible();
});

test("the demo runs in every city, with its own people and missions", async ({ page }) => {
  for (const city of CITIES) {
    await page.goto("/");
    await page.getByRole("button", { name: "Try the demo" }).click();
    await page.getByRole("group", { name: "City" }).getByRole("button", { name: city.name }).click();
    await page.getByRole("button", { name: "New here", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Locals in ${city.name}` })).toBeVisible();
    await expect(topName(page)).toContainText(city.name);
    await shoot(page, `city-${city.key}`);
    await page.getByRole("link", { name: "Passport" }).click();
    await expect(page.getByRole("heading", { name: `Only in ${city.name}` })).toBeVisible();
    await expect(page.getByText("2 of 32 stamps")).toBeVisible();
    await shoot(page, `passport-${city.key}`);
    await page.getByRole("button", { name: "Demo: simulated people" }).click();
    await page.getByRole("button", { name: "Exit demo" }).click();
    await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
  }
});
