import type { QueryCtx } from "../../_generated/server";
import { fail } from "../errors";
import { getMe, loadPerson } from "../session";

/** World, profile and city always come from the key, never from the phone. */
export async function housingPerson(ctx: QueryCtx, token: string) {
  const me = await getMe(ctx, token);
  const person = me && (await loadPerson(ctx, me._id));
  if (!me || !person) return null;
  return { world: me.world, profileId: me._id, cityId: person.stay.cityId };
}

export async function requireHousing(ctx: QueryCtx, token: string) {
  const person = (await housingPerson(ctx, token)) ?? fail("NO_PROFILE");
  return person.cityId === "milan" ? { ...person, cityId: person.cityId } : fail("HOUSING_CITY");
}
