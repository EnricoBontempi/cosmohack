import { CITIES, cityById, type CityId, type Role } from "./catalog";
import { guideLevel } from "./rules";

/** Turns "IT" into the two regional indicator letters that show as a flag. */
export function flag(iso2: string): string {
  return String.fromCodePoint(...[...iso2.toUpperCase()].map((letter) => 0x1f1a5 + letter.charCodeAt(0)));
}

function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
}

export function cityFromHomeCity(homeCity: string): CityId | null {
  const name = plain(homeCity);
  return CITIES.find((city) => city.aliases.some((alias) => plain(alias) === name))?.key ?? null;
}

export function monthName(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
}

/** A level, not a currency: the same mission is shown in Milan, New York and Tokyo. */
export function costLabel(cost: string): string {
  if (cost === "Free") return cost;
  return cost === "€" ? "Cheap" : "Mid-price";
}

export type HeadlineInput = {
  role: Role;
  cityId: string;
  homeCity: string;
  homeCountry: string;
  leaveMonth: string | null;
};

export function headline(card: HeadlineInput): string {
  const city = cityById(card.cityId)?.name ?? card.cityId;
  if (card.role === "new") {
    const until = card.leaveMonth ? ` until ${monthName(card.leaveMonth)}` : "";
    return `from ${card.homeCity} ${flag(card.homeCountry)}, in ${city}${until}`;
  }
  return cityFromHomeCity(card.homeCity) === card.cityId ? `${city} local` : `${city} local, from ${card.homeCity}`;
}

export function guideLine(guidedCount: number): string {
  const { level } = guideLevel(guidedCount);
  if (guidedCount === 0) return `${level} · Be the first`;
  const people = guidedCount === 1 ? "person" : "people";
  return `${level} · Showed ${guidedCount} ${people} around`;
}

export function passportLine(guidedCount: number): string {
  if (guidedCount === 0) return "Be the first to show someone around.";
  return `You showed ${guidedCount} ${guidedCount === 1 ? "person" : "people"} around`;
}
