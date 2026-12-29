import { v } from "convex/values";

export const roleValidator = v.union(v.literal("new"), v.literal("local"));
export const cityValidator = v.union(
  v.literal("milan"),
  v.literal("madrid"),
  v.literal("copenhagen"),
  v.literal("paris"),
  v.literal("berlin"),
  v.literal("lisbon"),
  v.literal("newyork"),
  v.literal("tokyo"),
  v.literal("bangkok"),
  v.literal("mumbai"),
);
export const genderValidator = v.union(v.literal("woman"), v.literal("man"), v.literal("nonbinary"), v.literal("undisclosed"));
export const showValidator = v.union(v.literal("everyone"), v.literal("women"), v.literal("men"), v.literal("nonbinary"));

export const promptValidator = v.object({ key: v.string(), text: v.string() });
export const filtersValidator = v.object({
  showMe: showValidator,
  showMeTo: showValidator,
  languages: v.array(v.string()),
  topics: v.array(v.string()),
});
export const photoValidator = v.object({ storageId: v.optional(v.id("_storage")), path: v.optional(v.string()) });

/** When and where. `placeKey` is one of our places, `placeName` what somebody typed instead. */
export const meetingValidator = v.object({
  at: v.number(),
  placeKey: v.optional(v.string()),
  placeName: v.optional(v.string()),
  by: roleValidator,
  accepted: v.boolean(),
  /** Goes up at every change, so nobody accepts something they have not seen. */
  version: v.number(),
});

const placeViewValidator = v.object({
  key: v.union(v.string(), v.null()),
  name: v.string(),
  address: v.union(v.string(), v.null()),
  point: v.union(v.object({ lat: v.number(), lng: v.number() }), v.null()),
});

const meetingViewValidator = v.object({ at: v.number(), place: placeViewValidator, mine: v.boolean(), accepted: v.boolean(), version: v.number() });

const photoViewValidator = v.object({
  storageId: v.union(v.id("_storage"), v.null()),
  path: v.union(v.string(), v.null()),
  url: v.string(),
});

/** What a person may know about themselves. */
export const meValidator = v.object({
  profileId: v.id("profiles"),
  demo: v.boolean(),
  worldId: v.union(v.string(), v.null()),
  nickname: v.string(),
  gender: genderValidator,
  homeCountry: v.string(),
  homeCity: v.string(),
  homeUniversity: v.union(v.string(), v.null()),
  languages: v.array(v.string()),
  photos: v.array(photoViewValidator),
  prompts: v.array(promptValidator),
  filters: filtersValidator,
  paused: v.boolean(),
  studentBadge: v.boolean(),
  stay: v.object({
    cityId: cityValidator,
    role: roleValidator,
    university: v.string(),
    arriveMonth: v.union(v.string(), v.null()),
    leaveMonth: v.union(v.string(), v.null()),
    topics: v.array(v.string()),
  }),
  stays: v.array(
    v.object({
      cityId: cityValidator,
      role: roleValidator,
      university: v.string(),
      arriveMonth: v.union(v.string(), v.null()),
      leaveMonth: v.union(v.string(), v.null()),
      topics: v.array(v.string()),
    }),
  ),
  openMissions: v.number(),
  wishes: v.array(v.string()),
  suggestLocalCity: v.union(cityValidator, v.null()),
});

const cardFields = {
  profileId: v.id("profiles"),
  nickname: v.string(),
  photoUrls: v.array(v.string()),
  cityId: cityValidator,
  role: roleValidator,
  homeCountry: v.string(),
  homeCity: v.string(),
  leaveMonth: v.union(v.string(), v.null()),
  prompt: promptValidator,
  topics: v.array(v.string()),
  guidedCount: v.union(v.number(), v.null()),
  studentBadge: v.boolean(),
};

export const cardValidator = v.object(cardFields);
export const detailValidator = v.object({
  ...cardFields,
  secondPrompt: promptValidator,
  homeUniversity: v.union(v.string(), v.null()),
  university: v.string(),
  languages: v.array(v.string()),
  arriveMonth: v.union(v.string(), v.null()),
  topCompliments: v.array(v.string()),
});

export const resultValidator = v.union(v.literal("saved"), v.literal("locked"), v.literal("yourLimit"));

const otherValidator = v.object({
  profileId: v.id("profiles"),
  nickname: v.string(),
  photoUrl: v.union(v.string(), v.null()),
  role: roleValidator,
  /** A demo character: nobody is holding the other phone. */
  simulated: v.boolean(),
});

export const matchPhotoValidator = v.union(
  v.object({ url: v.string(), mine: v.boolean(), myOk: v.boolean(), bothOk: v.boolean() }),
  v.null(),
);

export const matchRowValidator = v.object({
  matchId: v.id("matches"),
  cityId: cityValidator,
  other: otherValidator,
  missionKey: v.union(v.string(), v.null()),
  meeting: v.union(meetingViewValidator, v.null()),
  chatOpen: v.boolean(),
  expiresSoon: v.boolean(),
  lastMessage: v.union(v.object({ text: v.string(), mine: v.boolean() }), v.null()),
  lastDone: v.union(v.object({ missionId: v.id("missions"), missionKey: v.string() }), v.null()),
});

export const matchDetailValidator = v.object({
  matchId: v.id("matches"),
  cityId: cityValidator,
  myRole: roleValidator,
  other: otherValidator,
  chatOpen: v.boolean(),
  expiresSoon: v.boolean(),
  doneCount: v.number(),
  round: v.union(
    v.object({
      total: v.number(),
      voted: v.number(),
      phase: v.union(v.literal("empty"), v.literal("yourLimit"), v.literal("proposal"), v.literal("voting"), v.literal("waiting")),
      cards: v.array(v.string()),
      key: v.union(v.string(), v.null()),
      iAccepted: v.boolean(),
    }),
    v.null(),
  ),
  mission: v.union(
    v.object({
      missionId: v.id("missions"),
      missionKey: v.string(),
      endsAt: v.number(),
      meeting: v.union(meetingViewValidator, v.null()),
    }),
    v.null(),
  ),
  lastDone: v.union(
    v.object({
      missionId: v.id("missions"),
      missionKey: v.string(),
      at: v.number(),
      photo: matchPhotoValidator,
      compliment: v.union(v.string(), v.null()),
    }),
    v.null(),
  ),
});

const planCardFields = {
  planId: v.id("plans"),
  cityId: cityValidator,
  title: v.string(),
  photoUrl: v.string(),
  placeName: v.string(),
  startsAt: v.number(),
  capacity: v.number(),
  memberCount: v.number(),
  cancelled: v.boolean(),
  past: v.boolean(),
  mine: v.boolean(),
  joined: v.boolean(),
  /** A plan of the demo catalogue: made up. */
  simulated: v.boolean(),
};
export const planCardValidator = v.object(planCardFields);

const planPersonValidator = v.object({
  profileId: v.id("profiles"),
  nickname: v.string(),
  photoUrl: v.union(v.string(), v.null()),
  organiser: v.boolean(),
  simulated: v.boolean(),
});

export const planValidator = v.object({
  ...planCardFields,
  description: v.string(),
  place: v.object({ name: v.string(), address: v.union(v.string(), v.null()), point: v.union(v.object({ lat: v.number(), lng: v.number() }), v.null()) }),
  costNote: v.union(v.string(), v.null()),
  status: v.union(v.literal("open"), v.literal("cancelled"), v.literal("past")),
  removed: v.boolean(),
  chatClosesAt: v.number(),
  organiser: v.union(planPersonValidator, v.null()),
  going: v.array(planPersonValidator),
});

export const planPersonDetailValidator = v.object({
  profileId: v.id("profiles"),
  nickname: v.string(),
  photoUrls: v.array(v.string()),
  homeCity: v.string(),
  homeCountry: v.string(),
  homeUniversity: v.union(v.string(), v.null()),
  university: v.string(),
  cityId: cityValidator,
  role: roleValidator,
  languages: v.array(v.string()),
  topics: v.array(v.string()),
  studentBadge: v.boolean(),
  simulated: v.boolean(),
});

export const planMessageValidator = v.object({
  id: v.id("planMessages"),
  kind: v.union(v.literal("text"), v.literal("joined"), v.literal("left"), v.literal("removed"), v.literal("cancelled")),
  text: v.string(),
  at: v.number(),
  mine: v.boolean(),
  profileId: v.id("profiles"),
  nickname: v.string(),
  photoUrl: v.union(v.string(), v.null()),
});
