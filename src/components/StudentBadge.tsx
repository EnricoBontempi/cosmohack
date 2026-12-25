import { GraduationCap } from "lucide-react";
import styles from "./StudentBadge.module.css";

/** Says that it is simulated wherever it shows, so nobody trusts it for more than it is. */
export function StudentBadge() {
  return (
    <p className={styles.badge}>
      <GraduationCap size={16} aria-hidden />
      Student (simulated)
    </p>
  );
}
