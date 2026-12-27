import { expect, test, type Locator, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sampleSnapshots } from "../../shared/housing/fixtures";
import { enterDemo } from "./demo.helpers";
import { createProfile } from "./join.helpers";
import { shoot } from "./screens";

const cards = (page: Page) => page.getByRole("main").getByRole("article");
const card = (page: Page, name: RegExp) => page.getByRole("article", { name });
const A1 = /^Private room in Città Studi, €600/;

/** Opens the filter panel, does something in it and goes back to the homes. */
async function inFilters(page: Page, act: (panel: Locator) => Promise<unknown>) {
  await page.getByRole("button", { name: /^Filters/ }).click();
  const panel = page.getByRole("dialog", { name: "Filters" });
  await act(panel);
  await panel.getByRole("button", { name: /^Show \d+ homes?$/ }).click();
  await expect(panel).toHaveCount(0);
}

const setRent = (page: Page, rent: string) => inFilters(page, (panel) => panel.getByLabel("Max rent per month (€)").fill(rent));
const tab = (page: Page, name: string) => page.getByRole("navigation", { name: "Housing" }).getByRole("link", { name, exact: true });

async function openHousing(page: Page) {
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "Housing" }).click();
  await expect(cards(page)).toHaveCount(4);
}

test("housing: filter, save, reload, open the sample source and remove", async ({ page }) => {
  await openHousing(page);
  await expect(page.getByRole("button", { name: "Demo: simulated listings" })).toBeVisible();
  await expect(card(page, A1)).toContainText("Sample listing");
  await shoot(page, "housing-feed");

  await page.getByRole("button", { name: "Rooms" }).click();
  await setRent(page, "600");
  await expect(cards(page)).toHaveCount(1);
  await card(page, A1).getByRole("button", { name: "Save" }).click();
  await expect(card(page, A1).getByRole("button", { name: "Saved" })).toBeVisible();
  await shoot(page, "housing-filtered");

  await setRent(page, "1");
  await expect(page.getByText("No homes match your filters.")).toBeVisible();
  await shoot(page, "housing-no-match");
  // Saved homes stay within reach, and the filters are still there on the way back.
  await page.getByRole("link", { name: "Saved (1)" }).click();
  await expect(cards(page)).toHaveCount(1);
  await tab(page, "Homes").click();
  await expect(page.getByText("No homes match your filters.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards(page)).toHaveCount(4);

  await page.reload();
  await expect(card(page, A1).getByRole("button", { name: "Saved" })).toBeVisible();
  await page.getByRole("link", { name: "Saved (1)" }).click();
  await shoot(page, "housing-saved");
  const opened = page.waitForEvent("popup");
  await card(page, A1).getByRole("link", { name: "Open sample source" }).click();
  const source = await opened;
  await expect(source.getByRole("heading", { name: "Private room in Città Studi" })).toBeVisible();
  await expect(source.getByText("No home here is real.")).toBeVisible();
  await shoot(source, "housing-sample");
  await source.goto("/housing/sample/sample-a/nothing");
  await expect(source.getByText("This sample listing isn't available.")).toBeVisible();
  await source.close();

  await card(page, A1).getByRole("button", { name: "Saved" }).click();
  await expect(page.getByText("No saved homes yet.")).toBeVisible();
  await shoot(page, "housing-saved-empty");
  await page.getByRole("link", { name: "Browse homes" }).click();
  await page.getByRole("link", { name: "Meet Your Local" }).click();
  await expect(page.getByRole("heading", { name: /^Locals in / })).toBeVisible();
});

test("housing: resetting the demo forgets the saves, and the real app has no samples", async ({ page }) => {
  await openHousing(page);
  await card(page, A1).getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("link", { name: "Saved (1)" })).toBeVisible();
  await page.getByRole("button", { name: "Demo: simulated listings" }).click();
  await page.getByRole("button", { name: "Reset demo" }).click();
  // A new demo, still in Housing.
  await expect(tab(page, "Saved (0)")).toBeVisible();
  await expect(cards(page)).toHaveCount(4);

  await page.getByRole("button", { name: "Demo: simulated listings" }).click();
  await page.getByRole("button", { name: "Exit demo" }).click();
  await page.goto("/housing");
  await expect(page.getByRole("heading", { name: "Real homes aren't open here yet" })).toBeVisible();
  await expect(cards(page)).toHaveCount(0);
});

test("housing: somebody set in Paris sees the homes, and that they are in Milan", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("button", { name: "Demo: simulated people" }).click();
  await page.getByRole("button", { name: "Change city or role" }).click();
  await page.getByRole("button", { name: "Paris" }).click();
  await page.getByRole("button", { name: "New here", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Locals in Paris" })).toBeVisible();
  await page.getByRole("link", { name: "Housing" }).click();
  await expect(page.getByText("Housing covers Milan only for now. You stay in Paris for everything else.")).toBeVisible();
  await expect(cards(page)).toHaveCount(4);
  await shoot(page, "housing-outside");
  await page.getByRole("link", { name: "Meet Your Local" }).click();
  await expect(page.getByRole("heading", { name: "Locals in Paris" })).toBeVisible();
});

test("housing: a real profile sees no listings and never the samples", async ({ page }) => {
  await createProfile(page, { city: "Milan", role: "I know this place", nickname: "Irene" });
  await page.getByRole("link", { name: "Housing" }).click();
  await expect(page.getByRole("heading", { name: "Real homes aren't open here yet" })).toBeVisible();
  await shoot(page, "housing-real");
  await page.goto("/housing/sample/sample-a/A1");
  await expect(page.getByText("This sample listing isn't available.")).toBeVisible();
});

/** The id of this demo's world, read where a person would: in the invitation. */
async function worldId(page: Page) {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: /^Demo: simulated/ }).click();
  await page.getByRole("button", { name: "Bring a second phone" }).click();
  await page.getByRole("button", { name: "Share link" }).click();
  await expect(page.getByRole("status")).toHaveText("Link copied");
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("link", { name: "Housing" }).click();
  return new URL(link).searchParams.get("demo")!;
}

/** Writes extra rows straight into the local test database. */
function addRows(table: string, rows: object[]) {
  const file = join(mkdtempSync(join(tmpdir(), "housing-")), "rows.jsonl");
  writeFileSync(file, rows.map((row) => JSON.stringify(row)).join("\n"));
  execFileSync("npx", ["convex", "import", "--table", table, "--append", "-y", file], { stdio: "pipe" });
}

test("housing: photos, the page of a home, and the way back to the same card", async ({ page }) => {
  await openHousing(page);
  const a1 = card(page, A1);
  await expect(a1).toContainText("€680 with known costs");
  await expect(a1).toContainText("Available from 1 February 2027");
  await a1.getByRole("button", { name: "Next photo" }).click();
  await expect(a1.getByText("2 / 2")).toBeVisible();
  await expect(a1.getByRole("button", { name: "Next photo" })).toBeDisabled();

  // The picture opens whole, moves with the arrows and closes with Escape.
  await a1.getByRole("button", { name: "Open photo 2 of 2" }).click();
  const viewer = page.getByRole("dialog", { name: "Photos" });
  await expect(viewer.getByRole("img", { name: "Drawing of a kitchen" })).toBeInViewport();
  await shoot(page, "housing-viewer");
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.getByText("1 / 2")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);

  await a1.getByRole("link", { name: "Private room in Città Studi" }).click();
  await expect(page).toHaveURL(/\/housing\/home\/sample-a\/A1$/);
  const costs = page.getByRole("region", { name: "Costs" });
  await expect(costs).toContainText("Known monthly subtotal: €680");
  await expect(costs).toContainText("€1,200 once");
  await expect(page.getByRole("main")).toContainText("This home is made up");
  await shoot(page, "housing-home");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();
  await page.getByRole("button", { name: "Saved" }).click();
  // The address of a home opens it on its own, and a home that isn't there says so.
  await page.reload();
  await expect(costs).toBeVisible();
  await page.goto("/housing/home/sample-a/nothing");
  await expect(page.getByText("This home isn't listed any more.")).toBeVisible();
  await page.getByRole("link", { name: "Browse homes" }).click();

  // The rent filter looks at the rent: €600 passes even if the known subtotal is €680.
  await setRent(page, "600");
  await expect(cards(page)).toHaveCount(1);
  await expect(page.getByText("up to €600")).toBeVisible();
  await setRent(page, "");

  await page.route("**/housing/bathroom.svg", (route) => route.abort());
  const b1 = card(page, /^Private room in Navigli/);
  await b1.getByRole("button", { name: "Next photo" }).click();
  await expect(b1.getByText("Photo unavailable")).toBeVisible();
  await shoot(page, "housing-broken-photo");

  const world = await worldId(page);
  const [first] = sampleSnapshots()[0].offers;
  addRows(
    "housingOffers",
    Array.from({ length: 8 }, (_, i) => ({
      ...first,
      externalId: `X${i}`,
      url: `/housing/sample/sample-a/X${i}`,
      zone: `Zone ${i}`,
      photos: [],
      world,
      status: "active",
      groupKey: `sample-a:X${i}`,
      firstSeenAt: 1,
      lastSeenAt: 1,
    })),
  );
  await expect(cards(page)).toHaveCount(12);
  await expect(page.getByRole("heading", { name: "12 homes in Milan" })).toBeVisible();

  const far = card(page, /^Private room in Zone 5/);
  await far.getByRole("button", { name: "Save" }).click();
  await expect(far.getByRole("button", { name: "Saved" })).toBeVisible();
  await expect(far.getByText("Photo unavailable")).toBeVisible();
  // Playwright scrolls to what it clicks: do it now, so the measure is taken after.
  await far.getByRole("link", { name: "Private room in Zone 5" }).scrollIntoViewIfNeeded();
  const height = async () => Math.round((await far.boundingBox())!.y);
  const before = await height();
  const same = () => expect.poll(async () => Math.abs((await height()) - before)).toBeLessThanOrEqual(2);

  // Saved, the page of the home, the other half of UniLife, a reload: always back to the same place.
  await tab(page, "Saved (1)").click();
  await tab(page, "Homes").click();
  await same();
  await far.getByRole("link", { name: "Private room in Zone 5" }).click();
  await page.getByRole("link", { name: "Back" }).click();
  await same();
  await page.getByRole("link", { name: "Meet Your Local" }).click();
  await expect(page.getByRole("heading", { name: /^Locals in / })).toBeVisible();
  await page.getByRole("link", { name: "Housing" }).click();
  await same();
  await page.reload();
  await expect(cards(page)).toHaveCount(12);
  await same();

  // Other filters start from the first home.
  await page.getByRole("button", { name: "Flats" }).click();
  await expect.poll(() => page.getByRole("main").evaluate((main) => main.scrollTop)).toBe(0);
});

test("housing: a guest needs no profile, and keeps what they saved when they make one", async ({ page }) => {
  // Made up, and without photos: tests never ask the real site for anything.
  const home = {
    source: "milanolocare", externalId: "7", cityId: "milan", kind: "apartment", zone: "Isola", rentCents: 90_000, availableFrom: "now",
    costs: { condo: { type: "unknown" }, utilities: { type: "unknown" } }, photos: [], notes: [], url: "https://www.milanolocare.it/immobile/seven/",
  };
  run("housingSources:applySnapshot", { world: "real", source: "milanolocare", offers: [home], takenAt: Date.now(), complete: true });
  await page.goto("/");
  await page.getByRole("button", { name: "Browse homes" }).click();
  const flat = card(page, /^Entire flat in Isola, €900/);
  await expect(flat).toBeVisible();
  await flat.getByRole("button", { name: "Save" }).click();
  await expect(tab(page, "Saved (1)")).toBeVisible();
  await page.reload();
  await expect(tab(page, "Saved (1)")).toBeVisible();

  await page.getByRole("link", { name: "Your profile" }).click();
  await expect(page.getByRole("heading", { name: "You're a guest" })).toBeVisible();
  await shoot(page, "guest");
  // Trying the demo and leaving it doesn't touch them either.
  await enterDemo(page, "New here");
  await page.getByRole("button", { name: "Demo: simulated people" }).click();
  await page.getByRole("button", { name: "Exit demo" }).click();
  await createProfile(page, { city: "Milan", role: "I just got here", nickname: "Remo" });
  await page.getByRole("link", { name: "Housing" }).click();
  await expect(tab(page, "Saved (1)")).toBeVisible();

  // Deleting everything takes the saves away too.
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete everything" }).click();
  await page.getByRole("button", { name: "Browse homes" }).click();
  await expect(flat).toBeVisible();
  await expect(tab(page, "Saved (0)")).toBeVisible();
  run("housingSources:revoke", { world: "real", source: "milanolocare" });
  await expect(page.getByRole("heading", { name: "Real homes aren't open here yet" })).toBeVisible();
});

const distances = (page: Page, name: RegExp) => card(page, name).getByRole("list", { name: "Distances" });

test("housing: destinations, radius, and a point of one's own that goes nowhere", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  page.on("websocket", (socket) => socket.on("framesent", (frame) => sent.push(String(frame.payload))));
  await openHousing(page);
  // The university of the profile is there from the start.
  await expect(distances(page, A1)).toContainText(/Straight-line distance: 0\.5 km/);
  await expect(distances(page, /in Porta Romana/)).toContainText("Approx. distance to area: 3 km");
  await expect(distances(page, /in Bovisa/)).toContainText("Distance unavailable");

  const radius = (km: string) => inFilters(page, (panel) => panel.getByLabel("Radius around the marked one (km)").fill(km));
  await radius("1");
  await expect(cards(page)).toHaveCount(1);
  await expect(page.getByText("2 without an exact position are left out by the radius.")).toBeVisible();
  // Nonsense keeps the last radius that made sense.
  await radius("1x");
  await expect(cards(page)).toHaveCount(1);
  await shoot(page, "housing-radius");

  await radius("1");
  await inFilters(page, async (panel) => {
    await panel.getByText("Add your own point").click();
    await panel.getByLabel("Name of the point").fill("Zia Pina");
    await panel.getByLabel("Latitude").fill("45.451337");
    await panel.getByLabel("Longitude").fill("9.172337");
    await panel.getByRole("button", { name: "Add point" }).click();
    await panel.getByRole("radio", { name: "Zia Pina" }).check();
    await shoot(page, "housing-filters");
  });
  await expect(card(page, /in Navigli/)).toBeVisible();
  await expect(cards(page)).toHaveCount(1);
  await expect(distances(page, /in Navigli/)).toContainText("Zia Pina · Straight-line distance: 0.0 km");

  await card(page, /in Navigli/).getByRole("button", { name: "Save" }).click();
  await page.getByRole("link", { name: "Saved (1)" }).click();
  await expect(distances(page, /in Navigli/)).toContainText("Zia Pina · Straight-line distance: 0.0 km");
  await expect(distances(page, /in Navigli/)).toContainText("Politecnico di Milano, Leonardo");
  await shoot(page, "housing-saved-distances");
  await tab(page, "Homes").click();

  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href]));
  for (const secret of ["Zia Pina", "45.451337", "9.172337"]) {
    expect(stored).not.toContain(secret);
    expect(sent.join("\n")).not.toContain(secret);
  }
  expect(sent.length).toBeGreaterThan(0);

  await inFilters(page, async (panel) => {
    await panel.getByRole("button", { name: "Remove Zia Pina" }).click();
    await expect(panel.getByLabel("Radius around the marked one (km)")).toHaveValue("");
  });
  await expect(cards(page)).toHaveCount(4);
  await inFilters(page, (panel) => panel.getByLabel("Area").selectOption("Bovisa"));
  await expect(cards(page)).toHaveCount(1);
});

/** Calls an internal function of the local test backend, as a source sync would. */
function run(name: string, args: object) {
  execFileSync("npx", ["convex", "run", name, JSON.stringify(args)], { stdio: "pipe" });
}

test("housing: two sources for one home, a failure, a withdrawal and a revocation", async ({ page }) => {
  await openHousing(page);
  await card(page, A1).getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("link", { name: "Saved (1)" })).toBeVisible();
  const world = await worldId(page);
  const [fromA, fromB] = sampleSnapshots();
  const feed = (snapshot: typeof fromA, offers = snapshot.offers, complete = true) =>
    run("housingSources:applySnapshot", { world, source: snapshot.source, offers, takenAt: Date.now(), complete });
  const [a1, a2] = fromA.offers;
  const [b1, b2] = fromB.offers;
  const a1Too = { ...b1, rentCents: 62_000, unitRef: "u1" };

  // The same room on both sources: one card, two prices, never mixed.
  feed(fromA, [{ ...a1, unitRef: "u1" }, a2]);
  feed(fromB, [a1Too, b2]);
  await expect(cards(page)).toHaveCount(3);
  const merged = card(page, /^Private room/);
  await expect(merged).toContainText(/Also listed by Sample source [AB]/);
  await merged.getByRole("link", { name: /^Private room in/ }).click();
  await expect(page.getByRole("region", { name: "Also listed by" }).getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Open sample source" })).toHaveCount(2);
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page.getByRole("link", { name: "Saved (1)" })).toBeVisible();
  await shoot(page, "housing-merged");

  feed(fromB, [b2], false);
  await expect(page.getByRole("status")).toContainText("Sample source B didn't update.");
  await expect(cards(page)).toHaveCount(3);
  await shoot(page, "housing-failing");

  // Source A takes the room down: the other source's offer stays, with its own link.
  feed(fromA, [a2]);
  await page.getByRole("link", { name: "Saved (1)" }).click();
  await expect(cards(page)).toHaveCount(1);
  const kept = card(page, /^Private room/);
  await expect(kept).toContainText("From Sample source B");
  await expect(kept.getByRole("link", { name: "Open sample source" })).toHaveAttribute("href", /sample-b/);

  run("housingSources:revoke", { world, source: "sample-b" });
  const gone = page.getByRole("article", { name: "No longer available" });
  await expect(gone).toBeVisible();
  await shoot(page, "housing-gone");
  await gone.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("No saved homes yet.")).toBeVisible();

  await tab(page, "Homes").click();
  run("housingSources:revoke", { world, source: "sample-a" });
  await expect(page.getByText("Listings unavailable")).toBeVisible();
  await shoot(page, "housing-unavailable");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("Listings unavailable")).toBeVisible();
});

test("housing: compare two or three saved homes, with the keyboard too", async ({ page }) => {
  await openHousing(page);
  await tab(page, "Compare (0)").click();
  await expect(page.getByText("Choose two or three saved homes to compare.")).toBeVisible();
  await page.getByRole("link", { name: "Go to saved homes" }).click();
  await page.getByRole("link", { name: "Browse homes" }).click();

  await inFilters(page, (panel) => panel.getByLabel("Add a destination").selectOption({ label: "Luini" }));
  for (let count = 1; count <= 4; count++) {
    await cards(page).nth(count - 1).getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("link", { name: `Saved (${count})` })).toBeVisible();
  }
  await page.getByRole("link", { name: "Saved (4)" }).click();

  const picks = page.getByRole("checkbox", { name: "Compare this home" });
  await expect(picks).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Compare" })).toBeDisabled();
  // The newest save comes first: B2, B1, A2, A1.
  await picks.nth(1).check();
  await expect(page.getByRole("button", { name: "Compare" })).toBeDisabled();
  await picks.nth(2).check();
  await expect(page.getByRole("link", { name: "Compare", exact: true })).toBeVisible();
  await picks.nth(3).check();
  await picks.nth(0).click();
  await expect(picks.nth(0)).not.toBeChecked();
  await expect(page.getByText("You can compare up to 3 homes.")).toBeVisible();
  await shoot(page, "housing-pick");
  await page.getByRole("link", { name: "Compare", exact: true }).click();

  const table = page.getByRole("region", { name: "Comparison" });
  await expect(table.getByRole("columnheader")).toHaveCount(3);
  for (const row of ["Type", "Area", "Rent per month", "Utilities", "Known monthly subtotal", "Deposit", "Available from", "Luini", "Position", "Source updated", "Source"]) {
    await expect(table.getByRole("rowheader", { name: row, exact: true })).toBeAttached();
  }
  await expect(table.getByRole("row", { name: /^Utilities/ })).toContainText("Not provided");
  await expect(table.getByRole("row", { name: /^Politecnico/ })).toContainText("Straight-line distance");
  await expect(table.getByRole("row", { name: /^Politecnico/ })).toContainText("Approx. distance to area");
  await shoot(page, "housing-compare");

  // Every column opens its own source.
  const links = table.getByRole("link", { name: "Open sample source" });
  await expect(links).toHaveCount(3);
  const hrefs = await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")));
  expect(new Set(hrefs).size).toBe(3);
  for (let i = 0; i < 3; i++) {
    const opened = page.waitForEvent("popup");
    await links.nth(i).click();
    const source = await opened;
    await expect(source.getByText("No home here is real.")).toBeVisible();
    await source.close();
  }

  // On the small phone the keyboard reaches the table and scrolls it, names of the rows in sight.
  await page.setViewportSize({ width: 360, height: 640 });
  await table.evaluate((element) => element.scrollTo(0, 0));
  await table.focus();
  await expect(table).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(table.getByRole("rowheader", { name: "Type" })).toBeInViewport();
  await shoot(page, "housing-compare-scrolled");

  // A home withdrawn while the comparison is open leaves it, with a word.
  const world = await worldId(page);
  await tab(page, "Compare (3)").click();
  await expect(table.getByRole("columnheader")).toHaveCount(3);
  run("housingSources:withdrawOffers", { world, source: "sample-a", externalIds: ["A2"] });
  await expect(page.getByRole("status")).toHaveText("One home is no longer available and left out.");
  await expect(table.getByRole("columnheader")).toHaveCount(2);
  await shoot(page, "housing-compare-withdrawn");
  run("housingSources:withdrawOffers", { world, source: "sample-a", externalIds: ["A1"] });
  await expect(page.getByText("Choose two or three saved homes to compare.")).toBeVisible();
});

test("housing: a real source shows its own name, conditions and link, and leaves when it is switched off", async ({ page }) => {
  // Made up, and without photos: tests never ask the real site for anything.
  const url = "https://milanhousing.it/en/milan/apartmentsrooms/1-p2-0";
  const home = {
    source: "milanhousing", externalId: "0", cityId: "milan", kind: "room", zone: "Isola", rentCents: 50_000, availableFrom: "now",
    costs: { condo: { type: "included" }, utilities: { type: "excluded" } }, photos: [], notes: ["For women only"], url,
  };
  await createProfile(page, { city: "Milan", role: "I know this place", nickname: "Nora" });
  run("housingSources:applySnapshot", { world: "real", source: "milanhousing", offers: [home], takenAt: Date.now(), complete: true });
  await page.getByRole("link", { name: "Housing" }).click();
  const real = card(page, /^Private room in Isola, €500/);
  for (const text of ["From Milan Housing", "For women only", "Available now", "Photo unavailable"]) await expect(real).toContainText(text);
  await expect(real).not.toContainText("Sample listing");
  await expect(real.getByRole("link", { name: "Open source" })).toHaveAttribute("href", url);
  await shoot(page, "housing-real-source");
  run("housingSources:revoke", { world: "real", source: "milanhousing" });
  await expect(page.getByRole("heading", { name: "Real homes aren't open here yet" })).toBeVisible();
});
