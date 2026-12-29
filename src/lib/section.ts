/** The four sections of UniLife. The phone remembers the last one, so opening the app goes back there. */
export type Section = "meet" | "housing" | "plans" | "market";

export const SECTION_HOME: Record<Section, string> = { meet: "/discover", housing: "/housing", plans: "/plans", market: "/market" };

const KEY = "unilife.section";

export const sectionOf = (pathname: string): Section => {
  if (pathname.startsWith("/housing")) return "housing";
  if (pathname.startsWith("/market")) return "market";
  return pathname.startsWith("/plans") ? "plans" : "meet";
};

export const lastSection = (): Section => {
  const stored = localStorage.getItem(KEY);
  return stored === "housing" || stored === "plans" || stored === "market" ? stored : "meet";
};

export const rememberSection = (section: Section) => localStorage.setItem(KEY, section);
