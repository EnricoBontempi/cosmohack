import type { Offer } from "../../../../shared/housing/types";
import type { Doc } from "../../../_generated/dataModel";

export type Failure = NonNullable<Doc<"housingSources">["failure"]>;

/** Carries a code and nothing of the page, so nothing of the page reaches the logs. */
export class SourceError extends Error {
  constructor(readonly failure: Failure) {
    super(failure);
  }
}

export type Page = { body: string; headers: Headers };
export type Get = (url: string) => Promise<Page>;

/** What one reading brings back. `skipped` are listings we understood and don't show, such as shared beds. */
export type Reading = { offers: Offer[]; complete: boolean; skipped: number };
export type Provider = (get: Get, now: number) => Promise<Reading>;

const TIMEOUT_MS = 30_000;
const PAUSE_MS = 1_000;
const RETRY_MS = [5_000, 20_000];
const LONGEST_WAIT_MS = 60_000;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function ask(url: string): Promise<Response | null> {
  try {
    return await fetch(url, { headers: { "User-Agent": "HousingFeedReader/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    return null;
  }
}

/** Seconds only: a date in Retry-After is rare, and then our own wait applies. */
function askedWait(response: Response | null): number {
  const seconds = Number(response?.headers.get("retry-after"));
  return Number.isFinite(seconds) ? seconds * 1000 : 0;
}

/** One request a second at most, two more tries when the source is busy or silent, none when it says no. */
export function politeReader(wait: (ms: number) => Promise<void> = sleep): Get {
  let first = true;
  return async (url) => {
    if (!first) await wait(PAUSE_MS);
    first = false;
    for (let attempt = 0; ; attempt++) {
      const response = await ask(url);
      if (response?.ok) return { body: await response.text(), headers: response.headers };
      if (response && (response.status === 401 || response.status === 403)) throw new SourceError("refused");
      const busy = response?.status === 429;
      if (response && !busy && response.status < 500) throw new SourceError("changed");
      const delay = Math.max(RETRY_MS[attempt] ?? 0, askedWait(response));
      if (attempt === RETRY_MS.length || delay > LONGEST_WAIT_MS) throw new SourceError(busy ? "busy" : "unreachable");
      await wait(delay);
    }
  };
}
