import { PHOTO_CREDITS, STOCK_PHOTOS } from "../../shared/feed/credits";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { CITIES } from "../../shared/catalog";
import { POSTS } from "../../shared/feed";
import { enterDemo, lockMission, matchInDemo, sayYes, topName } from "./demo.helpers";
import { shoot } from "./screens";

// The tests must not depend on the map server, nor bother it. For screenshots the real map is used.
test.beforeEach(async ({ context }) => {
  if (process.env.SHOTS_DIR) return;
  const tile = await sharp({ create: { width: 256, height: 256, channels: 3, background: "#E6E2EA" } }).png().toBuffer();
  await context.route("https://tile.openstreetmap.org/**", (route) => route.fulfill({ contentType: "image/png", body: tile }));
});

async function openChatInDemo(page: Page) {
  await matchInDemo(page, "New here");
  await lockMission(page);
  await page.getByRole("button", { name: "Open chat" }).click();
}

test("a plan, the walk on the map, the code and the stamp at its place", async ({ page }) => {
  await openChatInDemo(page);
  await shoot(page, "chat-no-plan");
  await page.getByRole("button", { name: "Pick a time" }).click();
  await expect(page.getByLabel("Time")).toHaveValue("18:00");
  const place = (await page.getByLabel("Place").locator("option:checked").textContent())!;
  await shoot(page, "plan");
  await page.getByRole("button", { name: /^Suggest it to/ }).click();

  const mission = page.getByRole("region", { name: "Your mission" });
  await expect(mission).toContainText("Tomorrow, 18:00 · waiting for");
  await expect(mission.getByRole("link", { name: place })).toHaveAttribute("href", /^https:\/\/www\.google\.com\/maps/);
  await page.getByRole("button", { name: "Demo: skip to 10 min before" }).click();
  await expect(mission).toContainText(/Today|Tomorrow/);
  await shoot(page, "chat-live");
  await page.getByRole("button", { name: /^See .* arrive$/ }).click();

  const map = page.getByRole("dialog");
  await expect(map.getByRole("status")).toContainText(/is \d+ min away/);
  await expect(map).toContainText("Simulated");
  // Both the person and the place are inside the picture.
  await expect(map.getByRole("group", { name: "Map" }).locator("[title]")).toHaveCount(2);
  for (const pin of await map.getByRole("group", { name: "Map" }).locator("[title]").all()) await expect(pin).toBeInViewport({ ratio: 1 });
  await expect(map.getByRole("button", { name: "Share where I am" })).toHaveCount(0);
  await page.waitForTimeout(process.env.SHOTS_DIR ? 8000 : 0);
  await shoot(page, "live-map");
  await expect(map.getByRole("status")).toContainText("is here", { timeout: 55_000 });
  await page.getByRole("button", { name: "Close" }).click();

  await page.getByRole("button", { name: "We're together" }).click();
  await expect(page.getByRole("img", { name: "QR code of your stamp" })).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Simulated");
  await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
  await page.getByRole("button", { name: "See passport" }).click();
  await page.getByRole("link", { name: "Map" }).click();
  await page.getByRole("button", { name: place }).first().click();
  await expect(page.getByRole("heading", { name: place })).toBeVisible();
  await shoot(page, "map-place");
});

test("a proposal can be changed, and the place can be typed", async ({ page }) => {
  await openChatInDemo(page);
  await page.getByRole("button", { name: "You choose the place" }).click();
  const mission = page.getByRole("region", { name: "Your mission" });
  await expect(mission).toContainText("suggests");
  await shoot(page, "chat-proposed");
  await page.getByRole("button", { name: "Change" }).click();
  await page.getByLabel("Time").fill("10:30");
  await page.getByLabel("Place").selectOption("Somewhere else");
  await page.getByLabel("Where, in a few words").fill("Main gate of the campus");
  await page.getByRole("button", { name: /^Suggest it to/ }).click();
  await expect(mission).toContainText("Tomorrow, 10:30");
  await expect(mission).not.toContainText("waiting for");
  await expect(mission).toContainText("Main gate of the campus");
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("main")).toContainText("Tomorrow, 10:30, Main gate of the campus");
});

/** Two phones in one demo, in the chat of a locked mission. */
async function twoPhones(first: Page, second: Page) {
  await enterDemo(first, "New here");
  await first.getByRole("button", { name: "Demo: simulated people" }).click();
  await first.getByRole("button", { name: "Bring a second phone" }).click();
  await first.getByRole("button", { name: "Share link" }).click();
  await expect(first.getByText("Link copied")).toBeVisible();
  await second.goto(await first.evaluate(() => navigator.clipboard.readText()));
  await second.getByRole("button", { name: "Join the demo as a Local" }).click();
  await expect(topName(second)).toHaveAttribute("aria-label", "Alex");
  await first.getByRole("button", { name: "Close" }).click();
  await expect(topName(first)).toHaveAttribute("aria-label", "Sam");
  for (const page of [first, second]) await page.getByRole("button", { name: "Yes, you" }).click();
  for (const page of [first, second]) await page.getByRole("button", { name: "Pick a mission" }).click();
  await expect(async () => {
    for (const page of [first, second]) {
      const yes = page.getByRole("button", { name: "I'm in" });
      if (await yes.isVisible()) await yes.click({ timeout: 1000 });
    }
    await expect(first.getByText("It's a plan!")).toBeVisible({ timeout: 1000 });
  }).toPass();
  for (const page of [first, second]) {
    await page.getByRole("button", { name: "Got it" }).click();
    await page.getByRole("button", { name: "Open chat" }).click();
  }
}

/** A camera that films whatever picture the test gives it. */
async function fakeCamera(page: Page) {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const context = canvas.getContext("2d")!;
      setInterval(() => {
        context.fillStyle = "#777";
        context.fillRect(0, 0, 640, 480);
        const seen = (window as unknown as { seen?: HTMLImageElement }).seen;
        if (seen) context.drawImage(seen, 180, 100, 280, 280);
      }, 100);
      return canvas.captureStream(10);
    };
  });
}

test("two phones share where they are, then one scans the other's QR", async ({ browser }) => {
  const newcomer = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write", "geolocation"], geolocation: { latitude: 45.4642, longitude: 9.19 } });
  const local = await browser.newContext({ permissions: ["geolocation"], geolocation: { latitude: 45.47, longitude: 9.18 } });
  const [first, second] = [await newcomer.newPage(), await local.newPage()];
  await fakeCamera(second);
  await twoPhones(first, second);

  // In five minutes, on the city's clock: the live window is already open.
  const soon = new Date(Date.now() + 5 * 60_000).toLocaleString("sv-SE", { timeZone: "Europe/Rome" });
  await first.getByRole("button", { name: "Pick a time" }).click();
  await first.getByLabel("Day").fill(soon.slice(0, 10));
  await first.getByLabel("Time").fill(soon.slice(11, 16));
  await first.getByRole("button", { name: "Suggest it to Sam" }).click();
  await second.getByRole("button", { name: "Works for me" }).click();

  await first.getByRole("button", { name: "See Sam arrive" }).click();
  await second.getByRole("button", { name: "See Alex arrive" }).click();
  await expect(first.getByRole("dialog").getByRole("status")).toHaveText("Sam isn't on the map yet");
  await second.getByRole("button", { name: "Share where I am" }).click();
  await expect(first.getByRole("dialog").getByRole("status")).toHaveText(/Sam is (here|\d+ min away)/);
  await expect(second.getByRole("dialog").getByRole("status")).toHaveText("Alex isn't on the map yet");
  await shoot(second, "live-sharing");
  await second.getByRole("button", { name: "Stop sharing" }).click();
  await expect(first.getByRole("dialog").getByRole("status")).toHaveText("Sam isn't on the map yet");
  for (const page of [first, second]) await page.getByRole("button", { name: "Close" }).click();

  await first.getByRole("button", { name: "We're together" }).click();
  await shoot(first, "my-code");
  const picture = (await first.getByRole("img", { name: "QR code of your stamp" }).getAttribute("src"))!;
  await second.getByRole("button", { name: "We're together" }).click();
  await second.getByRole("button", { name: "Scan theirs" }).click();
  await shoot(second, "scanner");
  await second.evaluate((src) => {
    const image = new Image();
    image.src = src;
    (window as unknown as { seen: HTMLImageElement }).seen = image;
  }, picture);
  for (const page of [first, second]) await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
  await newcomer.close();
  await local.close();
});

test("without a camera the code can still be typed, and a wrong one says so", async ({ browser }) => {
  const [first, page] = await Promise.all([1, 2].map(async () => (await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] })).newPage()));
  await twoPhones(first, page);
  await page.getByRole("button", { name: "We're together" }).click();
  await page.getByRole("button", { name: "Scan theirs" }).click();
  await expect(page.getByText("The camera isn't available here. Type the code instead.")).toBeVisible();
  await page.getByLabel("Or type the 6 characters").fill("zzzzzz");
  await page.getByRole("button", { name: "Stamp it" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await shoot(page, "no-camera");
  // The complaint is about their code: it does not follow you to your own.
  await page.getByRole("button", { name: "Show my code" }).click();
  await expect(page.getByRole("img", { name: "QR code of your stamp" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  for (const phone of [first, page]) await phone.context().close();
});

test("the QR also works from the phone's own camera app, once", async ({ browser }) => {
  const [first, second] = await Promise.all([1, 2].map(async () => (await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] })).newPage()));
  await twoPhones(first, second);
  await first.getByRole("button", { name: "We're together" }).click();
  const code = (await first.getByRole("dialog").locator("strong").textContent())!;
  const missionId = await first.evaluate(async (src) => {
    const path = "/node_modules/.vite/deps/jsqr.js";
    const { default: jsQR } = await import(/* @vite-ignore */ path).catch(() => ({ default: null }));
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [image.width, image.height];
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
    return new URL(jsQR(data, width, height).data).pathname.split("/").at(-1);
  }, (await first.getByRole("img", { name: "QR code of your stamp" }).getAttribute("src"))!);
  await second.goto(`/stamp/${missionId}#${code}`);
  for (const page of [first, second]) await expect(page.getByRole("heading", { name: "Stamped!" })).toBeVisible();
  await second.goto("/");
  await second.goto(`/stamp/${missionId}#${code}`);
  await expect(second.getByRole("alert")).toBeVisible();
  for (const page of [first, second]) await page.context().close();
});

test("from a post of the city to the first card with a Local", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "City" }).click();
  const post = page.getByRole("article").first();
  await expect(post).toContainText(POSTS.milan[0].title);
  // Luini has a real photo, so it is credited; a post without one says it is an illustration.
  await expect(post).toContainText(`Photo: ${PHOTO_CREDITS["milan-luini"].author}`);
  const illustrated = POSTS.milan.find((p) => !PHOTO_CREDITS[p.key] && !STOCK_PHOTOS[p.key])!;
  await expect(page.getByRole("article", { name: illustrated.title })).toContainText("The picture is an illustration, not this place.");
  await shoot(page, "feed");
  await page.getByRole("article").nth(1).scrollIntoViewIfNeeded();
  await shoot(page, "feed-second");
  const advert = page.getByRole("article", { name: "The Example Café: game night" });
  await advert.scrollIntoViewIfNeeded();
  await expect(advert).toContainText("Sponsored · invented example");
  await shoot(page, "feed-sponsored");

  const mission = (await post.getByText(/^Mission: /).textContent())!.slice("Mission: ".length);
  await post.getByRole("button", { name: "Do this with a Local" }).click();
  await expect(page.getByText(`Saved: ${mission}. Who with?`)).toBeVisible();
  await shoot(page, "discover-saved");
  await sayYes(page);
  await sayYes(page);
  await page.getByRole("button", { name: "Pick a mission" }).click();
  await expect(topName(page)).toHaveAttribute("aria-label", mission);
});

test("the map lists the places, and a post opens its own", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "Passport" }).click();
  await page.getByRole("link", { name: "Map" }).click();
  await expect(page.getByRole("heading", { name: "Your stamps are ticked" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Map" }).getByRole("button", { name: "Luini" })).toBeInViewport();
  await page.waitForTimeout(process.env.SHOTS_DIR ? 2500 : 0);
  await shoot(page, "map");
  await page.getByRole("link", { name: "City" }).click();
  await page.getByRole("article").first().getByRole("link").first().click();
  await expect(page.getByRole("link", { name: "Open in Google Maps" })).toHaveAttribute("href", /google\.com\/maps\/search\/\?api=1/);
});

test("the student badge says that it is simulated, and the picture never leaves the phone", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByRole("button", { name: "Get the student badge" }).click();
  await expect(page.getByRole("dialog")).toContainText("Simulated in this trial version.");
  await shoot(page, "student");
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") sent.push(request.url());
  });
  await page.getByLabel(/Choose a screenshot/).setInputFiles({ name: "portal.png", mimeType: "image/png", buffer: await sharp({ create: { width: 90, height: 60, channels: 3, background: "#336699" } }).png().toBuffer() });
  await page.getByRole("button", { name: "Get the badge" }).click();
  await expect(page.getByRole("dialog")).toContainText("Student (simulated)");
  expect(sent).toEqual([]);
  await shoot(page, "student-on");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("article")).toContainText("Student (simulated)");
  await shoot(page, "profile-badge");
});

test("every city has its feed and its map", async ({ page }) => {
  for (const city of CITIES) {
    await page.goto("/");
    await page.getByRole("button", { name: "Try the demo" }).click();
    await page.getByRole("group", { name: "City" }).getByRole("button", { name: city.name }).click();
    await page.getByRole("button", { name: "Local", exact: true }).click();
    await page.getByRole("link", { name: "City" }).click();
    await expect(page.getByRole("article")).toHaveCount(POSTS[city.key].length + 1);
    await expect(page.getByRole("button", { name: "Show this to someone new" }).first()).toBeVisible();
    await shoot(page, `feed-${city.key}`);
    await page.getByRole("link", { name: "Map", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Map of ${city.name}` })).toBeVisible();
    await page.waitForTimeout(process.env.SHOTS_DIR ? 1500 : 0);
    await shoot(page, `map-${city.key}`);
    await page.getByRole("button", { name: "Demo: simulated people" }).click();
    await page.getByRole("button", { name: "Exit demo" }).click();
    await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
  }
});
