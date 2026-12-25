import { useQuery } from "convex/react";
import { ExternalLink } from "lucide-react";
import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById, type CityId } from "../../../shared/catalog";
import { PLACES } from "../../../shared/feed";
import type { Place } from "../../../shared/feed/types";
import { mapsLink } from "../../../shared/geo";
import { missionByKey } from "../../../shared/missions";
import { Button } from "../../components/Button";
import { CityMap, type Pin } from "../../components/CityMap";
import { Stamp } from "../../components/Stamp";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { useWish } from "../../lib/useWish";
import styles from "./MapScreen.module.css";

type Taken = { missionKey: string; at: number; placeKey: string | null }[];

/** Where the missions happen, and where yours already did. */
export function MapScreen({ token, homeCity }: { token: string; homeCity: CityId }) {
  const [params, setParams] = useSearchParams();
  const cityId = cityById(params.get("city") ?? "")?.key ?? homeCity;
  const passport = useQuery(api.passport.get, { token, cityId });
  const stamps: Taken | undefined = passport?.role === "new" ? passport.stamps : undefined;
  const places = PLACES[cityId];
  const chosen = places.find((place) => place.key === params.get("place"));
  const done = (stamps ?? []).filter((stamp) => stamp.placeKey);
  const loose = (stamps ?? []).length - done.length;

  const taken = done.map((stamp) => stamp.placeKey).join();
  const pins = useMemo<Pin[]>(
    () => places.map((place) => ({ key: place.key, kind: taken.split(",").includes(place.key) ? "stamp" : "place", point: { lat: place.lat, lng: place.lng }, label: place.name })),
    [places, taken],
  );
  const choose = (place: string) => setParams({ city: cityId, place }, { replace: true });

  return (
    <>
      <TopBar title={`Map of ${cityById(cityId)?.name}`} back="/passport" />
      <main className={styles.screen}>
        {/* Waits for the stamps, because a pin does not change kind by itself. */}
        <div className={styles.map}>{passport !== undefined && <CityMap key={cityId} cityId={cityId} pins={pins} selected={chosen?.key} onSelect={choose} />}</div>
        <div key={chosen?.key} className={styles.panel}>
          {chosen ? (
            <Details token={token} cityId={cityId} place={chosen} stamps={done.filter((stamp) => stamp.placeKey === chosen.key)} />
          ) : (
            <>
              <h2>{done.length > 0 ? "Your stamps are ticked" : "Places for your missions"}</h2>
              {loose > 0 && <p className="small muted">{`${loose} more ${loose === 1 ? "stamp has" : "stamps have"} no place on the map.`}</p>}
              <ul className={styles.list}>
                {places.map((place) => (
                  <li key={place.key}>
                    <button type="button" className={styles.row} onClick={() => choose(place.key)}>
                      <strong>{place.name}</strong>
                      <span className="small muted">{missionByKey(place.missions[0])?.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </main>
      <TabBar />
    </>
  );
}

function Details({ token, cityId, place, stamps }: { token: string; cityId: CityId; place: Place; stamps: Taken }) {
  const navigate = useNavigate();
  const { find } = useWish(token);
  const missions = place.missions.map(missionByKey).filter((mission) => mission !== undefined);
  return (
    <>
      <h2>{place.name}</h2>
      <p className="muted">{place.address}</p>
      {stamps.map((stamp) => (
        <Stamp key={stamp.missionKey} cityId={cityId} missionKey={stamp.missionKey} at={stamp.at} />
      ))}
      <p>{`Good for: ${missions.map((mission) => mission.title).join(", ")}`}</p>
      {missions[0] && <Button onClick={() => find(missions[0].key)}>Do this with a Local</Button>}
      <a className={styles.maps} href={mapsLink(place, cityById(cityId)!.name)} target="_blank" rel="noreferrer">
        <ExternalLink size={18} aria-hidden />
        Open in Google Maps
      </a>
      <p className="small muted">
        {"Checked on "}
        <a href={place.source} target="_blank" rel="noreferrer">this page</a>
        . Opening times change: look before you go.
      </p>
      <Button variant="link" onClick={() => navigate(`/map?city=${cityId}`, { replace: true })}>
        All places
      </Button>
    </>
  );
}
