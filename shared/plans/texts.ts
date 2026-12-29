// Sentences of Plans used in more than one place, or that decide something.

export const spotsLeft = (capacity: number, memberCount: number) => {
  const left = capacity - memberCount;
  if (left <= 0) return "Full";
  return `${left} ${left === 1 ? "spot" : "spots"} left`;
};
export const seeProfileNotice = "Everyone who opens this plan can see your profile.";
export const publishNotice = (city: string) => `Everyone in ${city} can see this plan and your profile.`;
export const LEAVE_PLAN = "Leave this plan? Your spot opens up for someone else.";
export const CANCEL_PLAN = "Cancel this plan? Everyone in the group will see it. You can't undo this.";
export const removePerson = (name: string) => `Remove ${name}? They can't join this plan again.`;
export const BLOCK_IN_PLAN = "If you share a plan, one of you leaves it: them if you organise it, you if you don't.";
export const SIMULATED_PEOPLE = "People here are simulated. They join and write on their own, and don't read your messages.";
export const MADE_UP_PLAN = "Made-up plan for the demo. The picture is an illustration.";
export const ORGANISER_GONE = "Organised by someone who left UniLife";
export const NOBODY_JOINED = "Nobody joined this time.";
/** What is left of a plan whose organiser deleted their account. */
export const CANCELLED_TITLE = "Cancelled plan";
