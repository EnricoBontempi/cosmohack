import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { cityById, type CityId } from "../../../shared/catalog";
import { Chip } from "../../components/Chip";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { useSession } from "../../lib/session";
import { GuidePanel } from "./GuidePanel";
import styles from "./Passport.module.css";
import { StampBook } from "./StampBook";

export function Passport() {
  const { token } = useSession();
  const [cityId, setCityId] = useState<CityId>();
  const passport = useQuery(api.passport.get, token ? { token, cityId } : "skip");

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
        {passport?.role === "local" && <GuidePanel guidedCount={passport.guidedCount} countries={passport.countries} />}
      </main>
      <TabBar />
    </>
  );
}
