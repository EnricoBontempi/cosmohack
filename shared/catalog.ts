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

/** `color` paints the whole app while you are in that city, `soft` is its background, `pop` the highlight. Times of a meeting are in `timeZone`. */
export const CITIES = [
  {
    key: "milan", name: "Milan", country: "IT", language: "it", aliases: ["milan", "milano"], stamp: "MILANO", timeZone: "Europe/Rome",
    color: "#C8283C", soft: "#FCEDEE", pop: "#FFD166",
    universities: ["Politecnico di Milano", "Università degli Studi di Milano", "Università Bocconi", "Università di Milano-Bicocca", "Università Cattolica", "IULM", "Other"],
  },
  {
    key: "madrid", name: "Madrid", country: "ES", language: "es", aliases: ["madrid"], stamp: "MADRID", timeZone: "Europe/Madrid",
    color: "#7A35C2", soft: "#F4ECFB", pop: "#FFC94D",
    universities: ["Universidad Complutense de Madrid", "Universidad Autónoma de Madrid", "Universidad Carlos III de Madrid", "Universidad Politécnica de Madrid", "Universidad Rey Juan Carlos", "IE University", "Other"],
  },
  {
    key: "copenhagen", name: "Copenhagen", country: "DK", language: "da", aliases: ["copenhagen", "kobenhavn", "københavn"], stamp: "KØBENHAVN", timeZone: "Europe/Copenhagen",
    color: "#00707A", soft: "#E6F4F4", pop: "#FFB38A",
    universities: ["University of Copenhagen", "Copenhagen Business School", "Technical University of Denmark", "IT University of Copenhagen", "Roskilde University", "Other"],
  },
  {
    key: "paris", name: "Paris", country: "FR", language: "fr", aliases: ["paris", "parigi"], stamp: "PARIS", timeZone: "Europe/Paris",
    color: "#2450D6", soft: "#EBF0FD", pop: "#FFB8CB",
    universities: ["Sorbonne Université", "Université Paris Cité", "Université Paris 1 Panthéon-Sorbonne", "Université PSL", "Sciences Po", "HEC Paris", "Other"],
  },
  {
    key: "berlin", name: "Berlin", country: "DE", language: "de", aliases: ["berlin", "berlino"], stamp: "BERLIN", timeZone: "Europe/Berlin",
    color: "#2B2A33", soft: "#F1F0EC", pop: "#FFE11A",
    universities: ["Freie Universität Berlin", "Humboldt-Universität zu Berlin", "Technische Universität Berlin", "Universität der Künste Berlin", "HTW Berlin", "Hertie School", "Other"],
  },
  {
    key: "lisbon", name: "Lisbon", country: "PT", language: "pt", aliases: ["lisbon", "lisboa", "lisbona"], stamp: "LISBOA", timeZone: "Europe/Lisbon",
    color: "#B54708", soft: "#FDF1E4", pop: "#8FD3F4",
    universities: ["Universidade de Lisboa", "Instituto Superior Técnico", "Universidade NOVA de Lisboa", "Iscte", "Universidade Católica Portuguesa", "Universidade Lusófona", "Other"],
  },
  {
    key: "newyork", name: "New York", country: "US", language: "en", aliases: ["new york", "new york city", "nyc"], stamp: "NEW YORK", timeZone: "America/New_York",
    color: "#1D3557", soft: "#EBF0F6", pop: "#F7C948",
    universities: ["New York University", "Columbia University", "The City University of New York", "Fordham University", "The New School", "Pratt Institute", "Other"],
  },
  {
    key: "tokyo", name: "Tokyo", country: "JP", language: "ja", aliases: ["tokyo", "tokio"], stamp: "TOKYO", timeZone: "Asia/Tokyo",
    color: "#B3186D", soft: "#FCEBF4", pop: "#A7E8E0",
    universities: ["The University of Tokyo", "Waseda University", "Keio University", "Sophia University", "Institute of Science Tokyo", "Hitotsubashi University", "Other"],
  },
  {
    key: "bangkok", name: "Bangkok", country: "TH", language: "th", aliases: ["bangkok", "krung thep"], stamp: "BANGKOK", timeZone: "Asia/Bangkok",
    color: "#75590A", soft: "#F8F3E3", pop: "#FFB0CB",
    universities: ["Chulalongkorn University", "Thammasat University", "Mahidol University", "Kasetsart University", "King Mongkut's University of Technology Thonburi", "Silpakorn University", "Other"],
  },
  {
    key: "mumbai", name: "Mumbai", country: "IN", language: "hi", aliases: ["mumbai", "bombay"], stamp: "MUMBAI", timeZone: "Asia/Kolkata",
    color: "#0F6B3A", soft: "#E8F5EC", pop: "#FFB347",
    universities: ["University of Mumbai", "IIT Bombay", "Tata Institute of Social Sciences", "St. Xavier's College", "SNDT Women's University", "NMIMS", "Other"],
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
  { key: "nonbinary", label: "Non-binary" },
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

export function topicLabel(key: string): string {
  return TOPICS.find((topic) => topic.key === key)?.label ?? key;
}
