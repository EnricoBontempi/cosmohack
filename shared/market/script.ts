// What demo characters write and the questions a buyer is offered. Fixed sentences, no AI: nothing typed is understood.
import type { CityId } from "../catalog.ts";
import { cityById } from "../catalog.ts";
import { seedOf } from "../plans/script.ts";
import type { ListingStatus } from "./events.ts";
import { formatPrice, type CurrencyCode } from "./money.ts";
import type { Category, Condition } from "./options.ts";
import { ELSEWHERE, zonePhrase } from "./zones.ts";

export { seedOf };

export type QuestionKey = "available" | "condition" | "included" | "pickup" | "zone" | "reason" | "special";
export type Question = { key: QuestionKey; text: string };

const QUESTIONS: Record<Exclude<QuestionKey, "special">, string> = {
  available: "Is it still available?",
  condition: "What condition is it in?",
  included: "Is everything in the list included?",
  pickup: "When could I pick it up?",
  zone: "Where would we meet?",
  reason: "Why are you passing it on?",
};

/** `special` is the question of the catalogue: only listings of the demo have one. */
export function suggestedQuestions(kit: boolean, special?: string): Question[] {
  const all = (Object.entries(QUESTIONS) as [QuestionKey, string][]).map(([key, text]) => ({ key, text }));
  const list = kit ? all : all.filter((question) => question.key !== "included");
  return special ? [...list, { key: "special", text: special }] : list;
}

export function questionOf(text: string, special?: string): QuestionKey | null {
  return suggestedQuestions(true, special).find((question) => question.text === text)?.key ?? null;
}

export type AnswerContext = {
  chat: { thing: string; plural: boolean; condition: string; reason: string; answer: string };
  cityId: CityId;
  status: ListingStatus;
  price: number | null;
  currency: CurrencyCode;
  items: string[];
  zone: string;
  /** "Pick up 20–25 Jan" */
  pickup: string;
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const isOpen = (status: ListingStatus) => status === "available" || status === "reserved";

/** The answer to a suggested question, or null when there is nothing honest to say. */
export function answerTo(key: QuestionKey, context: AnswerContext): string | null {
  const { chat, status, zone } = context;
  const city = cityById(context.cityId)!.name;
  const be = chat.plural ? "are" : "is";
  switch (key) {
    case "available":
      if (!isOpen(status)) return null;
      return status === "reserved"
        ? `${capital(chat.thing)} ${be} reserved right now. I can't promise anything.`
        : `Yes! ${capital(chat.thing)} ${be} still here.`;
    case "condition":
      return chat.condition;
    case "included":
      return context.items.length === 0 ? null : `Yes, everything in the list: ${context.items.join(", ")}.`;
    case "pickup":
      return `The listing says: ${context.pickup}. We'd still have to agree on a time.`;
    case "zone":
      return zone === ELSEWHERE ? `Somewhere public in ${city}.` : `Around ${zone}, somewhere public.`;
    case "reason":
      return chat.reason;
    case "special":
      return chat.answer;
  }
}

const NOT_UNDERSTOOD = "I'm a simulated person, so I only understand the suggested questions.";

/** To something typed freely: `earlier` counts the free messages before this one. */
export function answerToFreeText(earlier: number, context: AnswerContext): string | null {
  if (earlier === 1) return NOT_UNDERSTOOD;
  if (earlier > 1 || !isOpen(context.status)) return null;
  const { chat, price, currency, status, zone } = context;
  const cost = price === null ? "it's free" : `the price is ${formatPrice(price, currency)}`;
  const where = zonePhrase(zone, cityById(context.cityId)!.name);
  return `Thanks for writing! What I can tell you: ${chat.thing} ${chat.plural ? "are" : "is"} ${status}, ${cost}, and pick-up is ${where}.`;
}

export type AskContext = { name: string; category: Category; condition: Condition; gift: boolean; kit: boolean; zone: string };

const FIRST = ["Hi, I'm {name}! Is it still available?", "Hey! {name} here. Is this one still around?"];
const FIRST_GIFT = ["Hi, I'm {name}! Is it still looking for a new home?"];
const ABOUT_CATEGORY: Record<Category, string> = {
  books: "Hi! Are there notes or highlighting inside?",
  study: "Hi! Does everything still work as it should?",
  kitchen: "Hello! Is it ready to use, or does it need a good clean first?",
  home: "Hi! Would it be easy to carry on public transport?",
  furniture: "Hello! Does it come apart, or should I bring a friend with strong arms?",
  bikes: "Hi! Is there anything I'd need to fix before using it?",
  other: "Hi! How long have you had it?",
};
const UNUSED = "Hi! Is it really still unused? Lucky me, if so.";

/** What the first message of each of the three characters says. Never the price, never the words of the listing. */
export function askLine(step: 0 | 1 | 2, context: AskContext, seed: number): string {
  const named = (line: string) => line.replace("{name}", context.name).replace("{zone}", context.zone);
  if (step === 0) {
    const list = context.gift ? FIRST_GIFT : FIRST;
    return named(list[seed % list.length]);
  }
  if (step === 1) return context.condition === "new" ? UNUSED : ABOUT_CATEGORY[context.category];
  if (context.kit) return named("Hello, {name} here! Does the kit go as a whole, or could it be split?");
  return context.zone === ELSEWHERE
    ? named("Hi, {name} here! Could we meet somewhere public, near a station maybe?")
    : named("Hi, {name} here! I'm often around {zone}. Is there a public spot there where we could meet?");
}

/** The one sentence after the first answer of the person, by the state of the listing then. */
export function thanksLine(status: ListingStatus): string | null {
  if (status === "available") return "Thanks for getting back to me! I'll think about it and write if I'd like it.";
  if (status === "reserved") return "Thanks! I see it's reserved now. If that changes, I'm still interested.";
  if (status === "sold") return "Thanks for answering! I see it has a new home. Good for you both.";
  return null;
}
