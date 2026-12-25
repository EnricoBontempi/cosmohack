import { describe, expect, test } from "vitest";
import { CITIES, type CityId } from "../shared/catalog";
import { api } from "./_generated/api";
import { newTest, newToken } from "./test.helpers";

async function startDemo(role: "new" | "local" = "new", t = newTest(), worldId?: string, cityId?: CityId) {
  const token = newToken();
  await t.mutation(api.demo.start, { token, role, cityId, worldId });
  const me = (await t.query(api.profiles.me, { token }))!;
  return { t, token, me };
}

describe("demo.start", () => {
  test("creates 11 locals and 11 newcomers in every city", async () => {
    const { t, me } = await startDemo();
    const stays = await t.run((ctx) => ctx.db.query("stays").withIndex("by_world", (q) => q.eq("world", me.worldId!)).collect());
    const bots = stays.filter((s) => s.profileId !== me.profileId);
    expect(bots).toHaveLength(22 * CITIES.length);
    for (const city of CITIES) {
      for (const role of ["local", "new"]) expect(bots.filter((s) => s.cityId === city.key && s.role === role)).toHaveLength(11);
    }
  });

  const starts = CITIES.flatMap((city) => (["new", "local"] as const).map((role) => [city.key, role] as const));

  test.each(starts)("in %s gives a ready %s profile with a short history", async (cityId, role) => {
    const { t, me } = await startDemo(role, newTest(), undefined, cityId);
    expect(me.demo).toBe(true);
    expect(me.stay).toMatchObject({ cityId, role });
    expect(await t.run((ctx) => ctx.db.query("stamps").collect())).toHaveLength(role === "new" ? 2 : 0);
    expect(await t.run((ctx) => ctx.db.query("guided").collect())).toHaveLength(role === "local" ? 4 : 0);
  });

  test("two demos share nobody", async () => {
    const first = await startDemo("new");
    const second = await startDemo("new", first.t);
    expect(first.me.worldId).not.toBe(second.me.worldId);
  });

  test("a second phone joins the same world, a fifth does not", async () => {
    const { t, me } = await startDemo("new");
    const second = await startDemo("local", t, me.worldId!);
    expect(second.me.worldId).toBe(me.worldId);
    await startDemo("local", t, me.worldId!);
    await startDemo("new", t, me.worldId!);
    await expect(startDemo("new", t, me.worldId!)).rejects.toThrow("WORLD_FULL");
  });

  test("rejects unknown worlds, bad keys and a key already used", async () => {
    const { t, token } = await startDemo("new");
    await expect(startDemo("new", t, "nope")).rejects.toThrow("WORLD_NOT_FOUND");
    await expect(t.mutation(api.demo.start, { token, role: "new" })).rejects.toThrow("ALREADY_EXISTS");
    await expect(t.mutation(api.demo.start, { token: "abc", role: "new" })).rejects.toThrow("INVALID_INPUT");
  });
});
