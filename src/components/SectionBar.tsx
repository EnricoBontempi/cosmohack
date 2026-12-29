import { UserRound } from "lucide-react";
import { Link, useLocation } from "react-router";
import { APP_NAME, MARKET_NAME, PLANS_NAME, UMBRELLA_NAME } from "../../shared/brand";
import { useSession } from "../lib/session";
import { lastSection, SECTION_HOME, sectionOf } from "../lib/section";
import styles from "./SectionBar.module.css";

/** On top of every main screen: UniLife, its four sections, and you. Changing section changes nothing about who you are. */
export function SectionBar() {
  const { me } = useSession();
  const { pathname } = useLocation();
  // The profile belongs to both: you are still where you came from.
  const section = pathname.startsWith("/profile") ? lastSection() : sectionOf(pathname);
  const photo = me?.photos[0]?.url;
  return (
    <div className={styles.bar}>
      <Link to="/" state={{ door: true }} className={styles.mark} aria-label={`${UMBRELLA_NAME} home`}>
        <img src="/unilife.svg" width={36} height={36} alt="" />
      </Link>
      <nav className={styles.switch} aria-label={UMBRELLA_NAME}>
        <Link to={SECTION_HOME.meet} className={styles.option} aria-current={section === "meet" ? "page" : undefined}>
          {APP_NAME}
        </Link>
        <Link to={SECTION_HOME.housing} className={styles.option} aria-current={section === "housing" ? "page" : undefined}>
          Housing
        </Link>
        <Link to={SECTION_HOME.plans} className={styles.option} aria-current={section === "plans" ? "page" : undefined}>
          {PLANS_NAME}
        </Link>
        <Link to={SECTION_HOME.market} className={styles.option} aria-current={section === "market" ? "page" : undefined}>
          {MARKET_NAME}
        </Link>
      </nav>
      <Link to="/profile" className={styles.avatar} aria-label="Your profile">
        {photo ? <img src={photo} alt="" /> : <UserRound size={21} aria-hidden />}
      </Link>
    </div>
  );
}
