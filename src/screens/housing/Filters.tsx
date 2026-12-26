import { parseEuros } from "../../../shared/housing/normalize";
import { Choice } from "../../components/Choice";
import { Field } from "../../components/Field";
import styles from "./Housing.module.css";
import type { HousingStore } from "./store";

const KIND_OPTIONS = [
  { key: "all", label: "All" },
  { key: "room", label: "Rooms" },
  { key: "apartment", label: "Apartments" },
] as const;

export function Filters({ store: [state, update] }: { store: HousingStore }) {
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
    </div>
  );
}
