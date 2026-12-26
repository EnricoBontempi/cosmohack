import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { isPoint } from "../../../shared/geo";
import { AREA_CREDIT, CAMPUS_CREDIT, DESTINATIONS, DESTINATIONS_MAX, type Destination } from "../../../shared/housing/points";
import { Button } from "../../components/Button";
import { Field } from "../../components/Field";
import styles from "./Destinations.module.css";
import type { HousingStore } from "./store";

const NUMBER = /^-?\d+(\.\d+)?$/;

export function Destinations({ store: [state, update] }: { store: HousingStore }) {
  const { destinations, activeId } = state;
  const full = destinations.length >= DESTINATIONS_MAX;

  function add(destination: Destination) {
    update({ destinations: [...destinations, destination], activeId: activeId ?? destination.id });
  }

  function remove(id: string) {
    const rest = destinations.filter((destination) => destination.id !== id);
    // Without its point a radius means nothing.
    const wasActive = id === activeId;
    update({ destinations: rest, ...(wasActive ? { activeId: rest[0]?.id ?? null, radiusText: "", radiusMetres: null } : {}) });
  }

  function setRadius(text: string) {
    if (text === "") return update({ radiusText: "", radiusMetres: null });
    const km = NUMBER.test(text) ? Number(text) : 0;
    // While it makes no sense, the last good radius stays.
    update({ radiusText: text, ...(km > 0 ? { radiusMetres: km * 1000 } : {}) });
  }

  return (
    <>
      <Field label="Add a destination">
        <select value="" disabled={full} onChange={(event) => add(DESTINATIONS.find(({ id }) => id === event.target.value)!)}>
          <option value="" disabled>
            {full ? "Three chosen. Remove one first." : "Choose a place"}
          </option>
          {DESTINATIONS.filter(({ id }) => !destinations.some((chosen) => chosen.id === id)).map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      {!full && <OwnPoint onAdd={add} />}
      {destinations.length > 0 && (
        <ul className={styles.chosen} aria-label="Your destinations">
          {destinations.map(({ id, name }) => (
            <li key={id}>
              <label>
                <input type="radio" name="active-destination" checked={id === activeId} onChange={() => update({ activeId: id })} />
                {name}
              </label>
              <button type="button" aria-label={`Remove ${name}`} onClick={() => remove(id)}>
                <X size={18} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {destinations.length > 0 && (
        <Field label="Radius around the marked one (km)" error={state.radiusText !== "" && !(NUMBER.test(state.radiusText) && Number(state.radiusText) > 0)}>
          <input inputMode="decimal" value={state.radiusText} placeholder="Any" onChange={(event) => setRadius(event.target.value)} />
        </Field>
      )}
      <p className="small muted">{CAMPUS_CREDIT}</p>
      <p className="small muted">{AREA_CREDIT}</p>
    </>
  );
}

/** A point typed by hand. It lives in memory and goes away with the page. */
function OwnPoint({ onAdd }: { onAdd: (destination: Destination) => void }) {
  const [name, setName] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [wrong, setWrong] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const point = { lat: NUMBER.test(lat) ? Number(lat) : NaN, lng: NUMBER.test(lng) ? Number(lng) : NaN };
    if (!name.trim() || !isPoint(point)) return setWrong(true);
    onAdd({ id: `own-${crypto.randomUUID()}`, name: name.trim(), ...point });
    setName("");
    setLat("");
    setLng("");
    setWrong(false);
  }

  return (
    <details className={styles.own}>
      <summary>Add your own point</summary>
      <form onSubmit={submit}>
        <Field label="Name of the point">
          <input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Latitude">
          <input inputMode="decimal" value={lat} onChange={(event) => setLat(event.target.value)} />
        </Field>
        <Field label="Longitude">
          <input inputMode="decimal" value={lng} onChange={(event) => setLng(event.target.value)} />
        </Field>
        {wrong && <p className="error" role="alert">Give it a name, a latitude and a longitude.</p>}
        <Button variant="light" type="submit">
          Add point
        </Button>
      </form>
    </details>
  );
}
