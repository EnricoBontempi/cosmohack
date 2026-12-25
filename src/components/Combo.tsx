import { useState, type FocusEvent, type KeyboardEvent } from "react";
import styles from "./Combo.module.css";
import { Field } from "./Field";

type Option = { key: string; label: string };
type Props = { label: string; options: Option[]; selected?: string; onPick: (key: string) => void };

/** A field that searches a long list while you type. */
export function Combo({ label, options, selected = "", onPick }: Props) {
  const [query, setQuery] = useState<string | null>(null);
  const shown = query ?? options.find((o) => o.key === selected)?.label ?? "";
  const matches = query ? options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5) : [];

  function pick(key: string) {
    onPick(key);
    setQuery(null);
  }

  /** Leaving without choosing puts the last choice back: half a word is not an answer. */
  function leave(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setQuery(null);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || !matches[0]) return;
    event.preventDefault();
    pick(matches[0].key);
  }

  return (
    <div onBlur={leave}>
      <Field label={label}>
        <input value={shown} autoComplete="off" placeholder="Type to search" onKeyDown={onKeyDown} onChange={(event) => setQuery(event.target.value)} />
      </Field>
      {matches.length > 0 && (
        <ul className={styles.list} aria-label={`${label} results`}>
          {matches.map((option) => (
            <li key={option.key}>
              {/* Safari does not focus a tapped button: without this the list would close before the tap counts. */}
              <button type="button" className={styles.option} onPointerDown={(event) => event.preventDefault()} onClick={() => pick(option.key)}>
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {query?.trim() && matches.length === 0 && <p className={`small muted ${styles.none}`} role="status">Nothing with that name. Try the English one.</p>}
    </div>
  );
}
