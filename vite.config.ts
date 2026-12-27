import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { headersFile, siteHeaders } from "./scripts/site-headers.ts";

// Cloudflare Pages sets CF_PAGES_COMMIT_SHA. index.html prints it, so we can check which version is online.
process.env.VITE_COMMIT = process.env.CF_PAGES_COMMIT_SHA ?? "local";

const cloudflareHeaders = (convexUrl: string): Plugin => ({
  name: "cloudflare-headers",
  apply: "build",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "_headers", source: headersFile(convexUrl) });
  },
});

export default defineConfig(({ command, mode, isPreview }) => {
  // `convex deploy --cmd` passes it, `convex dev` writes it in .env.local.
  const convexUrl = loadEnv(mode, process.cwd()).VITE_CONVEX_URL;
  if (command === "build" && !convexUrl) {
    throw new Error("VITE_CONVEX_URL is missing: this site would open and never load. See docs/DEPLOY.md.");
  }
  return {
    plugins: [react(), convexUrl ? cloudflareHeaders(convexUrl) : null],
    preview: { headers: isPreview && convexUrl ? siteHeaders(convexUrl) : {} },
  };
});
