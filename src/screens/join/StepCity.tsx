import { CITIES, cityById } from "../../../shared/catalog";
import { Choice } from "../../components/Choice";
import { Field } from "../../components/Field";
import { cityError, type CityDraft } from "./draft";

const ROLE_OPTIONS = [
  { key: "new", label: "I just got here" },
  { key: "local", label: "I know this place" },
];

export function StepCity({ value, onChange }: { value: CityDraft; onChange: (value: CityDraft) => void }) {
  const set = (changes: Partial<CityDraft>) => onChange({ ...value, ...changes });
  const city = cityById(value.cityId);

  return (
    <>
      <h2>Which city are you in?</h2>
      <Choice
        label="City"
        options={CITIES.map((c) => ({ key: c.key, label: c.name }))}
        value={value.cityId}
        onChange={(cityId) => set({ cityId, university: "" })}
        columns={1}
      />
      {city && (
        <Field label="Your university there">
          <select value={value.university} onChange={(event) => set({ university: event.target.value })}>
            <option value="" disabled>
              Choose one
            </option>
            {city.universities.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </Field>
      )}
      <Choice label="How well you know it" options={ROLE_OPTIONS} value={value.role} onChange={(role) => set({ role })} />
      {value.role === "new" && (
        <>
          <Field label="Arriving">
            <input type="month" value={value.arriveMonth} onChange={(event) => set({ arriveMonth: event.target.value })} />
          </Field>
          <Field label="Leaving" error={cityError(value) === "leaveMonth"}>
            <input type="month" value={value.leaveMonth} onChange={(event) => set({ leaveMonth: event.target.value })} />
          </Field>
        </>
      )}
    </>
  );
}
