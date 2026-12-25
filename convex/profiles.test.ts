import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import { addPerson, newTest, newToken, type Test } from "./test.helpers";

describe("identity", () => {
  test("the right key finds the profile, a wrong one finds nothing", async () => {
    const t = newTest();
    const { token, profileId } = await addPerson(t);
    expect((await t.query(api.profiles.me, { token }))?.profileId).toBe(profileId);
    expect(await t.query(api.profiles.me, { token: newToken() })).toBeNull();
    expect(await t.query(api.profiles.me, { token: "" })).toBeNull();
  });

  test("me never returns private fields", async () => {
    const t = newTest();
    const { token } = await addPerson(t);
    const text = JSON.stringify(await t.query(api.profiles.me, { token }));
    for (const secret of ["tokenHash", "hidden", "kind", "seenCount"]) expect(text).not.toContain(`"${secret}"`);
  });
});

const profile = {
  nickname: "Ada",
  adult: true,
  gender: "woman",
  homeCountry: "IT",
  homeCity: "Milano",
  languages: ["en"],
  prompts: [
    { key: "place", text: "nobody queues" },
    { key: "along", text: "you like walking" },
  ],
  cityId: "madrid",
  role: "new",
  university: "Other",
  arriveMonth: "2027-01",
  leaveMonth: "2027-06",
  topics: ["food"],
};
const local = { cityId: "milan", role: "local", university: "Other", topics: ["food"] };

async function create(t: Test, over: Partial<typeof profile> = {}) {
  const token = newToken();
  await t.mutation(api.profiles.create, { token, ...profile, ...over });
  return token;
}
const me = async (t: Test, token: string) => (await t.query(api.profiles.me, { token }))!;
const upload = (t: Test, bytes = 100, type = "image/jpeg") =>
  t.run((ctx) => ctx.storage.store(new Blob([new Uint8Array(bytes)], { type })));

describe("real profiles", () => {
  test("is created without photos, once per key, and only for adults", async () => {
    const t = newTest();
    const token = await create(t);
    expect(await me(t, token)).toMatchObject({ demo: false, photos: [], stay: { cityId: "madrid", role: "new" }, suggestLocalCity: "milan" });
    await expect(t.mutation(api.profiles.create, { token, ...profile })).rejects.toThrow("ALREADY_EXISTS");
    await expect(create(t, { adult: false })).rejects.toThrow("NOT_ADULT");
  });

  test.each<[string, object]>([
    ["nickname", { nickname: "a" }],
    ["gender", { gender: "x" }],
    ["homeCountry", { homeCountry: "XX" }],
    ["homeCity", { homeCity: "" }],
    ["homeUniversity", { homeUniversity: "a".repeat(81) }],
    ["languages", { languages: [] }],
    ["prompts", { prompts: [] }],
    ["cityId", { cityId: "rome" }],
    ["role", { role: "boss" }],
    ["university", { university: "MIT" }],
    ["arriveMonth", { arriveMonth: undefined }],
    ["leaveMonth", { leaveMonth: "2026-01" }],
    ["topics", { topics: [] }],
    ["arriveMonth", { role: "local" }],
  ])("rejects a wrong %s", async (field, over) => {
    await expect(create(newTest(), over)).rejects.toThrow(`"field":"${field}"`);
  });

  test("a Local needs nothing about going abroad", async () => {
    const t = newTest();
    const token = await create(t, { ...local, arriveMonth: undefined, leaveMonth: undefined });
    expect(await me(t, token)).toMatchObject({ stay: { role: "local" }, suggestLocalCity: null });
  });

  test("New here in Madrid, then Local in Milan: one active city, history kept", async () => {
    const t = newTest();
    const token = await create(t);
    const { profileId } = await me(t, token);
    await t.run(async (ctx) => {
      await ctx.db.insert("stamps", { world: "real", profileId, cityId: "madrid", missionKey: "coffee" });
    });
    await t.mutation(api.profiles.setStay, { token, ...local });
    expect(await me(t, token)).toMatchObject({ stay: { cityId: "milan", role: "local", arriveMonth: null }, suggestLocalCity: null });
    const stays = await t.run((ctx) => ctx.db.query("stays").collect());
    expect(stays.filter((s) => s.active).map((s) => s.cityId)).toEqual(["milan"]);
    expect(await t.query(api.passport.get, { token, cityId: "madrid" })).toMatchObject({ stamps: [{ missionKey: "coffee" }] });
  });

  test("updates some fields and keeps the rest", async () => {
    const t = newTest();
    const token = await create(t);
    await t.mutation(api.profiles.update, { token, nickname: " Eva " });
    expect(await me(t, token)).toMatchObject({ nickname: "Eva", homeCity: "Milano" });
    await expect(t.mutation(api.profiles.update, { token, languages: [] })).rejects.toThrow("INVALID_INPUT");
    await t.mutation(api.profiles.setPaused, { token, paused: true });
    expect((await me(t, token)).paused).toBe(true);
  });
});

describe("photos", () => {
  test("accepts small pictures and deletes the ones removed", async () => {
    const t = newTest();
    const token = await create(t);
    const first = await upload(t);
    const second = await upload(t, 100, "image/webp");
    await t.mutation(api.profiles.setPhotos, { token, photos: [{ storageId: first }] });
    await t.mutation(api.profiles.setPhotos, { token, photos: [{ storageId: second }] });
    expect((await me(t, token)).photos).toHaveLength(1);
    expect(await t.run((ctx) => ctx.db.system.get("_storage", first))).toBeNull();
  });

  test("rejects big files, other types, invented paths, other people's files and wrong counts", async () => {
    const t = newTest();
    const token = await create(t);
    const set = (photos: { storageId?: Awaited<ReturnType<typeof upload>>; path?: string }[], who = token) =>
      t.mutation(api.profiles.setPhotos, { token: who, photos });
    const theirs = await upload(t);
    await set([{ storageId: theirs }], await create(t));

    await expect(set([{ storageId: await upload(t, 1_000_001) }])).rejects.toThrow("INVALID_INPUT");
    await expect(set([{ storageId: await upload(t, 100, "text/html") }])).rejects.toThrow("INVALID_INPUT");
    await expect(set([{ path: "/demo/people/you-new.webp" }])).rejects.toThrow("INVALID_INPUT");
    await expect(set([{ storageId: theirs }])).rejects.toThrow("INVALID_INPUT");
    await expect(set([])).rejects.toThrow("INVALID_INPUT");
    await expect(set([{}])).rejects.toThrow("INVALID_INPUT");
  });
});
