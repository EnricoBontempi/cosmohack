import type { ReactNode } from "react";
import styles from "./Field.module.css";

/** A label, its control and, under it, what is wrong. */
export function Field({ label, error, children }: { label: string; error?: boolean; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        {children}
      </label>
      {error && <p className={styles.error} role="alert">Something's off here. Check it and try again.</p>}
    </div>
  );
}
