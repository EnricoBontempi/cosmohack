// The timetable of the demo characters who fill a plan somebody has just created.

const FIRST_JOIN_MS = 6000;
const LONGEST_STEP_MS = 9000;
/** From the first to the last to join, however big the group. */
const JOINING_MS = 36_000;
const GREETING_AFTER_MS = 3000;
const EXCITED_AFTER_MS = 4000;
const EXCITED_GAP_MS = 5000;

export type FillStep = { at: number; type: "join" | "greet" | "excited"; index: number };

/** Every move, in order, in milliseconds since the plan was created. */
export function fillSteps(capacity: number): FillStep[] {
  const people = capacity - 1;
  const step = Math.min(LONGEST_STEP_MS, JOINING_MS / (people - 1));
  const joins = Array.from({ length: people }, (_, index): FillStep => ({ at: Math.round(FIRST_JOIN_MS + index * step), type: "join", index }));
  const greetings = joins.map((join): FillStep => ({ ...join, at: join.at + GREETING_AFTER_MS, type: "greet" }));
  const lastGreeting = greetings[people - 1].at;
  const excited: FillStep[] = [0, 1].map((index) => ({ at: lastGreeting + EXCITED_AFTER_MS + index * EXCITED_GAP_MS, type: "excited", index }));
  return [...joins, ...greetings, ...excited].sort((a, b) => a.at - b.at);
}
