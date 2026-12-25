import { topCompliments } from "../../shared/rules";
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { photoUrls } from "./photos";

// Field by field on purpose: a private field can never slip into a response.
export async function toCard(ctx: QueryCtx, profile: Doc<"profiles">, stay: Doc<"stays">) {
  return {
    profileId: profile._id,
    nickname: profile.nickname,
    photoUrls: await photoUrls(ctx, profile.photos),
    cityId: stay.cityId,
    role: stay.role,
    homeCountry: profile.homeCountry,
    homeCity: profile.homeCity,
    leaveMonth: stay.leaveMonth ?? null,
    prompt: profile.prompts[0],
    topics: stay.topics,
    guidedCount: stay.role === "local" ? stay.guidedCount : null,
    studentBadge: profile.studentBadge !== undefined,
  };
}

export async function toDetail(ctx: QueryCtx, profile: Doc<"profiles">, stay: Doc<"stays">) {
  return {
    ...(await toCard(ctx, profile, stay)),
    secondPrompt: profile.prompts[1],
    homeUniversity: profile.homeUniversity ?? null,
    university: stay.university,
    languages: profile.languages,
    arriveMonth: stay.arriveMonth ?? null,
    topCompliments: stay.role === "local" ? topCompliments(stay.compliments) : [],
  };
}
