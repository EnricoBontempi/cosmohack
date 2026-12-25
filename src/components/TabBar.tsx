import { BookMarked, Layers, MessagesSquare } from "lucide-react";
import { NavLink } from "react-router";
import styles from "./TabBar.module.css";

const TABS = [
  { to: "/discover", label: "Discover", Icon: Layers },
  { to: "/matches", label: "Matches", Icon: MessagesSquare },
  { to: "/passport", label: "Passport", Icon: BookMarked },
];

export function TabBar({ matchesDot = false }: { matchesDot?: boolean }) {
  return (
    <nav className={styles.bar} aria-label="Main">
      {TABS.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={styles.tab}>
          <span className={styles.icon}>
            <Icon size={20} aria-hidden />
            {matchesDot && to === "/matches" && <span className={styles.dot} role="img" aria-label="Something expires soon" />}
          </span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
