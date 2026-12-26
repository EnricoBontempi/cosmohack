import { cronJobs } from "convex/server";
import { HOUSING_SYNC_HOURS } from "../shared/housing/limits";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval("expire matches and missions", { minutes: 15 }, internal.cleanup.sweep, {});
crons.interval("delete old demo worlds", { hours: 1 }, internal.cleanup.oldWorlds, {});

crons.interval("check housing listings", { minutes: 15 }, internal.housingSources.sweep, {});

// Does nothing until somebody switches a source on: see docs/HOUSING_SOURCES.md.
crons.interval("read the housing sources", { hours: HOUSING_SYNC_HOURS }, internal.housingSync.syncAll, {});

export default crons;
