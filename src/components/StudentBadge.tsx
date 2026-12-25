import { GraduationCap } from "lucide-react";
import styles from "./StudentBadge.module.css";

/** Says that it is simulated wherever it shows, so nobody trusts it for more than it is. */
export function StudentBadge({ onPhoto = false }: { onPhoto?: boolean }) {
  return (
    <span className={onPhoto ? styles.onPhoto : styles.badge}>
      <GraduationCap size={16} aria-hidden />
      Student (simulated)
    </span>
  );
}
