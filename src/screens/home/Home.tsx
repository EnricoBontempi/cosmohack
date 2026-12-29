import { useQuery } from "convex/react";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { SLOGAN } from "../../../shared/market/texts";
import { APP_NAME, MARKET_NAME, PLANS_NAME, UMBRELLA_NAME } from "../../../shared/brand";
import { Button } from "../../components/Button";
import { DemoChoice } from "../../components/DemoChoice";
import { errorText } from "../../lib/errors";
import { rememberSection, SECTION_HOME, type Section } from "../../lib/section";
import { ensureRealToken, setMode, useSession } from "../../lib/session";
import styles from "./Home.module.css";

const POSTCARDS = ["tokyo", "lisbon", "milan"];

/** The door of UniLife: what it offers, and for each section the real way in and the demo. */
export function Home() {
  const navigate = useNavigate();
  const { me, startDemo } = useSession();
  const realHomes = useQuery(api.housing.open);
  const [choosing, setChoosing] = useState<Section | null>(null);
  const [error, setError] = useState("");

  async function sampleHomes() {
    setError("");
    try {
      await startDemo("new", { cityId: "milan" });
      navigate(SECTION_HOME.housing);
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  function browse() {
    if (!me) ensureRealToken();
    navigate(SECTION_HOME.housing);
  }

  function createProfile(section: Section) {
    setMode("real");
    rememberSection(section);
    navigate("/join");
  }

  return (
    <main className={styles.home}>
      <header className={styles.top}>
        <p className={styles.brand}>
          <img src="/unilife.svg" width={40} height={40} alt="" />
          {UMBRELLA_NAME}
        </p>
        <h1>
          New city? Find your home. <span>Find your people.</span>
        </h1>
      </header>

      <div className={styles.doors}>
        <section className={`${styles.door} ${styles.housing}`} aria-label="Housing">
          <div className={styles.text}>
            <p className={styles.where}>Milan</p>
            <h2>Housing</h2>
            <p>Scroll rooms and flats, compare costs and distances, then open the original listing.</p>
            <img className={styles.facade} src="/door-homes.svg" alt="" />
          </div>
          <div className={styles.actions}>
            {me ? (
              <Button onClick={browse}>
                Open Housing
                <ArrowRight size={19} aria-hidden />
              </Button>
            ) : (
              <>
                {realHomes && <Button onClick={browse}>Browse homes</Button>}
                <Button variant={realHomes ? "light" : "primary"} onClick={sampleHomes}>
                  Try sample homes
                </Button>
              </>
            )}
          </div>
          {!me && <p className={styles.note}>{realHomes === false ? "Made-up homes: real ones aren't open yet." : "No profile needed."}</p>}
        </section>

        <section className={`${styles.door} ${styles.meet}`} aria-label={APP_NAME}>
          <div className={styles.postcards} aria-hidden>
            {POSTCARDS.map((city) => (
              <img key={city} src={`/cities/${city}.webp`} alt="" />
            ))}
          </div>
          <div className={styles.text}>
            <p className={styles.where}>10 cities</p>
            <h2>{APP_NAME}</h2>
            <p>Choose a Local, pick something to do together, meet up and collect the stamp.</p>
          </div>
          <div className={styles.actions}>
            {me ? (
              <Button onClick={() => navigate(SECTION_HOME.meet)}>
                {`Open ${APP_NAME}`}
                <ArrowRight size={19} aria-hidden />
              </Button>
            ) : (
              <>
                <Button onClick={() => createProfile("meet")}>Create my profile</Button>
                <Button variant="light" onClick={() => setChoosing("meet")}>
                  Try the demo
                </Button>
              </>
            )}
          </div>
          {!me && <p className={styles.note}>18+. The demo needs no sign-up.</p>}
        </section>

        <section className={`${styles.door} ${styles.plans}`} aria-label={PLANS_NAME}>
          <img className={styles.cover} src="/plans/newyork-central-park-picnic.webp" alt="" />
          <div className={styles.text}>
            <p className={styles.where}>10 cities</p>
            <h2>{PLANS_NAME}</h2>
            <p>Small groups, real plans. Pick one and join, or start your own.</p>
          </div>
          <div className={styles.actions}>
            {me ? (
              <Button onClick={() => navigate(SECTION_HOME.plans)}>
                {`Open ${PLANS_NAME}`}
                <ArrowRight size={19} aria-hidden />
              </Button>
            ) : (
              <>
                <Button onClick={() => setChoosing("plans")}>{`Try ${PLANS_NAME}`}</Button>
                <Button variant="light" onClick={() => createProfile("plans")}>{`Sign up for ${PLANS_NAME}`}</Button>
              </>
            )}
          </div>
          {!me && <p className={styles.note}>18+. The demo needs no sign-up.</p>}
        </section>

        <section className={`${styles.door} ${styles.market}`} aria-label={MARKET_NAME}>
          <img className={styles.cover} src="/market/milan-kitchen-kit.webp" alt="" />
          <div className={styles.text}>
            <p className={styles.where}>10 cities</p>
            <h2>{MARKET_NAME}</h2>
            <p>{`${SLOGAN} Find it nearby, or give it a new home.`}</p>
          </div>
          <div className={styles.actions}>
            {me ? (
              <Button onClick={() => navigate(SECTION_HOME.market)}>
                {`Open ${MARKET_NAME}`}
                <ArrowRight size={19} aria-hidden />
              </Button>
            ) : (
              <>
                <Button onClick={() => setChoosing("market")}>{`Try ${MARKET_NAME}`}</Button>
                <Button variant="light" onClick={() => createProfile("market")}>{`Sign up for ${MARKET_NAME}`}</Button>
              </>
            )}
          </div>
          {!me && <p className={styles.note}>18+. The demo needs no sign-up.</p>}
        </section>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {choosing && <DemoChoice to={SECTION_HOME[choosing]} onClose={() => setChoosing(null)} />}
    </main>
  );
}
