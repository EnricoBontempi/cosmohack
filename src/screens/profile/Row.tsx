import { ChevronRight, type LucideIcon } from "lucide-react";
import styles from "./Profile.module.css";

export function Row({ Icon, label, onClick }: { Icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" className={styles.row} onClick={onClick}>
        <Icon size={20} aria-hidden />
        {label}
        <ChevronRight size={20} aria-hidden />
      </button>
    </li>
  );
}
