import { expect, test, type Page } from "@playwright/test";
import { shoot } from "./screens";

export type NewProfile = { city: "Milan" | "Madrid" | "Copenhagen"; role: "I just got here" | "I know this place"; nickname: string };

/** Steps one and two, as a person would fill them in. */
async function fillCityAndYou(page: Page, { city, role, nickname }: NewProfile) {
  await page.goto("/");
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: city }).click();
  await page.getByLabel("Your university there").selectOption("Other");
  await page.getByRole("button", { name: role }).click();
  await shoot(page, `join-city-${nickname}`);
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("Nickname").fill(nickname);
  await page.getByLabel("I'm 18 or older").check();
  await page.getByRole("button", { name: "Prefer not to say" }).click();
  await page.getByLabel("Country").fill("Ital");
  await page.getByRole("button", { name: /^Italy/ }).click();
  await page.getByLabel("City", { exact: true }).fill("Bari");
  await shoot(page, `join-you-${nickname}`);
  await expect(page.getByRole("main")).not.toContainText(/erasmus|abroad/i);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Your photos" })).toBeVisible();
}

test("steps one and two as New here and as a Local", async ({ browser }) => {
  for (const role of ["I just got here", "I know this place"] as const) {
    const page = await (await browser.newContext()).newPage();
    await fillCityAndYou(page, { city: "Madrid", role, nickname: role === "I just got here" ? "Noemi" : "Luca" });
    await page.context().close();
  }
});
