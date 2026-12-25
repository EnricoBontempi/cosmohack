import { useState } from "react";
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

  return (
    <div>
      <Field label={label}>
        <input value={shown} autoComplete="off" placeholder="Type to search" onChange={(event) => setQuery(event.target.value)} />
      </Field>
      {matches.length > 0 && (
        <ul className={styles.list} aria-label={`${label} results`}>
          {matches.map((option) => (
            <li key={option.key}>
              <button type="button" className={styles.option} onClick={() => pick(option.key)}>
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
