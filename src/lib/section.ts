/** The two halves of UniLife. The phone remembers the last one, so opening the app goes back there. */
export type Section = "meet" | "housing";

export const SECTION_HOME: Record<Section, string> = { meet: "/discover", housing: "/housing" };

const KEY = "unilife.section";

export const sectionOf = (pathname: string): Section => (pathname.startsWith("/housing") ? "housing" : "meet");
export const lastSection = (): Section => (localStorage.getItem(KEY) === "housing" ? "housing" : "meet");
export const rememberSection = (section: Section) => localStorage.setItem(KEY, section);
