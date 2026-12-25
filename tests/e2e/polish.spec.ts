import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { POSTS } from "../../shared/feed";
import { enterDemo, lockMission, matchInDemo } from "./demo.helpers";

// Small things that went wrong once. One test each, so they stay fixed.

test.beforeEach(async ({ context }) => {
  const tile = await sharp({ create: { width: 256, height: 256, channels: 3, background: "#E6E2EA" } }).png().toBuffer();
  await context.route("https://tile.openstreetmap.org/**", (route) => route.fulfill({ contentType: "image/png", body: tile }));
});

const picture = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#006D77" } }).jpeg().toBuffer();

async function openChat(page: Page, role: "New here" | "Local" = "New here") {
  await matchInDemo(page, role);
  await lockMission(page);
  await page.getByRole("button", { name: "Open chat" }).click();
}

test("back from the map returns to the post it was opened from", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "City" }).click();
  const index = POSTS.milan.findIndex((post, i) => i > 0 && post.place);
  const post = page.getByRole("article", { name: POSTS.milan[index].title });
  await post.scrollIntoViewIfNeeded();
  await post.getByRole("link").first().click();
  await expect(page.getByRole("heading", { name: "Map of Milan" })).toBeVisible();
  await page.getByRole("link", { name: "Back" }).click();
  await expect(post).toBeInViewport({ ratio: 0.8 });
});

test("a Local on the map is asked to show the place, not to find a Local", async ({ page }) => {
  await enterDemo(page, "Local");
  await page.getByRole("link", { name: "City" }).click();
  await page.getByRole("article").first().getByRole("link").first().click();
  await expect(page.getByRole("heading", { name: "Map of Milan" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show this to someone new" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Do this with a Local" })).toHaveCount(0);
});

test("a missing stamp of another city leads to that city", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByRole("button", { name: "Be a Local in Madrid" }).click();
  await page.getByLabel("Your university there").selectOption("Other");
  await page.getByRole("button", { name: "Food" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: "New in Madrid" })).toBeVisible();
  await page.getByRole("link", { name: "Passport" }).click();
  await page.getByRole("button", { name: /Milan/ }).click();
  await page.getByRole("button", { name: /Eat a panzerotto/ }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("You're in Madrid now. Change city to do this one.");
  await sheet.getByRole("button", { name: "Go to Milan" }).click();
  await expect(page.getByRole("button", { name: "Milan", pressed: true })).toBeVisible();
});

test("inside a demo, changing city says that it starts over", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("button", { name: "Demo: simulated people" }).click();
  await page.getByRole("button", { name: "Change city or role" }).click();
  await expect(page.getByRole("dialog")).toContainText("This starts a new demo: your matches and stamps in this one go away.");
});

test("creating a profile says what is missing, and a search never leaves half a word", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create my profile" }).click();
  await expect(page.getByRole("status")).toHaveText("Pick a city to go on.");
  await page.getByRole("button", { name: "Milan" }).click();
  await expect(page.getByRole("status")).toHaveText("Pick your university to go on.");
  await page.getByLabel("Your university there").selectOption("Other");
  await expect(page.getByRole("status")).toHaveText("New here, or do you know this place?");
  await page.getByRole("button", { name: "I just got here" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("Nickname").fill("Noemi");
  await page.getByLabel("I'm 18 or older").check();
  await page.getByRole("button", { name: "Prefer not to say" }).click();
  const country = page.getByLabel("Country", { exact: true });
  await country.fill("Italia");
  await expect(page.getByText("Nothing with that name. Try the English one.")).toBeVisible();
  await country.fill("Ital");
  await country.press("Enter");
  await expect(country).toHaveValue(/^Italy/);
  await country.fill("Fra");
  await page.getByLabel("City", { exact: true }).fill("Bari");
  await expect(country).toHaveValue(/^Italy/);
  await page.getByRole("button", { name: "Continue" }).click();

  // One broken file among good ones takes only itself away.
  await expect(page.getByRole("status")).toHaveText("Add a photo to go on.");
  await page.getByLabel("Add a photo").setInputFiles([
    { name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a picture") },
    { name: "me.jpg", mimeType: "image/jpeg", buffer: await picture(600, 800) },
  ]);
  await expect(page.getByRole("img", { name: "Your photo 1" })).toBeVisible();
  await expect(page.getByRole("alert")).toBeVisible();
});

test("editing a profile does not ask the age again", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByRole("button", { name: "Edit profile" }).click();
  await expect(page.getByLabel("Nickname")).toBeVisible();
  await expect(page.getByLabel("I'm 18 or older")).toHaveCount(0);
});

test("the last message stays in view when the keyboard comes up", async ({ page }) => {
  await openChat(page);
  for (const text of ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Last words"]) {
    await page.getByRole("textbox", { name: "Message" }).fill(text);
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByRole("log")).toContainText(text);
  }
  // Answers come a moment later, and a new message scrolls by itself: here only the keyboard may be the cause.
  await page.waitForTimeout(4000);
  const newest = page.getByRole("log").locator("p").last();
  await expect(newest).toBeInViewport({ ratio: 0.9 });
  await page.setViewportSize({ width: 360, height: 420 });
  await expect(newest).toBeInViewport({ ratio: 0.9 });
});

test("a mission can still be cancelled on a short phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await openChat(page);
  await page.getByRole("button", { name: "You choose the place" }).click();
  await expect(page.getByRole("region", { name: "Your mission" })).toContainText("suggests");
  await expect(page.getByRole("button", { name: "Cancel mission" })).toBeInViewport();
});

test("the stamp is what you look at first, not the photo button", async ({ page }) => {
  // A Local gives no compliment, so the photo is the first thing on this screen that can take the focus.
  await openChat(page, "Local");
  await page.getByRole("button", { name: "We're together" }).click();
  await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
  await expect(page.getByLabel(/Add a photo/)).not.toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("dialog").locator(":focus")).toHaveCount(1);
});

test("on a computer the app and its panels share one frame", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterDemo(page, "New here");
  await expect(page.getByText("Universities assign you a buddy. We let you choose each other.")).toBeVisible();
  const app = (await page.getByRole("main").boundingBox())!;
  await page.getByRole("button", { name: /^Filters/ }).click();
  const sheet = (await page.getByRole("dialog").boundingBox())!;
  expect(Math.abs(sheet.x - app.x)).toBeLessThanOrEqual(1);
  expect(sheet.width).toBeLessThanOrEqual(app.width + 1);
});
