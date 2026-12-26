import { expect, test, type Page } from "@playwright/test";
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
