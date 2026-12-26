/** Per source. A snapshot larger than this is refused, never cut: a cut would read as homes taken down. */
export const HOUSING_BATCH_MAX = 100;
export const HOUSING_PHOTOS_MAX = 5;
/** Further away than this it is somebody else's home for now, not a listing. */
export const HOUSING_AHEAD_MS = 365 * 24 * 60 * 60 * 1000;
/** Three readings a day: one can fail, even two, before listings go stale. */
export const HOUSING_SYNC_HOURS = 8;
/** A reading that has not ended after this long is dead, and another may start. */
export const HOUSING_SYNC_LOCK_MS = 15 * 60 * 1000;
export const HOUSING_SAVES_MAX = 30;
export const HOUSING_PAGE = 10;
/** Without a new confirmation for this long, a listing can't be vouched for. A contract may ask for less. */
export const HOUSING_STALE_MS = 24 * 60 * 60 * 1000;
