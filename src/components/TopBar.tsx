import { ArrowLeft, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { useSession } from "../lib/session";
import styles from "./TopBar.module.css";

type Props = { title: string; back?: string; action?: ReactNode; profile?: boolean };

export function TopBar({ title, back, action, profile = true }: Props) {
  const { me } = useSession();
  const photo = me?.photos[0]?.url;
  return (
    <header className={styles.bar}>
      {back && (
        <Link to={back} className={styles.icon} aria-label="Back">
          <ArrowLeft aria-hidden />
        </Link>
      )}
      <h1 className={styles.title}>{title}</h1>
      {action}
      {profile && (
        <Link to="/profile" className={styles.avatar} aria-label="Your profile">
          {photo ? <img src={photo} alt="" /> : <UserRound aria-hidden />}
        </Link>
      )}
    </header>
  );
}
