import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLACES } from "../shared/feed";
import { CODE_TRIES, CODE_TTL_MS, LIVE_AFTER_MS, LIVE_BEFORE_MS, WISHES_MAX } from "../shared/limits";
import { api } from "./_generated/api";
import { addMatch, addPerson, agree, getMatch, meet, newTest } from "./test.helpers";

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

beforeEach(() => vi.useFakeTimers({ now: Date.UTC(2027, 0, 11, 9) }));
afterEach(() => vi.useRealTimers());

/** Two people with an open mission, and shortcuts for what each of them does. */
async function plan() {
  const t = newTest();
  const match = await addMatch(t);
  const missionKey = await agree(t, match);
  const missionId = (await getMatch(t, match.newcomer.token, match.matchId)).mission!.missionId;
  const as = ({ token }: { token: string }) => ({
    show: () => t.mutation(api.missions.showCode, { token, missionId }),
    redeem: async (code: string) => (await t.mutation(api.missions.redeemCode, { token, missionId, code })).result,
    propose: (over: { at?: number; placeKey?: string; placeName?: string } = {}) =>
      t.mutation(api.missions.proposeMeeting, { token, missionId, at: Date.now() + HOUR, ...("placeKey" in over || "placeName" in over ? {} : { placeKey: PLACES.milan[0].key }), ...over }),
    accept: (version: number) => t.mutation(api.missions.acceptMeeting, { token, missionId, version }),
    share: (lat = 45.46421, lng = 9.18998) => t.mutation(api.live.share, { token, missionId, lat, lng }),
    stop: () => t.mutation(api.live.stop, { token, missionId }),
    live: () => t.query(api.live.get, { token, matchId: match.matchId }),
    meeting: async () => (await getMatch(t, token, match.matchId)).mission!.meeting,
  });
  return { t, match, missionKey, missionId, newcomer: as(match.newcomer), local: as(match.local) };
}

describe("the code", () => {
  it("works once, whoever shows it", async () => {
    const { local, newcomer } = await plan();
    const { code } = await local.show();
    expect(await newcomer.redeem(code)).toBe("stamped");
    await expect(newcomer.redeem(code)).rejects.toThrow("MISSION_NOT_OPEN");
  });

  it("dies after a minute", async () => {
    const { local, newcomer } = await plan();
    const { code } = await local.show();
    vi.advanceTimersByTime(CODE_TTL_MS - 1000);
    expect(await newcomer.redeem("UUUUUU")).toBe("wrong");
    // A little more than the minute: the test server's clock gains a millisecond at every call.
    vi.advanceTimersByTime(2000);
    expect(await newcomer.redeem(code)).toBe("expired");
  });

  it("stops working when a new one is shown", async () => {
    const { t, local, newcomer } = await plan();
    const old = await local.show();
    const fresh = await local.show();
    expect(await t.run((ctx) => ctx.db.query("codes").collect())).toHaveLength(1);
    expect(await newcomer.redeem(old.code)).toBe("wrong");
    expect(await newcomer.redeem(fresh.code)).toBe("stamped");
  });

  it("cannot be guessed: a few wrong tries and it is gone", async () => {
    const { local, newcomer } = await plan();
    const { code } = await local.show();
    // U is never in a code.
    for (let i = 0; i < CODE_TRIES; i++) expect(await newcomer.redeem("UUUUUU")).toBe("wrong");
    expect(await newcomer.redeem(code)).toBe("expired");
  });

  it("can be typed as people type", async () => {
    const { local, newcomer } = await plan();
    const { code } = await local.show();
    expect(await newcomer.redeem(` ${code.slice(0, 3).toLowerCase()} ${code.slice(3)} `)).toBe("stamped");
  });

  it("belongs to one mission", async () => {
    const first = await plan();
    const other = await addMatch(first.t);
    await agree(first.t, other);
    const { missionId } = (await getMatch(first.t, other.local.token, other.matchId)).mission!;
    const { code } = await first.local.show();
    const answer = await first.t.mutation(api.missions.redeemCode, { token: other.newcomer.token, missionId, code });
    expect(answer.result).toBe("expired");
  });
});

describe("the appointment", () => {
  it("is proposed by one and accepted by the other", async () => {
    const { newcomer, local } = await plan();
    await newcomer.propose();
    const place = PLACES.milan[0];
    expect(await newcomer.meeting()).toMatchObject({ mine: true, accepted: false, version: 1, place: { name: place.name, address: place.address } });
    await expect(newcomer.accept(1)).rejects.toThrow("STALE");
    await local.accept(1);
    expect(await local.meeting()).toMatchObject({ mine: false, accepted: true });
  });

  it("goes back to a proposal when someone changes it", async () => {
    const { newcomer, local } = await plan();
    await newcomer.propose();
    await local.propose({ placeName: "  Main gate " });
    // The newcomer still had the first version on screen.
    await expect(newcomer.accept(1)).rejects.toThrow("STALE");
    await newcomer.accept(2);
    expect(await newcomer.meeting()).toMatchObject({ accepted: true, place: { key: null, name: "Main gate", point: null } });
    await local.propose();
    expect(await newcomer.meeting()).toMatchObject({ accepted: false, version: 3 });
  });

  it.each([
    ["in the past", { at: Date.UTC(2027, 0, 11, 8) }, "BAD_TIME"],
    ["after the mission ends", { at: Date.UTC(2027, 1, 11) }, "BAD_TIME"],
    ["at no time", { at: NaN }, "BAD_TIME"],
    ["in another city", { placeKey: PLACES.paris[0].key }, "INVALID_INPUT"],
    ["nowhere", { placeName: " " }, "INVALID_INPUT"],
    ["in two places", { placeKey: PLACES.milan[0].key, placeName: "Main gate" }, "INVALID_INPUT"],
  ])("cannot be %s", async (_name, over, error) => {
    const { newcomer } = await plan();
    await expect(newcomer.propose(over)).rejects.toThrow(error);
  });

  it("puts the place on the stamp, only if both agreed", async () => {
    for (const agreed of [true, false]) {
      const { t, match, missionId, newcomer, local } = await plan();
      await newcomer.propose();
      if (agreed) await local.accept(1);
      await meet(t, match, missionId);
      const passport = await t.query(api.passport.get, { token: match.newcomer.token });
      expect(passport).toMatchObject({ stamps: [{ placeKey: agreed ? PLACES.milan[0].key : null }] });
    }
  });
});

describe("the live position", () => {
  async function agreed() {
    const game = await plan();
    await game.newcomer.propose();
    await game.local.accept(1);
    return game;
  }
  const rows = ({ t }: Awaited<ReturnType<typeof plan>>) => t.run((ctx) => ctx.db.query("positions").collect());

  it("is refused outside the window, or before both agreed", async () => {
    const game = await plan();
    await game.newcomer.propose({ at: Date.now() + 5 * MINUTE });
    await expect(game.newcomer.share()).rejects.toThrow("NOT_NOW");

    const other = await agreed();
    await expect(other.local.share()).rejects.toThrow("NOT_NOW");
    vi.advanceTimersByTime(HOUR + LIVE_AFTER_MS);
    await expect(other.local.share()).rejects.toThrow("NOT_NOW");
    expect(await rows(other)).toEqual([]);
  });

  it("shows only who shares, rounded, and keeps no trail", async () => {
    const game = await agreed();
    vi.advanceTimersByTime(HOUR - LIVE_BEFORE_MS);
    await game.local.share(45.123456, 9.123456);
    expect(await game.newcomer.live()).toMatchObject({ mine: null, theirs: { lat: 45.1235, lng: 9.1235 } });
    await game.local.share(45.2, 9.2);
    expect(await rows(game)).toHaveLength(1);
    await game.local.stop();
    expect(await rows(game)).toEqual([]);
  });

  it("is gone when the window closes, when the plan changes, when they are stamped and after a block", async () => {
    const endings: ((game: Awaited<ReturnType<typeof agreed>>) => Promise<unknown>)[] = [
      async ({ t }) => {
        vi.advanceTimersByTime(LIVE_BEFORE_MS + LIVE_AFTER_MS);
        await t.finishInProgressScheduledFunctions();
      },
      ({ local }) => local.propose(),
      ({ t, match, missionId }) => meet(t, match, missionId),
      ({ t, match }) => t.mutation(api.safety.block, { token: match.newcomer.token, profileId: match.local.profileId }),
    ];
    for (const end of endings) {
      const game = await agreed();
      vi.advanceTimersByTime(HOUR - LIVE_BEFORE_MS);
      await game.local.share();
      expect(await rows(game)).toHaveLength(1);
      await end(game);
      expect(await rows(game)).toEqual([]);
    }
  });

  it("refuses points that are not on Earth", async () => {
    const game = await agreed();
    vi.advanceTimersByTime(HOUR);
    await expect(game.local.share(91, 0)).rejects.toThrow("INVALID_INPUT");
  });
});

describe("missions saved from the feed", () => {
  const wishes = async (t: ReturnType<typeof newTest>, token: string) => (await t.query(api.profiles.me, { token }))!.wishes;

  it("keep the newest few, of this city only", async () => {
    const t = newTest();
    const { token } = await addPerson(t);
    const add = (missionKey: string) => t.mutation(api.wishes.add, { token, missionKey });
    for (const key of ["coffee", "study-spot", "transport-pass", "board-games", "shared-kitchen", "coffee"]) await add(key);
    expect(await wishes(t, token)).toEqual(["coffee", "shared-kitchen", "board-games", "transport-pass", "study-spot"]);
    expect(await wishes(t, token)).toHaveLength(WISHES_MAX);
    await t.mutation(api.wishes.remove, { token, missionKey: "coffee" });
    expect(await wishes(t, token)).not.toContain("coffee");
    await expect(add("made-up")).rejects.toThrow("INVALID_INPUT");
  });

  it("open the next deck, and leave the list once done", async () => {
    const t = newTest();
    const newcomer = await addPerson(t);
    await t.mutation(api.wishes.add, { token: newcomer.token, missionKey: "coffee" });
    const match = await addMatch(t, newcomer);
    expect((await getMatch(t, newcomer.token, match.matchId)).round!.cards[0]).toBe("coffee");
    await agree(t, match);
    await meet(t, match, (await getMatch(t, newcomer.token, match.matchId)).mission!.missionId);
    expect(await wishes(t, newcomer.token)).toEqual([]);
  });
});

it("the student badge can be put on and taken off, and others see it", async () => {
  const t = newTest();
  const [me, local] = [await addPerson(t), await addPerson(t, { stay: { role: "local" } })];
  const seen = async () => (await t.query(api.discover.profile, { token: local.token, profileId: me.profileId }))!.studentBadge;
  expect(await seen()).toBe(false);
  await t.mutation(api.profiles.setStudentBadge, { token: me.token, on: true });
  expect(await seen()).toBe(true);
  await t.mutation(api.profiles.setStudentBadge, { token: me.token, on: false });
  expect(await seen()).toBe(false);
});
