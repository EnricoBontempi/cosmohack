import { expect, test, type Browser, type Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import sharp from "sharp";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import type { CityId } from "../../shared/catalog";
import { LISTINGS } from "../../shared/market/catalog";
import { cityClock } from "../../shared/meeting";

// Real people use Bangkok, Paris, Mumbai and New York: no other test depends on who is there. Demo worlds are their own.

const client = new ConvexHttpClient("http://127.0.0.1:3210");
const together = { skipQueue: true };
const dir = process.env.SHOTS_DIR;
const today = () => cityClock(Date.now(), "Europe/Paris").day;

type Who = { token: string; profileId: Id<"profiles">; nickname: string };

const picture = (width = 900, height = 1600, background = "#8a5a2b") =>
  sharp({ create: { width, height, channels: 3, background } }).jpeg().toBuffer();
const asFile = (name: string, buffer: Buffer) => ({ name, mimeType: "image/jpeg", buffer });
const newId = () => crypto.randomUUID();

/** A real person with a photo, made straight on the server: these tests are about what comes after. */
async function person(cityId: CityId, nickname: string): Promise<Who> {
  const token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");
  await client.mutation(
    api.profiles.create,
    {
      token, nickname, adult: true, gender: "undisclosed", homeCountry: "IT", homeCity: "Bari", languages: ["en"],
      prompts: [{ key: "place", text: "the coffee is good" }, { key: "along", text: "you walk fast" }],
      cityId, role: "new", university: "Other", arriveMonth: "2027-01", leaveMonth: "2027-06", topics: ["food"],
    },
    together,
  );
  const url = await client.mutation(api.profiles.getUploadUrl, { token }, together);
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: new Uint8Array(await picture(4, 5)) });
  const { storageId } = (await response.json()) as { storageId: Id<"_storage"> };
  await client.mutation(api.profiles.setPhotos, { token, photos: [{ storageId }] }, together);
  const me = await client.query(api.profiles.me, { token });
  return { token, profileId: me!.profileId, nickname };
}

const ZONE: Partial<Record<CityId, string>> = { bangkok: "Ari", paris: "Bastille", mumbai: "Bandra", newyork: "Astoria", tokyo: "Koenji" };

type Over = { price?: number | null; title?: string; photo?: Buffer };

/** A listing published straight on the server. */
async function listing(by: { token: string }, cityId: CityId, title: string, over: Over = {}): Promise<Id<"listings">> {
  const bytes = new Uint8Array(over.photo ?? (await picture())).buffer;
  const { photoId } = await client.mutation(api.market.addPhoto, { token: by.token, bytes, requestId: newId() }, together);
  return await client.mutation(
    api.market.create,
    {
      token: by.token, requestId: newId(), title, description: "A thing in good shape, looking for a new home.", category: "home",
      condition: "good", items: [], price: over.price === undefined ? 25 : over.price, zone: ZONE[cityId]!, pickupFrom: today(), photos: [photoId],
    },
    together,
  );
}

const read = (who: Who, listingId: string) => client.query(api.market.get, { token: who.token, listingId });
const chatsOf = async (who: Who) => (await client.query(api.marketChats.list, { token: who.token }))!;

/** A phone of its own, already signed in as them. The safety reminder was seen: the demo test covers it. */
async function phone(browser: Browser, who: Who, path: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.addInitScript((token) => {
    localStorage.setItem("mylocal.token.real", token);
    localStorage.setItem("mylocal.mode", "real");
    localStorage.setItem("mylocal.marketSafety", JSON.stringify({ token, ids: ["shown"] }));
  }, who.token);
  await page.goto(path);
  return page;
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const chatLog = (page: Page) => page.getByRole("log", { name: "Messages" });
const feedOf = (page: Page, city: string) => page.getByRole("main", { name: `Listings in ${city}` });
const heading = (page: Page, name: string) => page.getByRole("heading", { name, exact: true });
const GONE = "This isn't here anymore.";

async function say(page: Page, text: string) {
  await page.getByRole("textbox", { name: "Message" }).fill(text);
  await button(page, "Send").click();
  await expect(chatLog(page)).toContainText(text);
}

/** Writes the first message from the page of a listing. */
async function ask(page: Page, text: string) {
  await button(page, "Message seller").click();
  await say(page, text);
}

async function enterDemo(page: Page, city = "Milan") {
  await page.goto("/");
  await button(page, "Try UniMarket").click();
  await button(page, city).click();
  await button(page, "New here").click();
  await expect(feedOf(page, city)).toBeVisible();
}

/** Nothing sideways, at the design sizes and on the narrowest phone, and the four sections whole. */
async function fits(page: Page, name: string, sections = true) {
  const size = page.viewportSize()!;
  for (const [width, height] of [[390, 844], [360, 640], [320, 640], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() =>
      [document.documentElement, ...document.querySelectorAll("main, footer, header, form, dialog")]
        .filter((box) => box.scrollWidth > box.clientWidth + 1 && box.clientWidth > 0)
        .map((box) => `${box.tagName} ${box.scrollWidth}>${box.clientWidth}`),
    );
    expect(overflow, `${name} at ${width}`).toEqual([]);
    if (sections) {
      for (const section of ["Meet Your Local", "Housing", "Plans", "UniMarket"]) {
        await expect(page.getByRole("link", { name: section, exact: true })).toBeInViewport({ ratio: 1 });
      }
      // Whole also means that the logo and the avatar cover none of the four names.
      const [mark, avatar, first, last] = await Promise.all(
        ["UniLife home", "Your profile", "Meet Your Local", "UniMarket"].map((link) => page.getByRole("link", { name: link, exact: true }).boundingBox()),
      );
      expect(first!.x, `${name} at ${width}`).toBeGreaterThanOrEqual(mark!.x + mark!.width - 4);
      expect(last!.x + last!.width, `${name} at ${width}`).toBeLessThanOrEqual(avatar!.x + 1);
    }
    if (dir) await page.screenshot({ path: `${dir}/market-${name}-${width}.png` });
  }
  await page.setViewportSize(size);
}

test("demo: scroll, filter, open, meet the seller, ask a question and type freely", async ({ page }) => {
  await page.goto("/");
  await fits(page, "door", false);
  await enterDemo(page);
  const feed = feedOf(page, "Milan");
  const cards = feed.getByRole("article");
  await expect(cards).toHaveCount(10);
  await expect(cards.first()).toBeInViewport();
  await fits(page, "feed");

  await feed.focus();
  await page.keyboard.press("ArrowDown");
  await expect(cards.nth(1)).toBeInViewport({ ratio: 0.9 });
  await page.keyboard.press("Enter");
  await expect(page.getByRole("group", { name: "Photos" })).toBeVisible();
  await page.getByRole("link", { name: "Back" }).click();
  // Back on the same card.
  await expect(cards.nth(1)).toBeInViewport({ ratio: 0.9 });

  await button(page, "Filters").click();
  await button(page, "Kitchen").click();
  await fits(page, "filters", false);
  await button(page, "Show 2 listings").click();
  await expect(cards).toHaveCount(2);
  await button(page, "Filters (1)").click();
  await button(page, "Clear filters").click();
  await button(page, "Show 10 listings").click();
  await button(page, "Free").click();
  await expect(cards).toHaveCount(2);
  await button(page, "Free").click();

  // Somebody with two listings: from one to the other through their page.
  const theirs = LISTINGS.filter((item) => item.seller === "milan-tommaso");
  await feed.getByRole("link", { name: theirs[0].title }).click();
  await expect(page.getByText("Sample listing. The photo is an illustration.")).toBeVisible();
  await fits(page, "listing", false);
  await page.getByRole("link", { name: /Tommaso/ }).click();
  await expect(page.getByText("Simulated person. Replies are scripted.")).toBeVisible();
  await fits(page, "seller", false);
  await page.getByRole("list", { name: "Listings" }).getByRole("link", { name: new RegExp(theirs[1].title) }).click();
  await expect(heading(page, theirs[1].title)).toBeVisible();

  await button(page, "Message seller").click();
  await button(page, "What condition is it in?").click();
  await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue("What condition is it in?");
  await fits(page, "first-message", false);
  await button(page, "Send").click();
  // The reminder, once.
  await button(page, "Got it").click();
  const log = chatLog(page);
  await expect(log).toContainText(theirs[1].chat.condition);
  await say(page, "Could you do ten?");
  await expect(log).toContainText("Thanks for writing! What I can tell you");
  await fits(page, "chat", false);

  await page.reload();
  await expect(log).toContainText("Could you do ten?");
  await expect(button(page, "Got it")).toHaveCount(0);
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("list", { name: "Chats" })).toContainText(theirs[1].title);
  await fits(page, "chats");
});

test("demo: what I publish gets three requests from three people, and stays mine", async ({ page }) => {
  await enterDemo(page);
  await page.getByRole("link", { name: "Sell", exact: true }).click();
  await button(page, "Preview").click();
  await expect(page.getByRole("alert").first()).toBeInViewport();
  await fits(page, "form-errors", false);

  await page.getByLabel("Add photos").setInputFiles([asFile("a.jpg", await picture()), asFile("b.jpg", await picture(1600, 900, "#2b5a8a"))]);
  await expect(page.locator('img[data-state="ready"]')).toHaveCount(2);
  await page.getByRole("textbox", { name: "Title" }).fill("Blue reading lamp");
  await page.getByLabel("Category").selectOption("furniture");
  await button(page, "Good").click();
  await page.getByRole("textbox", { name: "Description" }).fill("Warm light, works well, bulb included.");
  await page.getByRole("textbox", { name: /^Price/ }).fill("0");
  await page.getByLabel("Zone").selectOption("Piola");
  await button(page, "Preview").click();
  await expect(page.getByText("Choose Give away for a gift.")).toBeVisible();
  await page.getByRole("textbox", { name: /^Price/ }).fill("12,50");
  await button(page, "Preview").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByRole("textbox", { name: /^Price/ }).fill("12");

  // Leaving asks first, by a link and by "back", and keeping keeps everything.
  await page.getByRole("link", { name: "Back" }).click();
  await button(page, "Keep editing").click();
  await page.goBack();
  await button(page, "Keep editing").click();
  await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("Blue reading lamp");

  await button(page, "Preview").click();
  await expect(page.getByText("Everyone with a profile in Milan will see this listing")).toBeVisible();
  await expect(heading(page, "Blue reading lamp").first()).toBeVisible();
  await fits(page, "preview", false);
  await button(page, "Publish").dblclick();
  await expect(page.getByRole("status").filter({ hasText: "It's up." })).toBeVisible();
  await fits(page, "published", false);

  await page.getByRole("link", { name: "Back" }).click();
  await page.getByRole("link", { name: /Chats$/ }).click();
  const chats = page.getByRole("list", { name: "Chats" }).getByRole("listitem");
  await expect(chats).toHaveCount(3, { timeout: 60_000 });
  const names = await chats.locator("strong + span").allTextContents();
  expect(new Set(names).size).toBe(3);

  await chats.nth(1).getByRole("link").click();
  await button(page, "Got it").click();
  await expect(chatLog(page)).toContainText("Simulated person");
  await page.getByRole("link", { name: "Back" }).click();
  await chats.nth(0).getByRole("link").click();
  await say(page, "Yes, it is still here!");
  await expect(chatLog(page)).toContainText("Thanks for getting back to me!");

  await page.getByRole("link", { name: "Back" }).click();
  await page.getByRole("link", { name: "My items" }).click();
  const mine = page.getByRole("listitem", { name: "Blue reading lamp" });
  await expect(mine).toContainText("Available · 3 chats");
  await expect(page.getByRole("region", { name: "On UniMarket" }).getByRole("listitem")).toHaveCount(1);
  await fits(page, "mine");
});

test("two real people: publish, find, write, and see every change in the chat", async ({ browser }) => {
  const sam = await person("bangkok", "Sam");
  const rita = await person("bangkok", "Rita");
  const seller = await phone(browser, sam, "/market/new");
  await seller.getByLabel("Add photos").setInputFiles([asFile("a.jpg", await picture(1000, 1000))]);
  await expect(seller.locator('img[data-state="ready"]')).toHaveCount(1);
  await seller.getByRole("textbox", { name: "Title" }).fill("Rain jacket and boots");
  await seller.getByLabel("Category").selectOption("other");
  await button(seller, "Like new").click();
  await button(seller, "A kit").click();
  await seller.getByRole("textbox", { name: "Item 1" }).fill("Rain jacket");
  await seller.getByRole("textbox", { name: "Item 2" }).fill("Pair of boots");
  await seller.getByRole("textbox", { name: "Description" }).fill("Both kept me dry all winter.");
  await seller.getByRole("textbox", { name: /^Price \(฿ · THB\)/ }).fill("200");
  await seller.getByLabel("Zone").selectOption("Ari");
  await button(seller, "Preview").click();
  await button(seller, "Publish").click();
  await expect(seller.getByText("It's up.")).toBeVisible();
  const listingUrl = seller.url();

  const buyer = await phone(browser, rita, "/market");
  await feedOf(buyer, "Bangkok").getByRole("link", { name: "Rain jacket and boots" }).click();
  await expect(buyer.getByText("฿200 · THB")).toBeVisible();
  await expect(buyer.getByText("Pair of boots")).toBeVisible();
  await ask(buyer, "Do the boots run small?");
  const chatUrl = buyer.url();

  await seller.getByRole("link", { name: "Back" }).click();
  await seller.getByRole("link", { name: /Chats$/ }).click();
  await expect(seller.getByRole("img", { name: "New messages" }).first()).toBeVisible();
  await seller.getByRole("list", { name: "Chats" }).getByRole("link").click();
  await say(seller, "They are true to size.");
  await expect(chatLog(buyer)).toContainText("They are true to size.");

  // A new price and title, typed in the form, reach the chat of the other without a reload.
  await seller.goto(`${listingUrl}/edit`);
  await seller.getByRole("textbox", { name: /^Price/ }).fill("150");
  await button(seller, "Save changes").click();
  await expect(seller.getByText("฿150 · THB")).toBeVisible();
  await expect(chatLog(buyer)).toContainText("Price changed from ฿200 to ฿150");
  await expect(buyer.getByRole("main").getByRole("link", { name: /฿150/ })).toBeVisible();

  await seller.goto(chatUrl);
  await button(seller, "Mark as reserved").click();
  await expect(chatLog(buyer)).toContainText("Marked as reserved");
  await button(seller, "Mark as sold").click();
  await expect(chatLog(buyer)).toContainText("Marked as sold");
  await expect(buyer.getByText(/You can still write until/)).toBeVisible();
  await fits(buyer, "chat-changes", false);
  // Nobody here is simulated: only what the two wrote.
  await expect(chatLog(buyer)).not.toContainText("Simulated");

  await buyer.goto(listingUrl);
  await button(buyer, "Open chat").click();
  await expect(buyer).toHaveURL(chatUrl);
  expect((await chatsOf(rita)).length).toBe(1);
});

test("two buyers of one listing have two chats, and neither sees the other's", async ({ browser }) => {
  const [owner, first, second] = [await person("bangkok", "Owen"), await person("bangkok", "Ada"), await person("bangkok", "Bea")];
  const id = await listing(owner, "bangkok", "Folding chair", { price: 75 });
  const one = await phone(browser, first, `/market/${id}`);
  const two = await phone(browser, second, `/market/${id}`);
  await ask(one, "First in line here");
  await ask(two, "Second one asking");
  await two.goto(one.url());
  await expect(heading(two, GONE)).toBeVisible();
  const chats = await chatsOf(owner);
  expect(chats.map((chat) => chat.other.nickname).sort()).toEqual(["Ada", "Bea"]);
});

test("at the same moment, five times over: one chat, no sale undone by a message, no edit lost", async () => {
  test.setTimeout(120_000);
  const owner = await person("paris", "Olga");
  for (let round = 1; round <= 5; round++) {
    const buyer = await person("paris", `Buyer${round}`);
    const id = await listing(owner, "paris", `Same moment ${round}`);
    const start = () => client.mutation(api.marketChats.start, { token: buyer.token, listingId: id, text: "Me!", requestId: newId() }, together);
    const [a, b] = await Promise.all([start(), start()]);
    expect(a).toBe(b);
    expect(await client.query(api.marketChats.messages, { token: buyer.token, chatId: a })).toHaveLength(2);

    const late = await person("paris", `Late${round}`);
    const version = (await read(owner, id))!.version;
    const [asked, sold] = await Promise.allSettled([
      client.mutation(api.marketChats.start, { token: late.token, listingId: id, text: "Still there?", requestId: newId() }, together),
      client.mutation(api.market.setStatus, { token: owner.token, listingId: id, status: "sold", version }, together),
    ]);
    expect(sold.status).toBe("fulfilled");
    // Either the chat was born before the sale and stays writable, or it was never born.
    const born = await chatsOf(late);
    if (asked.status === "fulfilled") expect(born).toHaveLength(1);
    else {
      expect(String(asked.reason)).toContain("LISTING_CLOSED");
      expect(born).toHaveLength(0);
    }

    const other = await listing(owner, "paris", `Two edits ${round}`);
    const now = (await read(owner, other))!;
    const edit = (price: number) =>
      client.mutation(
        api.market.update,
        {
          token: owner.token, listingId: other, version: now.version, title: now.title, description: now.description,
          category: now.category, condition: now.condition, items: now.items, price, zone: now.zone,
          pickupFrom: now.pickupFrom, photos: now.photos.map((photo) => photo.photoId),
        },
        together,
      );
    const results = await Promise.allSettled([edit(10), edit(20)]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(String((results.find((result) => result.status === "rejected") as PromiseRejectedResult).reason)).toContain("STALE");
    // Room for the next round: at most ten listings at a time.
    await client.mutation(api.market.remove, { token: owner.token, listingId: other }, together);
  }
});

test("two tabs edit the same listing: the second is told, and keeps what it typed", async ({ browser }) => {
  const owner = await person("paris", "Iris");
  const id = await listing(owner, "paris", "Kettle");
  const one = await phone(browser, owner, `/market/${id}/edit`);
  const two = await phone(browser, owner, `/market/${id}/edit`);
  await two.getByRole("textbox", { name: "Title" }).fill("Kettle, barely used");
  await one.getByRole("textbox", { name: /^Price/ }).fill("9");
  await button(one, "Save changes").click();
  await expect(one.getByText("€9 · EUR")).toBeVisible();
  await button(two, "Save changes").click();
  await expect(two.getByRole("alert")).toContainText("Things moved. Take another look.");
  await expect(two.getByRole("textbox", { name: "Title" })).toHaveValue("Kettle, barely used");
  await fits(two, "conflict", false);
  await button(two, "Keep mine and save").click();
  await expect(heading(two, "Kettle, barely used")).toBeVisible();
});

test("states and removal: the other sees it gone, and the chat says why", async ({ browser }) => {
  const owner = await person("mumbai", "Mira");
  const buyer = await person("mumbai", "Noah");
  const id = await listing(owner, "mumbai", "Yoga mat", { price: 500 });
  const page = await phone(browser, buyer, `/market/${id}`);
  await ask(page, "Is it thick?");
  const chatUrl = page.url();
  const watcher = await phone(browser, buyer, `/market/${id}`);

  const mine = await phone(browser, owner, "/market/mine");
  const row = mine.getByRole("listitem", { name: "Yoga mat" });
  await row.getByRole("button", { name: "Mark as sold" }).click();
  await expect(mine.getByRole("region", { name: "Past" })).toContainText("Yoga mat");
  await row.getByRole("button", { name: "Make available again" }).click();
  await expect(mine.getByRole("region", { name: "On UniMarket" })).toContainText("Yoga mat");
  await row.getByRole("button", { name: "Remove" }).click();
  await mine.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
  await expect(mine.getByText("Got something someone else could use?")).toBeVisible();
  await fits(mine, "mine-empty");

  await expect(heading(watcher, GONE)).toBeVisible();
  await expect(chatLog(page)).toContainText("The listing was removed");
  await expect(page.getByRole("main")).toContainText("Yoga mat");
  await expect(page.getByRole("main").getByRole("link", { name: /Yoga mat/ })).toHaveCount(0);
  await expect(page).toHaveURL(chatUrl);
});

test("blocking from the chat hides listing and chat from both, until undone", async ({ browser }) => {
  const owner = await person("mumbai", "Dev");
  const buyer = await person("mumbai", "Ines");
  const id = await listing(owner, "mumbai", "Study chair");
  const page = await phone(browser, buyer, `/market/${id}`);
  await ask(page, "Still around?");
  const chatUrl = page.url();
  const theirs = await phone(browser, owner, chatUrl);
  await expect(chatLog(theirs)).toContainText("Still around?");

  await page.getByRole("button", { name: "More options" }).click();
  await button(page, "Block").click();
  await button(page, "Block").click();
  await expect(page.getByText("No chats yet. Ask about something you like.")).toBeVisible();
  await fits(page, "chats-empty");
  await expect(heading(theirs, GONE)).toBeVisible();
  await page.goto(`/market/${id}`);
  await expect(heading(page, GONE)).toBeVisible();

  await client.mutation(api.safety.unblock, { token: buyer.token, profileId: owner.profileId }, together);
  await expect(heading(page, "Study chair")).toBeVisible();
  await expect(chatLog(theirs)).toContainText("Still around?");
});

test("the seller deletes their account: listing and chat are gone for the other", async ({ browser }) => {
  const owner = await person("mumbai", "Gone");
  const buyer = await person("mumbai", "Stays");
  const id = await listing(owner, "mumbai", "Water filter");
  const page = await phone(browser, buyer, `/market/${id}`);
  await ask(page, "How old is it?");
  const list = await phone(browser, buyer, "/market");
  await expect(feedOf(list, "Mumbai").getByRole("link", { name: "Water filter" })).toBeVisible();

  await client.mutation(api.profiles.deleteMe, { token: owner.token }, together);
  await expect(heading(page, GONE)).toBeVisible();
  await expect(list.getByRole("link", { name: "Water filter" })).toHaveCount(0);
  expect(await chatsOf(buyer)).toEqual([]);
});

test("addresses that lead nowhere, another world, and no profile", async ({ browser, page }) => {
  await page.goto("/market/chats");
  await expect(button(page, "Try UniMarket")).toBeVisible();
  await enterDemo(page);
  const demoListing = await feedOf(page, "Milan").getByRole("article").first().getByRole("link").getAttribute("href");
  const real = await person("newyork", "Nora");
  for (const path of [demoListing!, "/market/nothing-here", "/market/seller/nothing", "/market/chats/nothing", `${demoListing}/edit`]) {
    const other = await phone(browser, real, path);
    await expect(heading(other, GONE)).toBeVisible();
    await other.context().close();
  }
});

test("four sections: the choice is remembered and the pictures of any shape fit", async ({ browser, page }) => {
  const owner = await person("newyork", "Pia");
  const me = await person("newyork", "Quinn");
  await listing(owner, "newyork", "A very long title for a thing that needs two whole lines", { photo: await picture(1600, 900) });
  await listing(owner, "newyork", "Square mirror", { price: null, photo: await picture(1000, 1000, "#335533") });
  const own = await phone(browser, me, "/market");
  await expect(feedOf(own, "New York").getByRole("article")).toHaveCount(2);
  await fits(own, "shapes");
  for (const [section, path] of [["Plans", "plans"], ["Housing", "housing"], ["UniMarket", "market"]]) {
    await own.getByRole("link", { name: section, exact: true }).click();
    // The screen is there, not only asked for.
    await expect(own).toHaveURL(new RegExp(`/${path}$`));
    await expect(own.getByRole("link", { name: section, exact: true })).toHaveAttribute("aria-current", "page");
  }
  await own.goto("/");
  await expect(own).toHaveURL(/\/market$/);

  // The widest price, in the demo of Tokyo.
  await enterDemo(page, "Tokyo");
  const token = (await page.evaluate(() => localStorage.getItem("mylocal.token.demo")))!;
  await listing({ token }, "tokyo", "Road bike", { price: 80_000 });
  await expect(page.getByText("¥80,000")).toBeVisible();
  await fits(page, "yen");
});
