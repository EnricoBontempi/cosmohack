import { X } from "lucide-react";
import { Link } from "react-router";
import { COMPARE_MIN, compareColumns, compareRows, isChoiceOf } from "../../../shared/housing/compare";
import { SectionBar } from "../../components/SectionBar";
import styles from "./Compare.module.css";
import { homePath, placeName } from "./facts";
import shared from "./Housing.module.css";
import { HousingTabs } from "./HousingTabs";
import { Photo } from "./Photo";
import { SourceLink } from "./SourceLink";
import type { OfferView } from "./types";
import type { Homes } from "./useHomes";

const keyOf = (offer: OfferView) => `${offer.source}:${offer.externalId}`;

export function Compare({ homes }: { homes: Homes }) {
  const { saves: { saved }, store: [state, update] } = homes;
  const items = saved?.items ?? [];
  const { columns, lost } = compareColumns(state.choices, items);
  const rows = compareRows(columns.map((column) => column.offer), state.destinations);

  const rents = columns.map(({ offer }) => offer.rentCents);
  const isLowest = (row: string, index: number) => row === "Rent per month" && rents[index] === Math.min(...rents) && new Set(rents).size > 1;

  function leaveOut(offer: OfferView) {
    const item = items.find(({ offers }) => offers.includes(offer));
    update({ choices: state.choices.filter((choice) => !item || !isChoiceOf(choice, item)) });
  }

  function content() {
    if (!saved) return <div className={`skeleton ${shared.loading}`} aria-busy="true" />;
    return (
      <>
        {lost > 0 && (
          <p className={shared.notice} role="status">
            {`${lost === 1 ? "One home is" : `${lost} homes are`} no longer available and left out.`}
          </p>
        )}
        {columns.length < COMPARE_MIN ? (
          <div className={shared.empty}>
            <h2>Nothing to compare yet</h2>
            <p>Choose two or three saved homes to compare.</p>
            <Link to="/housing/saved" className={shared.compare}>
              Go to saved homes
            </Link>
          </div>
        ) : (
          <div className={styles.scroll} role="region" aria-label="Comparison" tabIndex={0}>
            <table className={styles.table} data-columns={columns.length}>
              <thead>
                <tr>
                  <td />
                  {columns.map(({ offer, replaces }) => (
                    <th key={keyOf(offer)} scope="col">
                      <div className={styles.picture}>
                        {offer.photos[0] && <Photo photo={offer.photos[0]} eager />}
                        <button type="button" aria-label={`Leave out the home in ${placeName(offer)}`} onClick={() => leaveOut(offer)}>
                          <X size={17} aria-hidden />
                        </button>
                      </div>
                      <Link to={homePath(offer)} state={{ back: "/housing/compare" }}>
                        {placeName(offer)}
                      </Link>
                      <span>{offer.sourceName}</span>
                      {replaces && <span className={styles.changed}>Another source now stands for this home.</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ name, cells }) => (
                  // What is the same everywhere steps back, so the differences stand out.
                  <tr key={name} data-same={cells.every((cell) => cell === cells[0]) || undefined}>
                    <th scope="row">{name}</th>
                    {cells.map((cell, index) => (
                      <td key={index}>
                        {cell}
                        {isLowest(name, index) && <span className={styles.lowest}>Lowest</span>}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Source</th>
                  {columns.map(({ offer }) => (
                    <td key={keyOf(offer)}>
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
      <SectionBar />
      <main className={`screen ${styles.compare}`}>
        <h1>Compare</h1>
        {content()}
      </main>
      <HousingTabs homes={homes} />
    </>
  );
}
