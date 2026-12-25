import { Award } from "lucide-react";
import { useNavigate } from "react-router";
import { COMPLIMENTS } from "../../../shared/catalog";
import { flag, passportLine } from "../../../shared/format";
import { guideLevel } from "../../../shared/rules";
import { Button } from "../../components/Button";
import { countryName } from "../../lib/names";
import styles from "./GuidePanel.module.css";

type Props = { guidedCount: number; countries: string[]; compliments: string[] };

export function GuidePanel({ guidedCount, countries, compliments }: Props) {
  const navigate = useNavigate();
  const { level, nextAt, nextLevel } = guideLevel(guidedCount);
  return (
    <>
      <section className={styles.panel}>
        <p className={styles.level}>
          <Award size={20} aria-hidden />
          {level}
        </p>
        <h2 className={styles.line}>{passportLine(guidedCount)}</h2>
        {nextAt !== null && (
          <>
            <progress className={styles.bar} max={nextAt} value={guidedCount} aria-label="Next level" />
            <p>{`${nextAt - guidedCount} more to ${nextLevel}`}</p>
          </>
        )}
      </section>
      {countries.length > 0 && (
        <>
          <h2>Where they came from</h2>
          <ul className={styles.flags} aria-label="Where they came from">
            {countries.map((code) => (
              <li key={code} role="img" aria-label={countryName(code)}>
                {flag(code)}
              </li>
            ))}
          </ul>
        </>
      )}
      {compliments.length > 0 && (
        <>
          <h2>What they said about you</h2>
          <ul className={styles.compliments} aria-label="Compliments">
            {compliments.map((kind) => (
              <li key={kind}>{COMPLIMENTS.find((c) => c.key === kind)?.label}</li>
            ))}
          </ul>
        </>
      )}
      <Button onClick={() => navigate("/discover")}>Show someone else around</Button>
    </>
  );
}
