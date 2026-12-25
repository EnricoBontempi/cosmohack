import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { shoot } from "./screens";

export type NewProfile = { city: "Milan" | "Madrid" | "Copenhagen"; role: "I just got here" | "I know this place"; nickname: string };

/** Steps one and two, as a person would fill them in. */
async function fillCityAndYou(page: Page, { city, role, nickname }: NewProfile) {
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
  await expect(page.getByRole("heading", { name: /^(Locals|New) in / })).toBeVisible();
}

test("all four steps with a photo lead to the cards, and the photo loses its metadata", async ({ page }) => {
  await createProfile(page, { city: "Milan", role: "I know this place", nickname: "Carla" });
  // Nobody new here in the real Milan yet.
  await expect(page.getByRole("heading", { name: "You're early in Milan" })).toBeVisible();
  await expect(page.getByText("Add a photo to start swiping.")).toBeHidden();
  await shoot(page, "nobody-yet");

  // An empty city is not a dead end: the invitation explains itself and the demo is one tap away.
  await page.getByRole("button", { name: "Invite a friend" }).click();
  await expect(page.getByRole("dialog")).toContainText("Ask a friend to scan this.");
  await shoot(page, "invite-friend");
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.getByRole("button", { name: "Local", exact: true }).click();
  await expect(page.getByRole("heading", { name: "New in Milan" })).toBeVisible();
  await expect(page.locator("[data-top] article")).toBeVisible();

  // The real profile is still there afterwards.
  await page.getByRole("button", { name: "Demo: simulated people" }).click();
  await page.getByRole("button", { name: "Exit demo" }).click();
  await expect(page.getByRole("heading", { name: "You're early in Milan" })).toBeVisible();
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

test("a second phone joins the demo from the QR and they match", async ({ browser }) => {
  const newPhone = () => browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const first = await (await newPhone()).newPage();
  await first.goto("/");
  await first.getByRole("button", { name: "Try the demo" }).click();
  await first.getByRole("button", { name: "New here", exact: true }).click();

  await first.getByRole("button", { name: "Demo: simulated people" }).click();
  await first.getByRole("button", { name: "Bring a second phone" }).click();
  await expect(first.getByRole("img", { name: "QR code of the invitation" })).toBeVisible();
  await shoot(first, "qr");
  await first.getByRole("button", { name: "Share link" }).click();
  await expect(first.getByText("Link copied")).toBeVisible();
  const link = await first.evaluate(() => navigator.clipboard.readText());

  const second = await (await newPhone()).newPage();
  await second.goto(link);
  await shoot(second, "invite");
  await second.getByRole("button", { name: "Join the demo as a Local" }).click();
  await expect(second.locator("[data-top] article")).toHaveAttribute("aria-label", "Alex");
  await first.getByRole("button", { name: "Close" }).click();
  await expect(first.locator("[data-top] article")).toHaveAttribute("aria-label", "Sam");

  await first.getByRole("button", { name: "Yes, you" }).click();
  await second.getByRole("button", { name: "Yes, you" }).click();
  for (const page of [first, second]) await expect(page.getByRole("heading", { name: "You picked each other." })).toBeVisible();

  // The link also works on a phone that already has a demo profile.
  await second.goto(link);
  await expect(second.getByRole("button", { name: "Join the demo as a Local" })).toBeVisible();

  await first.context().close();
  await second.context().close();
});

test("an old invitation falls back to the normal way in", async ({ page }) => {
  await page.goto("/?city=madrid&demo=nothing&role=local");
  await page.getByRole("button", { name: "Join the demo as a Local" }).click();
  await expect(page.getByRole("alert")).toHaveText("This demo has ended. Start your own.");
  await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
});

test("a city link leaves the demo for the real app", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.getByRole("button", { name: "New here", exact: true }).click();
  await expect(page.getByRole("heading", { name: /^(Locals|New) in / })).toBeVisible();
  await page.goto("/?city=copenhagen");
  await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
});

test("two people in the real Copenhagen go from nothing to a stamp", async ({ browser }) => {
  const newcomer = await (await browser.newContext()).newPage();
  const local = await (await browser.newContext()).newPage();
  await createProfile(local, { city: "Copenhagen", role: "I know this place", nickname: "Freja" });
  await createProfile(newcomer, { city: "Copenhagen", role: "I just got here", nickname: "Marco" });
  const both = [newcomer, local];

  await newcomer.getByRole("button", { name: "Yes, you" }).click();
  await local.getByRole("button", { name: "Yes, you" }).click();
  for (const page of both) await page.getByRole("button", { name: "Pick a mission" }).click();

  // Whoever votes, the other sees it happen. Yes to everything until one locks.
  const locked = newcomer.getByText("It's a plan!");
  await expect(async () => {
    for (const page of both) {
      const yes = page.getByRole("button", { name: "I'm in" });
      if (await yes.isVisible()) await yes.click({ timeout: 1000 });
    }
    await expect(locked).toBeVisible({ timeout: 1000 });
  }).toPass();
  for (const page of both) {
    await page.getByRole("button", { name: "Got it" }).click();
    await page.getByRole("button", { name: "Open chat" }).click();
  }

  await newcomer.getByRole("textbox", { name: "Message" }).fill("Saturday at ten?");
  await newcomer.getByRole("button", { name: "Send" }).click();
  await expect(local.getByRole("log")).toContainText("Saturday at ten?");

  await newcomer.getByRole("button", { name: "Done!" }).click();
  await local.getByRole("button", { name: "Done!" }).click();
  for (const page of both) await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
  await expect(local.getByRole("dialog")).toContainText("You showed 1 person around");
  await newcomer.getByRole("button", { name: "See passport" }).click();
  await expect(newcomer.getByText("1 of 32 stamps")).toBeVisible();

  await newcomer.context().close();
  await local.context().close();
});

/** Two phones in one demo, matched, mission locked, both in the chat. */
async function matchTwoPhones(first: Page, second: Page) {
  await first.goto("/");
  await first.getByRole("button", { name: "Try the demo" }).click();
  await first.getByRole("button", { name: "New here", exact: true }).click();
  await first.getByRole("button", { name: "Demo: simulated people" }).click();
  await first.getByRole("button", { name: "Bring a second phone" }).click();
  await first.getByRole("button", { name: "Share link" }).click();
  await expect(first.getByText("Link copied")).toBeVisible();
  await second.goto(await first.evaluate(() => navigator.clipboard.readText()));
  await second.getByRole("button", { name: "Join the demo as a Local" }).click();
  // Only once the second phone is in: the first deals again when the panel closes.
  await expect(second.locator("[data-top] article")).toHaveAttribute("aria-label", "Alex");
  await first.getByRole("button", { name: "Close" }).click();
  await expect(first.locator("[data-top] article")).toHaveAttribute("aria-label", "Sam");
  await first.getByRole("button", { name: "Yes, you" }).click();
  await second.getByRole("button", { name: "Yes, you" }).click();

  const both = [first, second];
  for (const page of both) await page.getByRole("button", { name: "Pick a mission" }).click();
  await expect(async () => {
    for (const page of both) {
      const yes = page.getByRole("button", { name: "I'm in" });
      if (await yes.isVisible()) await yes.click({ timeout: 1000 });
    }
    await expect(first.getByText("It's a plan!")).toBeVisible({ timeout: 1000 });
  }).toPass();
  for (const page of both) {
    await page.getByRole("button", { name: "Got it" }).click();
    await page.getByRole("button", { name: "Open chat" }).click();
  }
  await expect(second.getByRole("textbox", { name: "Message" })).toBeVisible();
}

test("a block on one phone closes the open chat on the other", async ({ browser }) => {
  const first = await (await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  const second = await (await browser.newContext()).newPage();
  await matchTwoPhones(first, second);

  await first.getByRole("button", { name: "More options" }).click();
  await shoot(first, "safety-menu");
  await first.getByRole("button", { name: "Report", exact: true }).click();
  await first.getByRole("button", { name: "Rude or creepy" }).click();
  await shoot(first, "safety-report");
  await first.getByRole("button", { name: "Report", exact: true }).click();
  await expect(first.getByText("No matches yet.")).toBeVisible();
  await expect(second.getByRole("heading", { name: "This chat is closed." })).toBeVisible();

  await first.getByRole("link", { name: "Discover" }).click();
  await first.getByRole("link", { name: "Your profile" }).click();
  await first.getByRole("button", { name: "Blocked people" }).click();
  await shoot(first, "blocked");
  await first.getByRole("button", { name: "Unblock Sam" }).click();
  await expect(first.getByText("You haven't blocked anyone.")).toBeVisible();

  await first.context().close();
  await second.context().close();
});

test("delete everything goes back to the first page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.getByRole("button", { name: "New here", exact: true }).click();
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await shoot(page, "delete-everything");
  await page.getByRole("dialog").getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
});

test("reset demo starts over", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.getByRole("button", { name: "New here", exact: true }).click();
  await page.getByRole("button", { name: "Yes, you" }).click();
  await page.getByRole("button", { name: "Demo: simulated people" }).click();
  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(page.getByRole("heading", { name: /^(Locals|New) in / })).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo last no" })).toBeDisabled();
  await expect(page.locator("[data-top] article")).toBeVisible();
});

test("a mission photo can be shared only after both say yes", async ({ browser }) => {
  const first = await (await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  const second = await (await browser.newContext()).newPage();
  const both = [first, second];
  await matchTwoPhones(first, second);
  for (const page of both) await page.getByRole("button", { name: "Done!" }).click();
  for (const page of both) await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();

  // The chat behind the stamp shows the same picture, so look inside the moment.
  const [mine, theirs] = both.map((page) => page.getByRole("dialog", { name: "Stamped!" }));
  await mine.getByLabel("Add a photo (optional)").setInputFiles({ name: "us.jpg", mimeType: "image/jpeg", buffer: await testPhoto() });
  for (const moment of [mine, theirs]) await expect(moment.getByRole("img", { name: "Mission photo" })).toBeVisible();
  await shoot(first, "mission-photo");
  // The box ticks once the server has stored the yes.
  await mine.getByLabel("OK to share").click();
  await expect(mine.getByLabel("OK to share")).toBeChecked();
  await expect(mine.getByRole("button", { name: "Share photo" })).toHaveCount(0);
  // The box ticks once the server has stored the yes.
  await theirs.getByLabel("OK to share").click();
  await expect(theirs.getByLabel("OK to share")).toBeChecked();
  for (const moment of [mine, theirs]) await expect(moment.getByRole("button", { name: "Share photo" })).toBeVisible();
  const [download] = await Promise.all([first.waitForEvent("download"), mine.getByRole("button", { name: "Share photo" }).click()]);
  expect(download.suggestedFilename()).toBe("mission.jpg");

  await first.context().close();
  await second.context().close();
});
