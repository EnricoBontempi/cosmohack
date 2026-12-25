import { ArrowLeft, ArrowRight } from "lucide-react";
import { APP_NAME, TAGLINE } from "../../shared/brand";
import styles from "./BesideApp.module.css";

/** Only next to the phone-sized app on a wide screen: what this is, and that the keyboard works too. */
export function BesideApp() {
  return (
    <aside className={styles.beside}>
      <p className={styles.brand}>
        <img src="/icon.svg" width={44} height={44} alt="" />
        {APP_NAME}
      </p>
      <p className={styles.tagline}>{TAGLINE}</p>
      <p className={styles.keys}>
        Made for a phone. Here you can drag the cards, or use
        <kbd><ArrowLeft size={15} aria-label="left arrow" /></kbd>
        <kbd><ArrowRight size={15} aria-label="right arrow" /></kbd>
      </p>
    </aside>
  );
}
