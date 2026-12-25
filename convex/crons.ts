import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval("expire matches and missions", { minutes: 15 }, internal.cleanup.sweep, {});
crons.interval("delete old demo worlds", { hours: 1 }, internal.cleanup.oldWorlds, {});

export default crons;
