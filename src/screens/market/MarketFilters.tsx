import { useState } from "react";
import type { CityId } from "../../../shared/catalog";
import { currencyOf, formatPrice } from "../../../shared/market/money";
import { CATEGORIES, type Category } from "../../../shared/market/options";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { Sheet, SheetEnd } from "../../components/Sheet";
import styles from "./MarketFeed.module.css";
import { matches, NO_FILTERS, type Filters } from "./store";

type Props = {
  cityId: CityId;
  listings: { category: Category; price: number | null }[];
  value: Filters;
  onChange: (filters: Filters) => void;
  onClose: () => void;
};

export function MarketFilters({ cityId, listings, value, onChange, onClose }: Props) {
  const [draft, setDraft] = useState(value);
  const { code, tiers } = currencyOf(cityId);
  const prices: { label: string; maxPrice: Filters["maxPrice"] }[] = [
    { label: "Any price", maxPrice: null },
    { label: "Free", maxPrice: "free" },
    ...tiers.map((tier) => ({ label: `Up to ${formatPrice(tier, code)}`, maxPrice: tier })),
  ];
  const count = listings.filter((listing) => matches(listing, draft)).length;

  function toggle(key: Category) {
    const has = draft.categories.includes(key);
    setDraft({ ...draft, categories: has ? draft.categories.filter((other) => other !== key) : [...draft.categories, key] });
  }

  return (
    <Sheet title="Filters" onClose={onClose}>
      <h3>Category</h3>
      <div className={styles.chips} role="group" aria-label="Category">
        {CATEGORIES.map((category) => (
          <Chip key={category.key} selected={draft.categories.includes(category.key)} onClick={() => toggle(category.key)}>
            {category.label}
          </Chip>
        ))}
      </div>
      <h3>Price</h3>
      <div className={styles.chips} role="group" aria-label="Price">
        {prices.map(({ label, maxPrice }) => (
          <Chip key={label} selected={draft.maxPrice === maxPrice} onClick={() => setDraft({ ...draft, maxPrice })}>
            {label}
          </Chip>
        ))}
      </div>
      <Button variant="link" onClick={() => setDraft(NO_FILTERS)}>
        Clear filters
      </Button>
      <SheetEnd>
        <Button
          onClick={() => {
            onChange(draft);
            onClose();
          }}
        >
          {`Show ${count} ${count === 1 ? "listing" : "listings"}`}
        </Button>
      </SheetEnd>
    </Sheet>
  );
}
