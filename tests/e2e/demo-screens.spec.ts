import { expect, test, type Page } from "@playwright/test";
import { enterDemo, lockMission, matchInDemo, sayYes, topName } from "./demo.helpers";
import { shoot } from "./screens";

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
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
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
  await page.getByRole("button", { name: "Made me laugh" }).click();
  await expect(page.getByText("Leave one compliment?")).toHaveCount(0);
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

test("filters: only women, then nobody and a count of who is hidden", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByRole("group", { name: "Show me", exact: true }).getByRole("button", { name: "Women" }).click();
  await shoot(page, "filters");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByRole("img", { name: "Filters are on" })).toBeVisible();

  const women = ["Giulia", "Chiara", "Ilaria"];
  for (let seen = 0; seen < women.length; seen++) {
    const name = (await topName(page).getAttribute("aria-label"))!;
    expect(women).toContain(name);
    await page.getByRole("button", { name: "Not today" }).click();
    await expect(page.locator(`[data-top] article[aria-label="${name}"]`)).toHaveCount(0);
  }
  await expect(page.getByRole("heading", { name: "That's everyone for today" })).toBeVisible();
  await expect(page.getByText("5 more if you widen your filters.")).toBeVisible();
  await shoot(page, "no-more-cards");
  await page.getByRole("button", { name: "Open filters" }).click();
  await expect(page.getByRole("dialog", { name: "Filters" })).toBeVisible();
});
