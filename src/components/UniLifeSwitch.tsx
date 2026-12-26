import { NavLink, useLocation } from "react-router";
import { APP_NAME, UMBRELLA_NAME } from "../../shared/brand";
import styles from "./UniLifeSwitch.module.css";

/** The two sections of UniLife. Changing section changes nothing about who you are or where. */
export function UniLifeSwitch() {
  const housing = useLocation().pathname.startsWith("/housing");
  return (
    <nav className={styles.switch} aria-label={UMBRELLA_NAME}>
      <NavLink to="/discover" className={styles.option} aria-current={housing ? undefined : "page"}>
        {APP_NAME}
      </NavLink>
      <NavLink to="/housing" className={styles.option}>
        Housing
      </NavLink>
    </nav>
  );
}
