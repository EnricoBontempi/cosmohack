import { useState } from "react";
import { Button } from "../../components/Button";
import { DemoChoice } from "../../components/DemoChoice";
import { LocalSuggestion } from "../../components/LocalSuggestion";
import { CityQr } from "../../components/CityQr";
import { Sheet } from "../../components/Sheet";
import type { Me } from "../../lib/session";
import styles from "./NoMoreCards.module.css";

type Props = { me: Me; hidden: number; onFilters: () => void };

export function NoMoreCards({ me, hidden, onFilters }: Props) {
  const [choosing, setChoosing] = useState(false);
  const [sharing, setSharing] = useState(false);
  return (
    <div className={styles.box}>
      <h2>That's everyone for today</h2>
      {hidden > 0 && (
        <>
          <p>{`${hidden} more if you widen your filters.`}</p>
          <Button onClick={onFilters}>Open filters</Button>
        </>
      )}
      {me.suggestLocalCity && <LocalSuggestion cityId={me.suggestLocalCity} />}
      <Button variant="light" onClick={() => setSharing(true)}>
        Share the city QR
      </Button>
      {!me.demo && (
        <Button variant="light" onClick={() => setChoosing(true)}>
          Try the demo
        </Button>
      )}
      {choosing && <DemoChoice onClose={() => setChoosing(false)} />}
      {sharing && (
        <Sheet title="Share the city QR" onClose={() => setSharing(false)}>
          <CityQr me={me} />
        </Sheet>
      )}
    </div>
  );
}
