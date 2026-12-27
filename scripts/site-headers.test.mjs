import { expect, test } from "vitest";
import { SOURCES } from "../shared/housing/sources.ts";
import { headersFile, siteHeaders } from "./site-headers.ts";

const URL_ = "https://happy-otter-123.eu-west-1.convex.cloud";

test("the page may talk to its own backend and to nobody else", () => {
  const policy = siteHeaders(`${URL_}/`)["Content-Security-Policy"];
  expect(policy).toContain(`connect-src 'self' ${URL_} wss://happy-otter-123.eu-west-1.convex.cloud;`);
  expect(policy).toContain("script-src 'self';");
  expect(policy).not.toContain("*");
});

test("every real source can show its pictures", () => {
  const policy = siteHeaders(URL_)["Content-Security-Policy"];
  for (const { hosts } of Object.values(SOURCES)) for (const host of hosts) expect(policy).toContain(`https://${host}`);
});

test("no line is longer than Cloudflare Pages accepts", () => {
  for (const line of headersFile(URL_).split("\n")) expect(line.length).toBeLessThan(2000);
});
