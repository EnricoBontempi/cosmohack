import { useQuery } from "convex/react";
import { BookMarked, Compass, Layers, MessagesSquare } from "lucide-react";
import { NavLink } from "react-router";
import { api } from "../../convex/_generated/api";
import { useSession } from "../lib/session";
import styles from "./TabBar.module.css";

const TABS = [
  { to: "/discover", label: "Discover", Icon: Layers },
  { to: "/city", label: "City", Icon: Compass },
  { to: "/matches", label: "Matches", Icon: MessagesSquare },
  { to: "/passport", label: "Passport", Icon: BookMarked },
];

export function TabBar() {
  const { token } = useSession();
  const matches = useQuery(api.matches.list, token ? { token } : "skip");
  const matchesDot = matches?.some((match) => match.expiresSoon);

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
