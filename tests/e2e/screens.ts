import type { Page } from "@playwright/test";

const dir = process.env.SHOTS_DIR;

/** With SHOTS_DIR set, saves the current screen at both design sizes so it can be looked at. */
export async function shoot(page: Page, name: string) {
  if (!dir) return;
  const size = page.viewportSize()!;
  for (const [width, height] of [[390, 844], [360, 640]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${dir}/${name}-${width}.png` });
  }
  await page.setViewportSize(size);
}
