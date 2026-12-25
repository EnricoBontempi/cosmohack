import { describe, expect, test } from "vitest";
import { validateFilters, validateMessage, validateProfile, validateStay, type ProfileData, type StayData } from "./validate";

const profile: ProfileData = {
  nickname: "Sam", adult: true, gender: "man", homeCountry: "IT", homeCity: "Milan", languages: ["en"],
  prompts: [{ key: "place", text: "a" }, { key: "along", text: "b" }],
};
const stay: StayData = { cityId: "milan", role: "new", university: "Other", arriveMonth: "2027-01", leaveMonth: "2027-06", topics: ["food"] };

describe("validateProfile", () => {
  test("accepts a good profile", () => expect(validateProfile(profile)).toBeNull());
  test.each<[string, Partial<ProfileData>]>([
    ["nickname", { nickname: " a " }],
    ["nickname", { nickname: "a".repeat(21) }],
    ["adult", { adult: false }],
    ["gender", { gender: "x" }],
    ["homeCountry", { homeCountry: "XX" }],
    ["homeCity", { homeCity: "  " }],
    ["homeUniversity", { homeUniversity: "a".repeat(81) }],
    ["languages", { languages: [] }],
    ["languages", { languages: ["en", "en"] }],
    ["prompts", { prompts: [{ key: "place", text: "a" }] }],
    ["prompts", { prompts: [{ key: "place", text: "a" }, { key: "place", text: "b" }] }],
    ["prompts", { prompts: [{ key: "place", text: "a".repeat(81) }, { key: "along", text: "b" }] }],
  ])("rejects a wrong %s", (field, over) => expect(validateProfile({ ...profile, ...over })).toBe(field));
});

describe("validateStay", () => {
  test("accepts both roles", () => {
    expect(validateStay(stay)).toBeNull();
    expect(validateStay({ ...stay, leaveMonth: undefined })).toBeNull();
    expect(validateStay({ ...stay, role: "local", arriveMonth: undefined, leaveMonth: undefined })).toBeNull();
  });
  test.each<[string, Partial<StayData>]>([
    ["cityId", { cityId: "rome" }],
    ["role", { role: "boss" }],
    ["university", { university: "IE University" }],
    ["arriveMonth", { arriveMonth: undefined }],
    ["leaveMonth", { leaveMonth: "2026-12" }],
    ["arriveMonth", { role: "local" }],
    ["topics", { topics: [] }],
    ["topics", { topics: ["food", "sport", "study", "hidden"] }],
  ])("rejects a wrong %s", (field, over) => expect(validateStay({ ...stay, ...over })).toBe(field));
});

test("filters and messages", () => {
  const filters = { showMe: "everyone", showMeTo: "women", languages: [], topics: [] };
  expect(validateFilters(filters)).toBeNull();
  expect(validateFilters({ ...filters, showMe: "nobody" })).toBe("showMe");
  expect(validateMessage("hi")).toBeNull();
  expect(validateMessage("   ")).toBe("text");
  expect(validateMessage("a".repeat(501))).toBe("text");
});
