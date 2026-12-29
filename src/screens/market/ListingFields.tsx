import { Plus, X } from "lucide-react";
import type { CityId } from "../../../shared/catalog";
import { KIT_ITEM_MAX, KIT_ITEMS_MAX, LISTING_TEXT_MAX, LISTING_TITLE_MAX } from "../../../shared/limits";
import { currencyOf, currencySymbol } from "../../../shared/market/money";
import { CATEGORIES, CONDITIONS } from "../../../shared/market/options";
import { TEXT_HINT, ZONE_HINT } from "../../../shared/market/texts";
import { ELSEWHERE, ZONES } from "../../../shared/market/zones";
import { Button } from "../../components/Button";
import { Choice } from "../../components/Choice";
import { Field } from "../../components/Field";
import type { Draft, Wrong } from "./draft";
import styles from "./ListingForm.module.css";

type Props = { cityId: CityId; today: string; value: Draft; onChange: (changes: Partial<Draft>) => void; wrong: Wrong | null };

/** Everything of the form after the photos, in the order of the page. */
export function ListingFields({ cityId, today, value, onChange, wrong }: Props) {
  const { code } = currencyOf(cityId);
  const item = (index: number, text: string) => onChange({ items: value.items.map((old, i) => (i === index ? text : old)) });
  const gift = wrong === "price" && value.price.trim() === "0";

  return (
    <>
      <Field label="Title" error={wrong === "title"}>
        <input value={value.title} maxLength={LISTING_TITLE_MAX} placeholder="Desk lamp" onChange={(event) => onChange({ title: event.target.value })} />
      </Field>
      <Field label="Category" error={wrong === "category"}>
        <select value={value.category} onChange={(event) => onChange({ category: event.target.value as Draft["category"] })}>
          <option value="" disabled>
            Choose one
          </option>
          {CATEGORIES.map(({ key, label }) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <div className={styles.group}>
        <span className={styles.legend}>Condition</span>
        <Choice label="Condition" options={CONDITIONS} value={value.condition} columns={2} onChange={(condition) => onChange({ condition: condition as Draft["condition"] })} />
        {wrong === "condition" && <p className="error" role="alert">Choose the condition.</p>}
      </div>
      <Choice
        label="One item or a kit"
        options={[
          { key: "one", label: "One item" },
          { key: "kit", label: "A kit" },
        ]}
        value={value.kit ? "kit" : "one"}
        onChange={(key) => onChange({ kit: key === "kit" })}
      />
      {value.kit && (
        <div className={styles.group} role="group" aria-label="What's in the kit">
          <span className={styles.legend}>What's in the kit</span>
          {value.items.map((text, index) => (
            <div key={index} className={styles.item}>
              <input aria-label={`Item ${index + 1}`} value={text} maxLength={KIT_ITEM_MAX} onChange={(event) => item(index, event.target.value)} />
              <button type="button" aria-label={`Remove item ${index + 1}`} onClick={() => onChange({ items: value.items.filter((_, i) => i !== index) })}>
                <X size={18} aria-hidden />
              </button>
            </div>
          ))}
          {value.items.length < KIT_ITEMS_MAX && (
            <Button variant="light" onClick={() => onChange({ items: [...value.items, ""] })}>
              <Plus size={18} aria-hidden />
              Add an item
            </Button>
          )}
          {wrong === "items" && <p className="error" role="alert">List at least two different things, a few letters each.</p>}
        </div>
      )}
      <Field label="Description" error={wrong === "description"}>
        <textarea value={value.description} maxLength={LISTING_TEXT_MAX} onChange={(event) => onChange({ description: event.target.value })} />
      </Field>
      <p className="small muted">{TEXT_HINT}</p>
      <Choice
        label="Sell or give away"
        options={[
          { key: "sell", label: "Sell" },
          { key: "give", label: "Give away" },
        ]}
        value={value.gift ? "give" : "sell"}
        onChange={(key) => onChange({ gift: key === "give" })}
      />
      {!value.gift && (
        <Field label={`Price (${currencySymbol(code)} · ${code})`} error={wrong === "price" && !gift}>
          <input value={value.price} inputMode="numeric" onChange={(event) => onChange({ price: event.target.value })} />
        </Field>
      )}
      {!value.gift && gift && <p className="error" role="alert">Choose Give away for a gift.</p>}
      <Field label="Zone" error={wrong === "zone"}>
        <select value={value.zone} onChange={(event) => onChange({ zone: event.target.value })}>
          <option value="" disabled>
            Choose one
          </option>
          {[...ZONES[cityId], ELSEWHERE].map((zone) => (
            <option key={zone}>{zone}</option>
          ))}
        </select>
      </Field>
      <p className="small muted">{ZONE_HINT}</p>
      <div className={styles.group}>
        <span className={styles.legend}>Pick-up</span>
        <Choice
          label="Pick-up"
          options={[
            { key: "any", label: "Any time" },
            { key: "dates", label: "From" },
          ]}
          value={value.dated ? "dates" : "any"}
          onChange={(key) => onChange({ dated: key === "dates" })}
        />
        {value.dated && (
          <div className={styles.dates}>
            <Field label="From">
              <input type="date" value={value.from} min={today} onChange={(event) => onChange({ from: event.target.value })} />
            </Field>
            <Field label="Until (optional)">
              <input type="date" value={value.to} min={value.from} onChange={(event) => onChange({ to: event.target.value })} />
            </Field>
          </div>
        )}
        {wrong === "dates" && <p className="error" role="alert">Choose pick-up days from today, within the next six months.</p>}
      </div>
    </>
  );
}
