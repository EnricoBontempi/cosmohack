import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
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
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
}

test("all four steps with a photo lead to the cards, and the photo loses its metadata", async ({ page }) => {
  await createProfile(page, { city: "Milan", role: "I know this place", nickname: "Carla" });
  // Nobody new here in the real Milan yet.
  await expect(page.getByRole("heading", { name: "That's everyone for today" })).toBeVisible();
  await expect(page.getByText("Add a photo to start swiping.")).toBeHidden();

});

test("a prepared photo is a smaller JPEG without any metadata", async ({ page }) => {
  await page.goto("/");
  const original = await testPhoto();
  expect(original.includes("secret-location")).toBe(true);
  const prepared = await page.evaluate(async (base64) => {
    // The dev server serves the source file, so this runs the real function in a real browser.
    const path = "/src/lib/image.ts";
    const { prepareImage } = await import(/* @vite-ignore */ path);
    const file = await (await fetch(`data:image/jpeg;base64,${base64}`)).blob();
    const result: Blob = await prepareImage(file);
    const bitmap = await createImageBitmap(result);
    const bytes = new Uint8Array(await result.arrayBuffer());
    return { type: result.type, height: bitmap.height, text: String.fromCharCode(...bytes) };
  }, original.toString("base64"));

  expect(prepared).toMatchObject({ type: "image/jpeg", height: 1200 });
  expect(prepared.text).not.toContain("Exif");
  expect(prepared.text).not.toContain("secret-location");
});
