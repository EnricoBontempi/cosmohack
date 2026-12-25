import { expect, test, type Page } from "@playwright/test";
import { shoot } from "./screens";

async function enterDemo(page: Page, role: "New here" | "Local") {
  await page.goto("/");
  await shoot(page, "landing");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await shoot(page, "demo-choice");
  await page.getByRole("button", { name: role, exact: true }).click();
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
}

for (const role of ["New here", "Local"] as const) {
  test(`enters the demo as ${role}, stays after a reload and leaves`, async ({ page }) => {
    await enterDemo(page, role);
    await expect(page.getByRole("button", { name: "Demo: simulated people" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
    await shoot(page, "shell");
    await page.getByRole("button", { name: "Demo: simulated people" }).click();
    await shoot(page, "demo-panel");
    await page.getByRole("button", { name: "Exit demo" }).click();
    await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
  });
}
