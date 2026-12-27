import { parseEuros } from "../../../shared/housing/normalize";
import { Button } from "../../components/Button";
import { Choice } from "../../components/Choice";
import { Field } from "../../components/Field";
import { Sheet, SheetEnd } from "../../components/Sheet";
import { Destinations } from "./Destinations";
import styles from "./Housing.module.css";
import { NO_FILTERS, panelFilters, type HousingStore } from "./store";

const SORTS = [
  { key: "newest", label: "Newest first" },
  { key: "rent", label: "Lowest rent" },
] as const;

type Props = { store: HousingStore; zones: string[]; found: number; onClose: () => void };

/** What is not in the bar. The feed behind changes at once, and the button says how many homes are left. */
export function Filters({ store, zones, found, onClose }: Props) {
  const [state, update] = store;
  const text = state.maxRentText;
  const invalid = text !== "" && parseEuros(text) === undefined;

  function setRent(value: string) {
    const cents = value === "" ? null : parseEuros(value);
    // While it makes no sense, the last good value stays.
    update({ maxRentText: value, ...(cents === undefined ? {} : { maxRentCents: cents }) });
  }

  return (
    <Sheet title="Filters" onClose={onClose}>
      <Field label="Max rent per month (€)" error={invalid}>
        <input inputMode="decimal" value={text} placeholder="Any" onChange={(event) => setRent(event.target.value)} />
      </Field>
      <p className="muted small">Rent alone: condo fees, bills and one-off costs are not counted.</p>
      <Field label="Area">
        <select value={state.zone ?? ""} onChange={(event) => update({ zone: event.target.value || null })}>
          <option value="">All areas</option>
          {zones.map((zone) => (
            <option key={zone}>{zone}</option>
          ))}
        </select>
      </Field>
      <h3>Order</h3>
      <Choice label="Order" options={SORTS} value={state.sort} onChange={(sort) => update({ sort: sort as typeof state.sort })} />
      <h3>Your places</h3>
      <Destinations store={store} radius />
      <SheetEnd>
        <div className={styles.sheetEnd}>
          {panelFilters(state) > 0 && (
            <Button variant="light" onClick={() => update({ ...NO_FILTERS, kind: state.kind })}>
              Clear
            </Button>
          )}
          <Button onClick={onClose}>{`Show ${found} ${found === 1 ? "home" : "homes"}`}</Button>
        </div>
      </SheetEnd>
    </Sheet>
  );
}
