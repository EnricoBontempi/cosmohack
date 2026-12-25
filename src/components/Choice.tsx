import styles from "./Choice.module.css";

type Props = {
  label: string;
  options: readonly { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
  columns?: number;
};

/** One answer out of a few, as big buttons. */
export function Choice({ label, options, value, onChange, columns = options.length }: Props) {
  return (
    <div className={styles.group} role="group" aria-label={label} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {options.map((option) => (
        <button key={option.key} type="button" className={styles.option} aria-pressed={value === option.key} onClick={() => onChange(option.key)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
