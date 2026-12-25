// Deletes the local database, so end-to-end tests always start from zero.
// It refuses to run if this folder points at a cloud deployment.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { connect } from "node:net";

if (existsSync(".env.local")) {
  const deployment = readFileSync(".env.local", "utf8").match(/^CONVEX_DEPLOYMENT=(\S+)/m)?.[1];
  if (deployment && !deployment.startsWith("anonymous:")) {
    console.error(`This folder uses "${deployment}". Tests only run on a local deployment.`);
    process.exit(1);
  }
}

const portInUse = await new Promise((resolve) => {
  const socket = connect(3210, "127.0.0.1");
  socket.once("connect", () => resolve(true)).once("error", () => resolve(false));
});
if (portInUse) {
  console.error("Port 3210 is busy. Stop `npm run dev` first.");
  process.exit(1);
}

rmSync(".convex/local", { recursive: true, force: true });
