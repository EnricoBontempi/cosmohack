import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useLocation } from "react-router";
import { APP_NAME, PLANS_NAME, TAGLINE, UMBRELLA_NAME } from "../../shared/brand";
import { sectionOf } from "../lib/section";
import styles from "./BesideApp.module.css";

/** Only next to the phone-sized app on a wide screen: what this is, and that the keyboard works too. */
export function BesideApp() {
  const plans = sectionOf(useLocation().pathname) === "plans";
  return (
    <aside className={styles.beside}>
      <p className={styles.brand}>
        <img src="/unilife.svg" width={44} height={44} alt="" />
        <span>
          {UMBRELLA_NAME}
          <small>{plans ? PLANS_NAME : APP_NAME}</small>
        </span>
      </p>
      <p className={styles.tagline}>{TAGLINE}</p>
      {plans ? (
        <p className={styles.keys}>
          Made for a phone. Use
          <kbd><ArrowUp size={15} aria-label="up arrow" /></kbd>
          <kbd><ArrowDown size={15} aria-label="down arrow" /></kbd>
          {" to browse plans."}
        </p>
      ) : (
        <p className={styles.keys}>
          Made for a phone. Here you can drag the cards, or use
          <kbd><ArrowLeft size={15} aria-label="left arrow" /></kbd>
          <kbd><ArrowRight size={15} aria-label="right arrow" /></kbd>
        </p>
      )}
    </aside>
  );
}
