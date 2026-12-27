import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router";
import styles from "./TabBar.module.css";

/** `count` shows next to the icon, `alert` is a dot with its own words. */
export type Tab = { to: string; label: string; Icon: LucideIcon; end?: boolean; count?: number; alert?: string };

/** The bottom bar of a section. */
export function Tabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  return (
    <nav className={styles.bar} aria-label={label} style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
      {tabs.map(({ to, label: name, Icon, end, count, alert }) => (
        <NavLink key={to} to={to} end={end} className={styles.tab} aria-label={count === undefined ? undefined : `${name} (${count})`}>
          <span className={styles.icon}>
            <Icon size={20} aria-hidden />
            {alert && <span className={styles.dot} role="img" aria-label={alert} />}
            {count !== undefined && count > 0 && <span className={styles.count}>{count}</span>}
          </span>
          {name}
        </NavLink>
      ))}
    </nav>
  );
}
