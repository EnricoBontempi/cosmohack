import { Link } from "react-router";
import { COMPARE_MIN, compareColumns, compareRows } from "../../../shared/housing/compare";
import { TopBar } from "../../components/TopBar";
import styles from "./Compare.module.css";
import shared from "./Housing.module.css";
import { placeName, SourceLink } from "./HousingCard";
import type { HousingStore } from "./store";
import { useSaves } from "./useSaves";

export function Compare({ token, store: [state] }: { token: string; store: HousingStore }) {
  const { saved } = useSaves(token);
  const { columns, lost } = compareColumns(state.choices, saved?.items ?? []);
  const rows = compareRows(columns.map((column) => column.offer), state.destinations);

  function content() {
    if (!saved) return <div className={`skeleton ${shared.loading}`} aria-busy="true" />;
    return (
      <>
        {lost > 0 && (
          <p className={styles.note} role="status">
            {`${lost === 1 ? "One home is" : `${lost} homes are`} no longer available and left out.`}
          </p>
        )}
        {columns.length < COMPARE_MIN ? (
          <div className={shared.empty}>
            <p>Choose two or three saved homes to compare.</p>
            <Link to="/housing/saved" className={shared.headerLink}>
              Back to saved homes
            </Link>
          </div>
        ) : (
          <div className={styles.scroll} role="region" aria-label="Comparison" tabIndex={0}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <td />
                  {columns.map(({ offer, replaces }) => (
                    <th key={`${offer.source}:${offer.externalId}`} scope="col">
                      {placeName(offer)}
                      <span>{offer.sourceName}</span>
                      {replaces && <span className={styles.changed}>Another source now stands for this home.</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ name, cells }) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    {cells.map((cell, index) => (
                      <td key={index}>{cell}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Source</th>
                  {columns.map(({ offer }) => (
                    <td key={`${offer.source}:${offer.externalId}`}>
                      <SourceLink offer={offer} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <TopBar title="Compare" back="/housing/saved" />
      <main className={`screen ${styles.compare}`}>{content()}</main>
    </>
  );
}
