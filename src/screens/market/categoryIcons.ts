import { Armchair, Bike, BookOpen, CookingPot, Laptop, Package, Sofa } from "lucide-react";
import type { Category } from "../../../shared/market/options";

export const CATEGORY_ICONS: Record<Category, typeof Package> = {
  books: BookOpen,
  study: Laptop,
  kitchen: CookingPot,
  home: Sofa,
  furniture: Armchair,
  bikes: Bike,
  other: Package,
};
