import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import styles from "./TopBar.module.css";

type Props = { title: string; back?: string; action?: ReactNode };

export function TopBar({ title, back, action }: Props) {
  return (
    <header className={styles.bar}>
      {back && (
        <Link to={back} className={styles.icon} aria-label="Back">
          <ArrowLeft aria-hidden />
        </Link>
      )}
      <h1 className={styles.title}>{title}</h1>
      {action}
    </header>
  );
}
