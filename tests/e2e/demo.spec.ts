import { expect, test, type Locator, type Page } from "@playwright/test";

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
    await tap(button("Open chat"));
    await tap(button("Done!"));
    await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
    const tapsToStamp = taps;
    await tap(button("See passport"));
    await expect(page.getByRole("main")).toContainText(role === "New here" ? "3 of 14" : "Go-to guide");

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
  const locked = page.getByText("Mission locked.");
  await expect(async () => {
    if (!(await locked.isVisible())) await tap(page.getByRole("button", { name: "I'm in" }));
    await expect(locked).toBeVisible({ timeout: 1000 });
  }).toPass();
}
