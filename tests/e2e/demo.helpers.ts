import { expect, type Page } from "@playwright/test";
import { shoot } from "./screens";

export async function enterDemo(page: Page, role: "New here" | "Local") {
  await page.goto("/");
  await shoot(page, "landing");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await shoot(page, "demo-choice");
  await page.getByRole("button", { name: role, exact: true }).click();
  await expect(page.getByRole("heading", { name: /^(Locals|New) in / })).toBeVisible();
}

/** One phone shows the code, the other types it: how two people get their stamp when a camera won't work. */
export async function stampTogether(shower: Page, scanner: Page) {
  await shower.getByRole("button", { name: "We're together" }).click();
  const code = (await shower.getByRole("dialog").locator("strong").textContent())!;
  await scanner.getByRole("button", { name: "We're together" }).click();
  await scanner.getByRole("button", { name: "Scan theirs" }).click();
  await scanner.getByLabel("Or type the 6 characters").fill(code);
  await scanner.getByRole("button", { name: "Stamp it" }).click();
  for (const page of [shower, scanner]) await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
}

/** The card that is on top. Its accessible name is the nickname or the mission. */
export const topName = (page: Page) => page.locator("[data-top] article");

/** Says yes to the top card and waits for the next one. */
export async function sayYes(page: Page) {
  const name = (await topName(page).getAttribute("aria-label"))!;
  await page.getByRole("button", { name: "Yes, you" }).click();
  await expect(topName(page)).not.toHaveAttribute("aria-label", name);
}

/** Demo, two yeses, then "Pick a mission" from the match moment. */
export async function matchInDemo(page: Page, role: "New here" | "Local") {
  await enterDemo(page, role);
  await sayYes(page);
  await sayYes(page);
  await page.getByRole("button", { name: "Pick a mission" }).click();
}

/** Says yes to missions until one locks. Returns how many taps it took. */
export async function lockMission(page: Page): Promise<number> {
  const locked = page.getByText("It's a plan!");
  let taps = 0;
  await shoot(page, "missions");
  await expect(async () => {
    if (!(await locked.isVisible())) {
      await page.getByRole("button", { name: "I'm in" }).click({ timeout: 1000 });
      taps++;
    }
    await expect(locked).toBeVisible({ timeout: 1000 });
  }).toPass();
  await shoot(page, "mission-locked");
  await page.getByRole("button", { name: "Got it" }).click();
  return taps;
}
