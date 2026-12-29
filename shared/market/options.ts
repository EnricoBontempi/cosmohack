// The closed lists of UniMarket.

export const CATEGORIES = [
  { key: "books", label: "Books" },
  { key: "study", label: "Study gear" },
  { key: "kitchen", label: "Kitchen" },
  { key: "home", label: "Home" },
  { key: "furniture", label: "Furniture & lamps" },
  { key: "bikes", label: "Bikes" },
  { key: "other", label: "Other" },
] as const;
export type Category = (typeof CATEGORIES)[number]["key"];

export const CONDITIONS = [
  { key: "new", label: "New" },
  { key: "likeNew", label: "Like new" },
  { key: "good", label: "Good" },
  { key: "worn", label: "Well used" },
] as const;
export type Condition = (typeof CONDITIONS)[number]["key"];

export const LISTING_REPORT_REASONS = [
  { key: "prohibited", label: "Something that shouldn't be sold" },
  { key: "misleading", label: "Fake or misleading" },
  { key: "offensive", label: "Offensive" },
  { key: "scam", label: "Looks like a scam" },
  { key: "private", label: "Shows someone's private information" },
] as const;

export const categoryLabel = (key: string) => CATEGORIES.find((category) => category.key === key)?.label ?? "";
export const conditionLabel = (key: string) => CONDITIONS.find((condition) => condition.key === key)?.label ?? "";
