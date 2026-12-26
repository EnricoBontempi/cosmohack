import { expect, test, type Page } from "@playwright/test";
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
  await page.getByLabel("Max rent per month (€)").fill("600");
  await expect(cards(page)).toHaveCount(1);
  await card(page, A1).getByRole("button", { name: "Save" }).click();
  await expect(card(page, A1).getByRole("button", { name: "Saved" })).toBeVisible();
  await shoot(page, "housing-filtered");

  await page.getByLabel("Max rent per month (€)").fill("1");
  await expect(page.getByText("No homes match your filters.")).toBeVisible();
  await shoot(page, "housing-no-match");
  // Saved homes stay within reach, and the filters are still there on the way back.
  await page.getByRole("link", { name: "Saved (1)" }).click();
  await expect(cards(page)).toHaveCount(1);
  await page.getByRole("link", { name: "Back" }).click();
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
  await page.getByRole("link", { name: "Browse housing" }).click();
  await page.getByRole("link", { name: "Meet Your Local" }).click();
  await expect(page.getByRole("heading", { name: /^Locals in / })).toBeVisible();
});

test("housing: resetting the demo forgets the saves, and the real app has no samples", async ({ page }) => {
  await openHousing(page);
  await card(page, A1).getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("link", { name: "Saved (1)" })).toBeVisible();
  await page.getByRole("button", { name: "Demo: simulated listings" }).click();
  await page.getByRole("button", { name: "Reset demo" }).click();
  await page.getByRole("link", { name: "Housing" }).click();
  await expect(page.getByRole("link", { name: "Saved (0)" })).toBeVisible();

  await page.getByRole("button", { name: "Demo: simulated listings" }).click();
  await page.getByRole("button", { name: "Exit demo" }).click();
  await page.goto("/housing");
  await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
});

test("housing: outside Milan nothing changes, and back in Milan it is there again", async ({ page }) => {
  await enterDemo(page, "New here");
  await page.getByRole("button", { name: "Demo: simulated people" }).click();
  await page.getByRole("button", { name: "Change city or role" }).click();
  await page.getByRole("button", { name: "Paris" }).click();
  await page.getByRole("button", { name: "New here", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Locals in Paris" })).toBeVisible();
  await page.getByRole("link", { name: "Housing" }).click();
  await expect(page.getByText("Housing is available in Milan only")).toBeVisible();
  await shoot(page, "housing-outside");
  await page.getByRole("link", { name: "Back to Discover" }).click();
  await expect(page.getByRole("heading", { name: "Locals in Paris" })).toBeVisible();
});

test("housing: a real profile sees no listings and never the samples", async ({ page }) => {
  await page.goto("/housing/saved");
  await expect(page.getByRole("button", { name: "Create my profile" })).toBeVisible();
  await createProfile(page, { city: "Milan", role: "I know this place", nickname: "Irene" });
  await page.getByRole("link", { name: "Housing" }).click();
  await expect(page.getByText("Listings unavailable")).toBeVisible();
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
  // Closing the invitation deals Discover again.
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

test("housing: costs, photos, twelve cards and the way back to the same one", async ({ page }) => {
  await openHousing(page);
  const a1 = card(page, A1);
  await expect(a1).toContainText("Known monthly subtotal: €680");
  await expect(a1.getByText("€1,200 once")).toBeHidden();
  await a1.getByText("Costs and details").click();
  await expect(a1.getByText("€1,200 once")).toBeVisible();
  await expect(a1.getByText("1 February 2027")).toBeVisible();
  await shoot(page, "housing-costs");
  await a1.getByText("Costs and details").click();
  await expect(a1.getByText("€1,200 once")).toBeHidden();

  await a1.getByRole("button", { name: "Next photo" }).click();
  await expect(a1.getByRole("img", { name: "Drawing of a kitchen" })).toBeVisible();
  await expect(a1.getByRole("button", { name: "Next photo" })).toHaveText("2 / 2");

  // The rent filter looks at the rent: €600 passes even if the known subtotal is €680.
  await page.getByLabel("Max rent per month (€)").fill("600");
  await expect(cards(page)).toHaveCount(1);
  await page.getByLabel("Max rent per month (€)").fill("");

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
  await expect(cards(page)).toHaveCount(10);
  await page.getByRole("button", { name: "Show more" }).click();
  await expect(cards(page)).toHaveCount(12);

  const last = card(page, /^Private room in Zone 7/);
  await last.getByRole("button", { name: "Save" }).click();
  await expect(last.getByRole("button", { name: "Saved" })).toBeVisible();
  await expect(last.getByText("Photo unavailable")).toBeVisible();
  await page.getByRole("link", { name: "Saved (1)" }).click();
  await page.getByRole("link", { name: "Back" }).click();
  await expect(cards(page)).toHaveCount(12);
  await expect(last).toBeInViewport();
});

const distances = (page: Page, name: RegExp) => card(page, name).getByRole("list", { name: "Distances" });

test("housing: destinations, radius, and a point of one's own that goes nowhere", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  page.on("websocket", (socket) => socket.on("framesent", (frame) => sent.push(String(frame.payload))));
  await openHousing(page);
  await expect(card(page, A1)).toContainText("Choose a destination to see distances.");

  await page.getByText("Area and destinations").click();
  await page.getByLabel("Add a destination").selectOption({ label: "Politecnico di Milano, Leonardo" });
  await expect(distances(page, A1)).toContainText(/Straight-line distance: 0\.5 km/);
  await expect(distances(page, /in Porta Romana/)).toContainText("Approx. distance to area: 3 km");
  await expect(distances(page, /in Bovisa/)).toContainText("Distance unavailable");

  await page.getByLabel("Radius around the marked one (km)").fill("1");
  await expect(cards(page)).toHaveCount(1);
  await expect(page.getByText("2 without an exact position are left out by the radius.")).toBeVisible();
  // Nonsense keeps the last radius that made sense.
  await page.getByLabel("Radius around the marked one (km)").fill("1x");
  await expect(cards(page)).toHaveCount(1);
  await shoot(page, "housing-radius");

  await page.getByText("Add your own point").click();
  await page.getByLabel("Name of the point").fill("Zia Pina");
  await page.getByLabel("Latitude").fill("45.451337");
  await page.getByLabel("Longitude").fill("9.172337");
  await page.getByRole("button", { name: "Add point" }).click();
  await page.getByRole("radio", { name: "Zia Pina" }).check();
  await expect(card(page, /in Navigli/)).toBeVisible();
  await expect(cards(page)).toHaveCount(1);
  await expect(distances(page, /in Navigli/)).toContainText("Zia Pina · Straight-line distance: 0.0 km");

  await card(page, /in Navigli/).getByRole("button", { name: "Save" }).click();
  await page.getByRole("link", { name: "Saved (1)" }).click();
  await expect(distances(page, /in Navigli/)).toContainText("Zia Pina · Straight-line distance: 0.0 km");
  await expect(distances(page, /in Navigli/)).toContainText("Politecnico di Milano, Leonardo");
  await shoot(page, "housing-saved-distances");
  await page.getByRole("link", { name: "Back" }).click();

  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href]));
  for (const secret of ["Zia Pina", "45.451337", "9.172337"]) {
    expect(stored).not.toContain(secret);
    expect(sent.join("\n")).not.toContain(secret);
  }
  expect(sent.length).toBeGreaterThan(0);

  await page.getByText("Area and destinations").click();
  await page.getByRole("button", { name: "Remove Zia Pina" }).click();
  await expect(page.getByLabel("Radius around the marked one (km)")).toHaveValue("");
  await expect(cards(page)).toHaveCount(4);
  await page.getByLabel("Area").selectOption("Bovisa");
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
  await merged.getByText("Also listed by").click();
  await expect(merged.getByRole("region")).toHaveCount(1);
  await expect(merged.getByRole("link", { name: "Open sample source" })).toHaveCount(2);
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

  await page.getByRole("link", { name: "Back" }).click();
  run("housingSources:revoke", { world, source: "sample-a" });
  await expect(page.getByText("Listings unavailable")).toBeVisible();
  await shoot(page, "housing-unavailable");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("Listings unavailable")).toBeVisible();
});
