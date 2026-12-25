import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { cityById, type CityId } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { useSession } from "../../lib/session";
import { shareImage } from "../../lib/share";
import { GuidePanel } from "./GuidePanel";
import styles from "./Passport.module.css";
import { drawPassport } from "./shareImage";
import { StampBook } from "./StampBook";

export function Passport() {
  const { token } = useSession();
  const [cityId, setCityId] = useState<CityId>();
  const passport = useQuery(api.passport.get, token ? { token, cityId } : "skip");
  const [error, setError] = useState("");

  async function share() {
    setError("");
    try {
      await shareImage(await drawPassport(passport!), "passport.png");
    } catch {
      setError("That didn't work. Try again.");
    }
  }

  return (
    <>
      <TopBar title="Passport" />
      <main className="screen">
        {passport && passport.cities.length > 1 && (
          <div className={styles.cities}>
            {passport.cities.map((city) => (
              <Chip key={city} selected={city === passport.cityId} onClick={() => setCityId(city)}>
                {cityById(city)?.name}
              </Chip>
            ))}
          </div>
        )}
        {passport?.role === "new" && <StampBook cityId={passport.cityId} stamps={passport.stamps} />}
        {passport?.role === "local" && <GuidePanel guidedCount={passport.guidedCount} countries={passport.countries} compliments={passport.topCompliments} />}
        {passport && (
          <Button variant="light" onClick={share}>
            Share
          </Button>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      <TabBar />
    </>
  );
}
