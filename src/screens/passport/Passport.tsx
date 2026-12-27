import { useQuery } from "convex/react";
import { Map as MapIcon, Share2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById, type CityId } from "../../../shared/catalog";
import { missionsIn } from "../../../shared/missions";
import { Chip } from "../../components/Chip";
import { SectionBar } from "../../components/SectionBar";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { useSession } from "../../lib/session";
import { shareImage } from "../../lib/share";
import { cityTheme } from "../../lib/theme";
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
      <SectionBar />
      <TopBar title="Passport" />
      <main className="screen" style={cityTheme(passport?.cityId)}>
        {passport === undefined && <div className={`skeleton ${styles.loading}`} aria-busy="true" />}
        {passport && passport.cities.length > 1 && (
          <div className={styles.cities}>
            {passport.cities.map((city) => (
              <Chip key={city} selected={city === passport.cityId} onClick={() => setCityId(city)}>
                {cityById(city)?.name}
              </Chip>
            ))}
          </div>
        )}
        {passport && (
          <header className={styles.cover}>
            <img src={`/cities/${passport.cityId}.webp`} alt="" />
            <div className={styles.text}>
              <p>{passport.role === "new" ? "Passport" : "Local in"}</p>
              <h2>{cityById(passport.cityId)?.name}</h2>
              {passport.role === "new" && <Progress done={passport.stamps.length} total={missionsIn(passport.cityId).length} />}
            </div>
            <Link to={`/map?city=${passport.cityId}`} className={styles.map}>
              <MapIcon size={18} aria-hidden />
              Map
            </Link>
            <button type="button" className={styles.share} aria-label="Share" onClick={share}>
              <Share2 size={21} aria-hidden />
            </button>
          </header>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {passport?.role === "new" && <StampBook token={token!} cityId={passport.cityId} stamps={passport.stamps} />}
        {passport?.role === "local" && <GuidePanel guidedCount={passport.guidedCount} countries={passport.countries} compliments={passport.topCompliments} />}
      </main>
      <TabBar />
    </>
  );
}

function Progress({ done, total }: { done: number; total: number }) {
  return (
    <>
      <p className={styles.count}>{`${done} of ${total} stamps`}</p>
      <progress className={styles.bar} max={total} value={done} aria-label="Stamps" />
    </>
  );
}
