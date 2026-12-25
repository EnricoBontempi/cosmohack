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
