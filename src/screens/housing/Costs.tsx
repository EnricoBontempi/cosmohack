import { chargeText, dayText, hasOpenCosts, knownSubtotal, oneOffText } from "../../../shared/housing/costs";
import { euros } from "../../../shared/housing/labels";
import styles from "./Costs.module.css";
import type { OfferView } from "./types";

export function Costs({ offer }: { offer: OfferView }) {
  const { costs } = offer;
  const subtotal = knownSubtotal(offer.rentCents, costs);
  const rows = [
    ["Condo fees", chargeText(costs.condo)],
    ["Utilities", chargeText(costs.utilities)],
    ["Deposit", oneOffText(costs.depositCents)],
    ["Agency or admin fee", oneOffText(costs.feeCents)],
    ["Source updated", dayText(offer.sourceUpdatedAt)],
    ["Last checked", dayText(offer.checkedAt)],
  ];
  return (
    <>
      {subtotal !== null && (
        <p className={styles.subtotal}>
          {`Known monthly subtotal: ${euros(subtotal)}`}
          {hasOpenCosts(costs) && <span>Other costs are unknown or may vary.</span>}
        </p>
      )}
      <details className={styles.details}>
        <summary>Costs and details</summary>
        <dl>
          {rows.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </>
  );
}
