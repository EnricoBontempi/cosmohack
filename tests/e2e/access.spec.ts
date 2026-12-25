import { expect, test, type Locator, type Page } from "@playwright/test";
import { enterDemo, matchInDemo, lockMission } from "./demo.helpers";
import { shoot } from "./screens";

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the demo still goes all the way to the passport", async ({ page }) => {
    await matchInDemo(page, "New here");
    await lockMission(page);
    await page.getByRole("button", { name: "Open chat" }).click();
    await page.getByRole("button", { name: "We're together" }).click();
    await page.getByRole("button", { name: "See passport" }).click();
    await expect(page.getByText("3 of 32 stamps")).toBeVisible();
  });
});

/** Moves the focus forward until it is on the element, as someone without a touch screen would. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let presses = 0; presses < 60; presses++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`the keyboard never reached ${String(target)}`);
}

test("the demo works with the keyboard only, up to a locked mission", async ({ page }) => {
  const press = async (name: string) => {
    await tabTo(page, page.getByRole("button", { name, exact: true }));
    await page.keyboard.press("Enter");
  };
  await page.goto("/");
  await press("Try the demo");
  await press("New here");
  const card = page.locator("[data-top] article");
  for (let yes = 0; yes < 2; yes++) {
    const name = (await card.getAttribute("aria-label"))!;
    await page.keyboard.press("ArrowRight");
    await expect(card).not.toHaveAttribute("aria-label", name);
  }
  await press("Pick a mission");
  await expect(async () => {
    if (!(await page.getByText("It's a plan!").isVisible())) await page.keyboard.press("ArrowRight");
    await expect(page.getByText("It's a plan!")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.getByRole("dialog", { name: "Meet in public. Tell a friend." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("says when the connection is gone, and stops when it is back", async ({ page, context }) => {
  await enterDemo(page, "New here");
  const banner = page.getByText("You're offline. We'll catch up when you're back.");
  await expect(banner).toHaveCount(0);
  await context.setOffline(true);
  await expect(banner).toBeVisible();
  await shoot(page, "offline");
  await context.setOffline(false);
  await expect(banner).toHaveCount(0);
});

/** Anything that sticks out of a 360px screen or spills out of its own box. */
const overflows = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("body *")]
      // The card underneath is scaled, and hidden helpers are one pixel wide on purpose.
      .filter((element) => !element.closest("[inert], .visuallyHidden") && element.getClientRects().length > 0)
      .filter((element) => {
        const { left, right } = element.getBoundingClientRect();
        const spills = getComputedStyle(element).overflowX === "visible" && element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1;
        return right > window.innerWidth + 1 || left < -1 || spills;
      })
      .map((element) => `${element.tagName}.${element.className}`),
  );

test("the longest names and sentences and a very wide photo stay on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await enterDemo(page, "New here");
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByRole("button", { name: "Edit profile" }).click();
  await page.getByRole("textbox", { name: "Nickname" }).fill("W".repeat(20));
  await page.getByLabel("Finish sentence 1").fill("W".repeat(80));
  await page.getByLabel("Finish sentence 2").fill("W".repeat(80));
  const wide = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 200;
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.getByLabel("Add a photo").setInputFiles({ name: "wide.png", mimeType: "image/png", buffer: Buffer.from(wide, "base64") });
  await page.getByRole("button", { name: /^Make photo \d first$/ }).last().click();
  expect(await overflows(page)).toEqual([]);
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("article", { name: "W".repeat(20) })).toBeVisible();
  await shoot(page, "long-profile");
  expect(await overflows(page)).toEqual([]);
  await page.getByRole("button", { name: "Change city" }).click();
  expect(await overflows(page)).toEqual([]);
});

test("the longest name also fits where the other person reads it", async ({ browser }) => {
  const small = { viewport: { width: 360, height: 640 } };
  const first = await (await browser.newContext({ ...small, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  const second = await (await browser.newContext(small)).newPage();
  const name = "W".repeat(20);

  await enterDemo(first, "New here");
  await first.getByRole("link", { name: "Your profile" }).click();
  await first.getByRole("button", { name: "Edit profile" }).click();
  await first.getByRole("textbox", { name: "Nickname" }).fill(name);
  await first.getByLabel("Finish sentence 1").fill("W".repeat(80));
  await first.getByLabel("Finish sentence 2").fill("W".repeat(80));
  await first.getByRole("button", { name: "Save" }).click();
  await first.getByRole("link", { name: "Back" }).click();
  await first.getByRole("button", { name: "Demo: simulated people" }).click();
  await first.getByRole("button", { name: "Bring a second phone" }).click();
  await first.getByRole("button", { name: "Share link" }).click();
  await expect(first.getByText("Link copied")).toBeVisible();
  await second.goto(await first.evaluate(() => navigator.clipboard.readText()));
  await second.getByRole("button", { name: "Join the demo as a Local" }).click();

  const card = second.locator("[data-top] article");
  await expect(card).toHaveAttribute("aria-label", name);
  expect(await overflows(second)).toEqual([]);
  await card.getByRole("button", { name: new RegExp(`^${name}`) }).click();
  await expect(second.getByRole("dialog", { name })).toContainText("Speaks");
  await shoot(second, "long-sheet");
  expect(await overflows(second)).toEqual([]);
  await second.getByRole("button", { name: "Close" }).click();

  await first.getByRole("button", { name: "Close" }).click();
  await first.getByRole("button", { name: "Yes, you" }).click();
  await second.getByRole("button", { name: "Yes, you" }).click();
  await second.getByRole("button", { name: "Pick a mission" }).click();
  await expect(second.getByRole("heading", { name: `You and ${name}` })).toBeVisible();
  await shoot(second, "long-missions");
  expect(await overflows(second)).toEqual([]);
  await second.getByRole("link", { name: "Back" }).click();
  await expect(second.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  expect(await overflows(second)).toEqual([]);

  await first.context().close();
  await second.context().close();
});
