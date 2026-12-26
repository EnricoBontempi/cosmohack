import { parseEuros } from "../../../shared/housing/normalize";
import { Choice } from "../../components/Choice";
import { Field } from "../../components/Field";
import styles from "./Housing.module.css";
import { Destinations } from "./Destinations";
import type { HousingStore } from "./store";

const KIND_OPTIONS = [
  { key: "all", label: "All" },
  { key: "room", label: "Rooms" },
  { key: "apartment", label: "Apartments" },
] as const;

export function Filters({ store, zones }: { store: HousingStore; zones: string[] }) {
  const [state, update] = store;
  const text = state.maxRentText;
  const invalid = text !== "" && parseEuros(text) === undefined;

  function setRent(value: string) {
    const cents = value === "" ? null : parseEuros(value);
    // While it makes no sense, the last good value stays.
    update({ maxRentText: value, ...(cents === undefined ? {} : { maxRentCents: cents }) });
  }

  return (
    <div className={styles.filters}>
      <Choice label="Type of home" options={KIND_OPTIONS} value={state.kind} onChange={(kind) => update({ kind: kind as typeof state.kind })} />
      <Field label="Max rent per month (€)" error={invalid}>
        <input inputMode="decimal" value={text} placeholder="Any" onChange={(event) => setRent(event.target.value)} />
      </Field>
      <p className="muted small">Rent alone: condo fees, bills and one-off costs are not counted.</p>
      <details className={styles.more}>
        <summary>Area and destinations</summary>
        <Field label="Area">
          <select value={state.zone ?? ""} onChange={(event) => update({ zone: event.target.value || null })}>
            <option value="">All areas</option>
            {zones.map((zone) => (
              <option key={zone}>{zone}</option>
            ))}
          </select>
        </Field>
        <Destinations store={store} />
      </details>
    </div>
  );
}
