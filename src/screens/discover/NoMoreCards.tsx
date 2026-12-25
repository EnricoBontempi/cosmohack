import { useState } from "react";
import { Button } from "../../components/Button";
import { DemoChoice } from "../../components/DemoChoice";
import styles from "./NoMoreCards.module.css";

type Props = { hidden: number; demo: boolean; onFilters: () => void };

export function NoMoreCards({ hidden, demo, onFilters }: Props) {
  const [choosing, setChoosing] = useState(false);
  return (
    <div className={styles.box}>
      <h2>That's everyone for today</h2>
      {hidden > 0 && (
        <>
          <p>{`${hidden} more if you widen your filters.`}</p>
          <Button onClick={onFilters}>Open filters</Button>
        </>
      )}
      {!demo && (
        <Button variant="light" onClick={() => setChoosing(true)}>
          Try the demo
        </Button>
      )}
      {choosing && <DemoChoice onClose={() => setChoosing(false)} />}
    </div>
  );
}
