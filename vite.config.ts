import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Cloudflare Pages sets CF_PAGES_COMMIT_SHA. index.html prints it, so we can check which version is online.
process.env.VITE_COMMIT = process.env.CF_PAGES_COMMIT_SHA ?? "local";

export default defineConfig({ plugins: [react()] });
