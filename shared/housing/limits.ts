/** A snapshot larger than this is refused, never cut: a cut would read as homes taken down. */
export const HOUSING_BATCH_MAX = 50;
export const HOUSING_SAVES_MAX = 30;
export const HOUSING_PAGE = 10;
/** Without a new confirmation for this long, a listing can't be vouched for. A contract may ask for less. */
export const HOUSING_STALE_MS = 24 * 60 * 60 * 1000;
