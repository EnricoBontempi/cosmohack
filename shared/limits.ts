const HOUR = 60 * 60 * 1000;

export const YES_PER_DAY = 15;
export const MAX_OPEN_MISSIONS = 3;
export const MATCH_TTL_MS = 72 * HOUR;
export const EXPIRY_WARNING_MS = 24 * HOUR;
export const MISSION_TTL_MS = 14 * 24 * HOUR;
export const DECK_SIZE = 8;
export const FEED_SIZE = 10;
export const FEED_CANDIDATES = 200;
export const DEMO_TTL_MS = 24 * HOUR;
export const RECENT_DAYS = 3;
export const REPORTS_TO_HIDE = 3;
export const COMPLIMENT_MIN_PEOPLE = 3;
export const MESSAGE_MAX = 500;
export const MESSAGES_SHOWN = 100;
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 20;
export const PROMPT_MAX = 80;
export const PHOTOS_MAX = 4;
export const PHOTO_MAX_BYTES = 1_000_000;
export const DEMO_MAX_HUMANS = 4;
export const TOKEN_LENGTH = 64;
export const SWEEP_BATCH = 100;
export const PURGE_BATCH = 100;
export const WORLD_BATCH = 200;
export const CODE_LENGTH = 6;
export const CODE_TTL_MS = 60 * 1000;
export const CODE_TRIES = 5;
/** Positions can only be shared this long before and after the time of the meeting. */
export const LIVE_BEFORE_MS = HOUR / 4;
export const LIVE_AFTER_MS = HOUR / 4;
export const PLACE_NAME_MAX = 60;
export const WISHES_MAX = 5;
/** How many of each person's saved missions open the deck. */
export const WISHES_IN_DECK = 2;
export const WALK_STEPS = 20;
export const DEMO_WALK_STEP_MS = 2000;
export const DEMO_JUMP_MS = HOUR / 6;

/** Plans: people always count who organises. */
export const PLAN_MIN_PEOPLE = 3;
export const PLAN_MAX_PEOPLE = 8;
export const PLAN_DEFAULT_PEOPLE = 6;
export const PLAN_TITLE_MIN = 3;
export const PLAN_TITLE_MAX = 50;
export const PLAN_TEXT_MIN = 10;
export const PLAN_TEXT_MAX = 300;
export const PLAN_COST_MAX = 30;
export const PLAN_SOONEST_MS = HOUR / 2;
export const PLAN_LATEST_MS = 30 * 24 * HOUR;
export const PLANS_ORGANISED_MAX = 3;
export const PLANS_JOINED_MAX = 10;
export const PLANS_SHOWN = 50;
/** The group chat stays open this long after the start, then can only be read. */
export const PLAN_CHAT_AFTER_MS = 24 * HOUR;
/** A plan, its messages and its photo are deleted this long after the start. */
export const PLAN_KEEP_MS = 7 * 24 * HOUR;
/** Rows one round of the sweep may delete for old plans. */
export const PLAN_SWEEP_BUDGET = 500;
