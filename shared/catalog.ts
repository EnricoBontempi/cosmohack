export const ROLES = ["new", "local"] as const;
export type Role = (typeof ROLES)[number];

export const TOPICS = [
  { key: "food", label: "Food", icon: "Utensils" },
  { key: "nightlife", label: "Nightlife", icon: "Moon" },
  { key: "bureaucracy", label: "Bureaucracy", icon: "FileText" },
  { key: "housing", label: "Housing", icon: "House" },
  { key: "study", label: "Study spots", icon: "BookOpen" },
  { key: "sport", label: "Sport", icon: "Dumbbell" },
  { key: "hidden", label: "Hidden places", icon: "MapPin" },
  { key: "language", label: "Language", icon: "Languages" },
] as const;
export type Topic = (typeof TOPICS)[number]["key"];

export const MISSIONS = [
  { key: "sandwich", title: "Eat the sandwich locals argue about", topic: "food", stamp: "SANDWICH", icon: "Sandwich", firstAllowed: true },
  { key: "coffee", title: "Order coffee without looking like a tourist", topic: "food", stamp: "COFFEE", icon: "Coffee", firstAllowed: true },
  { key: "shared-kitchen", title: "Cook one dish from each other's country, in a shared kitchen", topic: "food", stamp: "TWO DISHES", icon: "CookingPot", firstAllowed: false },
  { key: "sim-card", title: "Get a SIM card without being ripped off", topic: "bureaucracy", stamp: "SIM CARD", icon: "Smartphone", firstAllowed: true },
  { key: "public-office", title: "Survive one public office together", topic: "bureaucracy", stamp: "SURVIVED", icon: "Landmark", firstAllowed: true },
  { key: "transport-pass", title: "Buy the right transport pass", topic: "bureaucracy", stamp: "RIGHT PASS", icon: "TramFront", firstAllowed: true },
  { key: "free-view", title: "Find the best view that's free", topic: "hidden", stamp: "FREE VIEW", icon: "Mountain", firstAllowed: true },
  { key: "zero-tourists", title: "Go somewhere with zero tourists", topic: "hidden", stamp: "NO TOURISTS", icon: "EyeOff", firstAllowed: true },
  { key: "five-words", title: "Learn five words your professor wouldn't teach you", topic: "language", stamp: "FIVE WORDS", icon: "MessageCircle", firstAllowed: true },
  { key: "get-lost", title: "Get lost for one hour, no maps", topic: "hidden", stamp: "GOT LOST", icon: "Compass", firstAllowed: true },
  { key: "study-spot", title: "Find a study spot that isn't the library", topic: "study", stamp: "NOT LIBRARY", icon: "Library", firstAllowed: true },
  { key: "loud-bar", title: "Watch a match in the loudest bar", topic: "nightlife", stamp: "LOUD BAR", icon: "Beer", firstAllowed: true },
  { key: "student-night", title: "Do the student night everyone talks about", topic: "nightlife", stamp: "THAT NIGHT", icon: "PartyPopper", firstAllowed: true },
  { key: "play-badly", title: "Play something badly together", topic: "sport", stamp: "PLAYED BADLY", icon: "Volleyball", firstAllowed: true },
] as const;
export type Mission = (typeof MISSIONS)[number];
export type MissionKey = Mission["key"];

export const CITIES = [
  {
    key: "milan",
    name: "Milan",
    country: "IT",
    aliases: ["milan", "milano"],
    stamp: "MILANO",
    universities: ["Politecnico di Milano", "Università degli Studi di Milano", "Università Bocconi", "Università di Milano-Bicocca", "Università Cattolica", "IULM", "Other"],
  },
  {
    key: "madrid",
    name: "Madrid",
    country: "ES",
    aliases: ["madrid"],
    stamp: "MADRID",
    universities: ["Universidad Complutense de Madrid", "Universidad Autónoma de Madrid", "Universidad Carlos III de Madrid", "Universidad Politécnica de Madrid", "Universidad Rey Juan Carlos", "IE University", "Other"],
  },
  {
    key: "copenhagen",
    name: "Copenhagen",
    country: "DK",
    aliases: ["copenhagen", "kobenhavn", "københavn"],
    stamp: "KØBENHAVN",
    universities: ["University of Copenhagen", "Copenhagen Business School", "Technical University of Denmark", "IT University of Copenhagen", "Roskilde University", "Other"],
  },
] as const;
export type CityId = (typeof CITIES)[number]["key"];

export const PROMPTS = [
  { key: "tourist", text: "You can spot a tourist here because…" },
  { key: "place", text: "I'll take you to the place where…" },
  { key: "food", text: "My most controversial food opinion is…" },
  { key: "talent", text: "My most useless talent is…" },
  { key: "along", text: "We'll get along if…" },
  { key: "dont", text: "Don't ask me about…" },
] as const;
export type PromptKey = (typeof PROMPTS)[number]["key"];

export const GENDERS = [
  { key: "woman", label: "Woman" },
  { key: "man", label: "Man" },
  { key: "nonbinary", label: "Non-binary" },
  { key: "undisclosed", label: "Prefer not to say" },
] as const;
export type Gender = (typeof GENDERS)[number]["key"];

export const SHOW_OPTIONS = [
  { key: "everyone", label: "Everyone" },
  { key: "women", label: "Women" },
  { key: "men", label: "Men" },
] as const;
export type ShowFilter = (typeof SHOW_OPTIONS)[number]["key"];

export const REPORT_REASONS = [
  { key: "fake", label: "Fake profile" },
  { key: "rude", label: "Rude or creepy" },
  { key: "spam", label: "Spam or selling something" },
  { key: "unsafe", label: "Felt unsafe in person" },
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number]["key"];

export const COMPLIMENTS = [
  { key: "taste", label: "Great food taste" },
  { key: "shortcuts", label: "Knows every shortcut" },
  { key: "laugh", label: "Made me laugh" },
  { key: "paperwork", label: "Saved me from paperwork" },
] as const;
export type ComplimentKind = (typeof COMPLIMENTS)[number]["key"];

export const QUICK_REPLIES = [
  { key: "today", text: "Today?" },
  { key: "week", text: "This week?" },
  { key: "place", text: "You choose the place" },
] as const;

export const LANGUAGES = [
  "en", "it", "es", "fr", "de", "pt", "nl", "da", "sv", "no", "fi", "is", "pl", "cs", "sk", "hu", "ro", "bg", "hr", "sr",
  "sl", "el", "tr", "ru", "uk", "ar", "he", "fa", "hi", "ur", "bn", "ta", "zh", "ja", "ko", "vi", "th", "id", "ms", "tl",
  "sw", "am", "ca", "eu", "gl", "et", "lv", "lt", "sq", "ga",
] as const;
export type Language = (typeof LANGUAGES)[number];

export function cityById(id: string) {
  return CITIES.find((city) => city.key === id);
}

export function missionByKey(key: string) {
  return MISSIONS.find((mission) => mission.key === key);
}

export function topicLabel(key: string): string {
  return TOPICS.find((topic) => topic.key === key)?.label ?? key;
}
