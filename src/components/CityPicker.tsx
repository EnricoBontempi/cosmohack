import { CITIES, type CityId } from "../../shared/catalog";
import { cityTheme } from "../lib/theme";
import styles from "./CityPicker.module.css";

/** All the cities as little posters. */
export function CityPicker({ value, onChange }: { value: string; onChange: (cityId: CityId) => void }) {
  return (
    <div className={styles.grid} role="group" aria-label="City">
      {CITIES.map((city) => (
        <button key={city.key} type="button" className={styles.city} style={cityTheme(city.key)} aria-pressed={city.key === value} onClick={() => onChange(city.key)}>
          <img src={`/cities/${city.key}.webp`} alt="" />
          <span className={styles.name}>{city.name}</span>
        </button>
      ))}
    </div>
  );
}
