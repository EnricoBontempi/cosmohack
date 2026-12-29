import { useQuery } from "convex/react";
import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { flag } from "../../../shared/format";
import { GONE, SIMULATED_PERSON } from "../../../shared/market/texts";
import { Avatar } from "../../components/Avatar";
import { SafetySheet } from "../../components/SafetySheet";
import { StudentBadge } from "../../components/StudentBadge";
import { TopBar } from "../../components/TopBar";
import { countryName, languageName } from "../../lib/names";
import type { Me } from "../../lib/session";
import styles from "./Seller.module.css";
import { Thumbs } from "./Thumbs";

/** Who sells. Nothing of the matching: no prompts, topics, compliments or yes and no. */
export function Seller({ token, me }: { token: string; me: Me }) {
  const profileId = useParams().profileId!;
  const person = useQuery(api.market.seller, { token, profileId });
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { back?: string } | null };
  const [safety, setSafety] = useState(false);
  const back = state?.back ?? "/market";
  const other = person && person.profileId !== me.profileId;

  const more = other && (
    <button type="button" className={styles.more} aria-label="Block or report" onClick={() => setSafety(true)}>
      <Ellipsis aria-hidden />
    </button>
  );

  return (
    <>
      <TopBar title="Seller" back={back} action={more} />
      <main className="screen" aria-busy={person === undefined}>
        {person === null && <h2>{GONE}</h2>}
        {person && (
          <>
            <div className={styles.head}>
              <Avatar url={person.photoUrl} size={104} />
              <h2>{person.nickname}</h2>
              <p>{`From ${person.homeCity}, ${countryName(person.homeCountry)} ${flag(person.homeCountry)}`}</p>
              <p className={styles.role}>{person.role === "local" ? "Local" : `New in ${cityById(person.cityId)!.name}`}</p>
              {person.studentBadge && <StudentBadge />}
              {person.simulated && <p className="small muted">{SIMULATED_PERSON}</p>}
            </div>
            <dl className={styles.facts}>
              <dt>University</dt>
              <dd>{person.university}</dd>
              <dt>Speaks</dt>
              <dd>{person.languages.map(languageName).join(", ")}</dd>
            </dl>
            {person.listings.length > 0 && (
              <>
                <h2>Listings</h2>
                <Thumbs listings={person.listings} label="Listings" />
              </>
            )}
          </>
        )}
      </main>
      {safety && person && (
        <SafetySheet
          token={token}
          profileId={person.profileId}
          name={person.nickname}
          onDone={() => navigate("/market")}
          onClose={() => setSafety(false)}
        />
      )}
    </>
  );
}
