import { expect, type Page } from "@playwright/test";
import sharp from "sharp";
import { shoot } from "./screens";

export type NewProfile = { city: "Milan" | "Madrid" | "Copenhagen"; role: "I just got here" | "I know this place"; nickname: string };

/** Steps one and two, as a person would fill them in. */
export async function fillCityAndYou(page: Page, { city, role, nickname }: NewProfile) {
  await page.goto("/");
  await page.getByRole("button", { name: "Create my profile" }).click();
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

/** A photo as a phone would give it, with metadata that must not survive. */
export const testPhoto = () =>
  sharp({ create: { width: 1600, height: 2000, channels: 3, background: "#006D77" } })
    .withExif({ IFD0: { Copyright: "secret-location" } })
    .jpeg()
    .toBuffer();

export async function createProfile(page: Page, profile: NewProfile) {
  await fillCityAndYou(page, profile);
  await page.getByLabel("Add a photo").setInputFiles({ name: "me.jpg", mimeType: "image/jpeg", buffer: await testPhoto() });
  await expect(page.getByRole("img", { name: "Your photo 1" })).toBeVisible();
  await shoot(page, `join-photos-${profile.nickname}`);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Finish sentence 1").fill("the coffee is better than you think");
  await page.getByLabel("Finish sentence 2").fill("you walk more than you plan");
  await page.getByRole("button", { name: "Food" }).click();
  await shoot(page, `join-prompts-${profile.nickname}`);
  await page.getByRole("button", { name: "Show me people" }).click();
  await expect(page.getByRole("heading", { name: /^(Locals|New) in / })).toBeVisible();
}
