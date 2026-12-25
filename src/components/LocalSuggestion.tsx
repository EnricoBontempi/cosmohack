import { useNavigate } from "react-router";
import { cityById, type CityId } from "../../shared/catalog";
import { Button } from "./Button";
import styles from "./LocalSuggestion.module.css";

/** Home is one of our cities: offer to be a Local there too. */
export function LocalSuggestion({ cityId }: { cityId: CityId }) {
  const navigate = useNavigate();
  const city = cityById(cityId)?.name;
  return (
    <div className={styles.box}>
      <p>{`You know ${city}. Want to show someone around?`}</p>
      <Button variant="light" onClick={() => navigate(`/profile/city?local=${cityId}`)}>{`Be a Local in ${city}`}</Button>
    </div>
  );
}
