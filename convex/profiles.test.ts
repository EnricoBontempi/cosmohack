import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import { addPerson, newTest, newToken } from "./test.helpers";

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
