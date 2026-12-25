import type { ReactNode } from "react";
import styles from "./Chip.module.css";

type Props = { selected: boolean; onClick: () => void; disabled?: boolean; children: ReactNode };

export function Chip({ selected, onClick, disabled, children }: Props) {
  return (
    <button type="button" className={styles.chip} aria-pressed={selected} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
