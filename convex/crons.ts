import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval("expire matches and missions", { minutes: 15 }, internal.cleanup.sweep, {});

export default crons;
