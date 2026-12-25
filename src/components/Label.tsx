import type { ReactNode } from "react";
import styles from "./Label.module.css";

/** A paper label stuck on slightly crooked. */
export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.label} ${className}`}>{children}</div>;
}
