import { flag, passportLine } from "../../../shared/format";
import { guideLevel } from "../../../shared/rules";
import { countryName } from "../../lib/names";
import styles from "./GuidePanel.module.css";

export function GuidePanel({ guidedCount, countries }: { guidedCount: number; countries: string[] }) {
  const { level, nextAt, nextLevel } = guideLevel(guidedCount);
  return (
    <>
      <h2 className={styles.line}>{passportLine(guidedCount)}</h2>
      <p className={styles.level}>{level}</p>
      {nextAt !== null && <p>{`${nextAt - guidedCount} more to ${nextLevel}`}</p>}
      <ul className={styles.flags} aria-label="Where they came from">
        {countries.map((code) => (
          <li key={code} role="img" aria-label={countryName(code)}>
            {flag(code)}
          </li>
        ))}
      </ul>
    </>
  );
}
