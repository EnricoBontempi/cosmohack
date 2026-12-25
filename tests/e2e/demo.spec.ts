import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { shoot } from "./screens";

// The whole journey a judge takes alone, once per role: counted in taps and in seconds.
const MAX_TAPS = 20;

for (const role of ["New here", "Local"] as const) {
  test(`${role}: from the first page to the passport`, async ({ page }) => {
    const started = Date.now();
    let taps = 0;
    const tap = async (target: Locator) => {
      await target.click();
      taps++;
    };
    const button = (name: string) => page.getByRole("button", { name, exact: true });

    await page.goto("/");
    await tap(button("Try the demo"));
    await tap(button(role));
    await sayYes(page, tap);
    await sayYes(page, tap);
    await tap(button("Pick a mission"));
    await lockMission(page, tap);
    await tap(button("Got it"));
    await tap(button("Open chat"));
    await tap(button("We're together"));
    await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
    const tapsToStamp = taps;
    await tap(button("See passport"));
    await expect(page.getByRole("main")).toContainText(role === "New here" ? "3 of 32 stamps" : "Go-to guide");

    console.log(`${role}: ${tapsToStamp} taps to the stamp, ${Math.round((Date.now() - started) / 1000)} s`);
    expect(tapsToStamp).toBeLessThanOrEqual(MAX_TAPS);
  });
}

type Tap = (target: Locator) => Promise<void>;

async function sayYes(page: Page, tap: Tap) {
  const card = page.locator("[data-top] article");
  const name = (await card.getAttribute("aria-label"))!;
  await tap(page.getByRole("button", { name: "Yes, you" }));
  await expect(card).not.toHaveAttribute("aria-label", name);
}

async function lockMission(page: Page, tap: Tap) {
  const locked = page.getByText("It's a plan!");
  await expect(async () => {
    if (!(await locked.isVisible())) await tap(page.getByRole("button", { name: "I'm in" }));
    await expect(locked).toBeVisible({ timeout: 1000 });
  }).toPass();
}

test("becomes a Local at home, then comes back to the same two stamps", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await button("Try the demo").click();
  await button("New here").click();
  await page.getByRole("link", { name: "Your profile" }).click();
  await shoot(page, "profile");

  await button("Edit profile").click();
  await expect(page.getByRole("textbox", { name: "Nickname" })).not.toHaveValue("");
  await shoot(page, "edit-profile");
  await button("Save").click();

  await button("Be a Local in Madrid").click();
  await page.getByLabel("Your university there").selectOption({ index: 1 });
  await page.getByRole("group", { name: "What can you offer?" }).getByRole("button", { name: "Food" }).click();
  await shoot(page, "change-city");
  await button("Save").click();
  await expect(page.locator("[data-top] article")).toContainText("Madrid");

  await page.getByRole("link", { name: "Passport" }).click();
  await button("Madrid").click();
  await expect(page.getByRole("main")).toContainText("Be the first to show someone around.");

  await page.getByRole("link", { name: "Discover" }).click();
  await page.getByRole("link", { name: "Your profile" }).click();
  await button("Change city").click();
  await page.getByRole("group", { name: "City", exact: true }).getByRole("button", { name: "Milan" }).click();
  await button("Save").click();
  await page.getByRole("link", { name: "Passport" }).click();
  await expect(page.getByText("2 of 32 stamps")).toBeVisible();
});

test("reminds about safety once, and a missing stamp leads to someone who offers it", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const tap = (target: Locator) => target.click();
  const warning = page.getByRole("dialog", { name: "Meet in public. Tell a friend." });
  await page.goto("/");
  await button("Try the demo").click();
  await button("New here").click();
  await sayYes(page, tap);
  await sayYes(page, tap);
  await button("Pick a mission").click();
  await lockMission(page, tap);
  await expect(warning).toBeVisible();
  await shoot(page, "safety");
  await button("Got it").click();
  await button("Open chat").click();
  await expect(page.getByRole("main")).toContainText("Meet in public. Tell a friend.");
  await expect(warning).toHaveCount(0);
  await page.reload();
  await expect(button("We're together")).toBeVisible();
  await expect(warning).toHaveCount(0);

  await page.goto("/passport");
  await button("Watch a match in the loudest bar: missing").click();
  await shoot(page, "missing-stamp");
  await button("Find someone for this").click();
  await expect(page.getByText("Saved: Watch a match in the loudest bar. Who with?")).toBeVisible();
  await expect(page.locator("[data-top] article")).toContainText("Nightlife");
});

for (const role of ["New here", "Local"]) {
  test(`${role}: the passport can be shared as a picture`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Try the demo" }).click();
    await page.getByRole("button", { name: role, exact: true }).click();
    await page.getByRole("link", { name: "Passport" }).click();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Share", exact: true }).click()]);
    const image = await readFile(await download.path());
    expect(image.subarray(1, 4).toString()).toBe("PNG");
    expect(image.length).toBeGreaterThan(20_000);
    if (process.env.SHOTS_DIR) await download.saveAs(`${process.env.SHOTS_DIR}/share-${role === "Local" ? "local" : "new"}.png`);
  });
}
