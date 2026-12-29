import { Layers, MessagesSquare, Stamp } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { APP_NAME, UMBRELLA_NAME } from "../../../shared/brand";
import { CITIES, ROLES } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { DemoChoice } from "../../components/DemoChoice";
import { CITY_FADE_MS, CITY_SLIDE_MS } from "../../components/motion";
import { errorText } from "../../lib/errors";
import { rememberSection } from "../../lib/section";
import { setMode, useSession } from "../../lib/session";
import { cityTheme } from "../../lib/theme";
import styles from "./Landing.module.css";

const STEPS = [
  { Icon: Layers, text: "Swipe locals" },
  { Icon: MessagesSquare, text: "Pick a mission together" },
  { Icon: Stamp, text: "Do it, get the stamp" },
];

/** One city after the other. A link to a city, or reduced motion, keeps it still. */
function useCitySlides(linked: string | null) {
  const reduced = useReducedMotion();
  const first = CITIES.findIndex((city) => city.key === linked);
  const [index, setIndex] = useState(Math.max(first, 0));
  const still = reduced || first >= 0;

  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setIndex((old) => (old + 1) % CITIES.length), CITY_SLIDE_MS);
    return () => clearInterval(timer);
  }, [still]);

  return index;
}

/** The way into Meet Your Local, also from an invitation or a link to a city. */
export function Landing() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [choosing, setChoosing] = useState(false);
  const { startDemo } = useSession();
  const [error, setError] = useState("");
  const worldId = params.get("demo");
  const role = ROLES.find((r) => r === params.get("role"));
  // Once an invitation fails, the normal way in comes back.
  const invited = worldId !== null && role !== undefined && !error;
  const linked = CITIES.find((c) => c.key === params.get("city"));
  const slide = useCitySlides(linked?.key ?? null);
  const city = CITIES[slide];

  function createProfile() {
    setMode("real");
    rememberSection("meet");
    navigate({ pathname: "/join", search: params.toString() });
  }

  async function join() {
    try {
      await startDemo(role!, { cityId: city.key, worldId: worldId! });
      navigate("/discover");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <main className={styles.landing} style={cityTheme(city.key)}>
      <div className={styles.photos} aria-hidden>
        {CITIES.map((c, index) => (
          <img
            key={c.key}
            className={styles.photo}
            src={`/cities/${c.key}.webp`}
            alt=""
            // Only the first one is needed right away.
            loading={index === slide ? "eager" : "lazy"}
            style={{ opacity: index === slide ? 1 : 0, transitionDuration: `${CITY_FADE_MS}ms` }}
          />
        ))}
      </div>
      <header className={styles.top}>
        <p className={styles.brand}>
          <img src="/icon.svg" width={34} height={34} alt="" />
          {APP_NAME}
          <Link to="/" className={styles.umbrella}>
            <img src="/unilife.svg" width={26} height={26} alt="" />
            {UMBRELLA_NAME}
          </Link>
        </p>
        <h1 className={styles.headline}>New city. <br />
          Pick your people.</h1>
        <p className={styles.cities} aria-hidden>
          {CITIES.map((c, index) => (
            <span key={c.key} className={index === slide ? styles.here : styles.city}>{c.name}</span>
          ))}
        </p>
      </header>
      <section className={styles.panel}>
        <ol className={styles.steps}>
          {STEPS.map(({ Icon, text }) => (
            <li key={text} className={styles.step}>
              <span className={styles.icon}>
                <Icon size={22} aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ol>
        {error && <p className="error" role="alert">{error}</p>}
        {invited ? (
          <>
            <p className={styles.note}>{`A friend is trying the demo in ${city.name}. Join them and match.`}</p>
            <Button onClick={join}>{role === "local" ? "Join the demo as a Local" : "Join the demo as New here"}</Button>
          </>
        ) : (
          <>
            <Button onClick={() => setChoosing(true)}>Try the demo</Button>
            <Button variant="light" onClick={createProfile}>
              Create my profile
            </Button>
            <p className={styles.note}>The demo needs no sign-up. Not a dating app.</p>
          </>
        )}
      </section>
      {choosing && <DemoChoice cityId={linked?.key} onClose={() => setChoosing(false)} />}
    </main>
  );
}
