// What can change in a listing that its chats tell about.

export type ListingStatus = "available" | "reserved" | "sold" | "expired" | "removed";

export type ListingEventData =
  | { type: "status"; to: ListingStatus }
  | { type: "price"; from: number | null; to: number | null }
  | { type: "title"; from: string; to: string }
  | { type: "pickup"; from: string; to?: string }
  | { type: "edited" };
