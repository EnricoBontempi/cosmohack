import { expect, test, type Page } from "@playwright/test";
import { shoot } from "./screens";

async function enterDemo(page: Page, role: "New here" | "Local") {
  await page.goto("/");
  await shoot(page, "landing");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await shoot(page, "demo-choice");
  await page.getByRole("button", { name: role, exact: true }).click();
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
}

for (const role of ["New here", "Local"] as const) {
  test(`enters the demo as ${role}, stays after a reload and leaves`, async ({ page }) => {
    await enterDemo(page, role);
    await expect(page.getByRole("button", { name: "Demo: simulated people" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
    await shoot(page, "shell");
    await page.getByRole("button", { name: "Demo: simulated people" }).click();
    await shoot(page, "demo-panel");
    await page.getByRole("button", { name: "Exit demo" }).click();
    await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
  });
}

/** The nickname on the card that is on top. */
const topName = (page: Page) => page.locator("[data-top] article");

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

/** Says yes to the top card and waits for the next one. */
async function sayYes(page: Page) {
  const name = (await topName(page).getAttribute("aria-label"))!;
  await page.getByRole("button", { name: "Yes, you" }).click();
  await expect(topName(page)).not.toHaveAttribute("aria-label", name);
}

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
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Matches" }).click();
  await expect(page.getByRole("link", { name: new RegExp(second) })).toBeVisible();
  await shoot(page, "matches");
});

/** Demo, two yeses, then "Pick a mission" from the match moment. */
async function matchInDemo(page: Page, role: "New here" | "Local") {
  await enterDemo(page, role);
  await sayYes(page);
  await sayYes(page);
  await page.getByRole("button", { name: "Pick a mission" }).click();
}

/** Says yes to missions until one locks. */
async function lockMission(page: Page) {
  const locked = page.getByText("Mission locked.");
  await shoot(page, "missions");
  await expect(async () => {
    if (!(await locked.isVisible())) await page.getByRole("button", { name: "I'm in" }).click({ timeout: 1000 });
    await expect(locked).toBeVisible({ timeout: 1000 });
  }).toPass();
  await shoot(page, "mission-locked");
}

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
  await expect(page.getByRole("log")).toContainText("Today works. 6pm, by the tram stop?");
  await shoot(page, "chat");

  await page.setViewportSize({ width: 360, height: 360 });
  await expect(page.getByRole("textbox", { name: "Message" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Done!" })).toBeInViewport();
});

async function finishMission(page: Page, role: "New here" | "Local") {
  await matchInDemo(page, role);
  await lockMission(page);
  await page.getByRole("button", { name: "Open chat" }).click();
  await page.getByRole("button", { name: "Done!" }).click();
  await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
  await page.waitForTimeout(900);
  await shoot(page, `stamp-${role === "Local" ? "local" : "new"}`);
}

test("Done! gives a stamp and a passport with three", async ({ page }) => {
  await finishMission(page, "New here");
  await expect(page.getByRole("dialog")).not.toContainText("showed");
  await page.getByRole("button", { name: "See passport" }).click();
  await expect(page.getByText("3 of 14")).toBeVisible();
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
