import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import { newTest, newToken } from "./test.helpers";

async function startDemo(role: "new" | "local" = "new", t = newTest(), worldId?: string) {
  const token = newToken();
  await t.mutation(api.demo.start, { token, role, worldId });
  const me = (await t.query(api.profiles.me, { token }))!;
  return { t, token, me };
}

describe("demo.start", () => {
  test("creates 30 people spread over the three cities", async () => {
    const { t, me } = await startDemo();
    const stays = await t.run((ctx) => ctx.db.query("stays").withIndex("by_world", (q) => q.eq("world", me.worldId!)).collect());
    const bots = stays.filter((s) => s.profileId !== me.profileId);
    const count = (city: string, role: string) => bots.filter((s) => s.cityId === city && s.role === role).length;
    expect(bots).toHaveLength(30);
    expect([count("milan", "local"), count("milan", "new")]).toEqual([8, 8]);
    expect([count("madrid", "local"), count("madrid", "new")]).toEqual([4, 3]);
    expect([count("copenhagen", "local"), count("copenhagen", "new")]).toEqual([4, 3]);
  });

  test.each(["new", "local"] as const)("gives a ready %s profile in Milan with a short history", async (role) => {
    const { t, me } = await startDemo(role);
    expect(me.demo).toBe(true);
    expect(me.stay).toMatchObject({ cityId: "milan", role });
    const stamps = await t.run((ctx) => ctx.db.query("stamps").collect());
    const guided = await t.run((ctx) => ctx.db.query("guided").collect());
    expect(stamps).toHaveLength(role === "new" ? 2 : 0);
    expect(guided).toHaveLength(role === "local" ? 4 : 0);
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
