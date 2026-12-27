import { chargeText, hasOpenCosts, knownSubtotal, oneOffText } from "../../../shared/housing/costs";
import { euros } from "../../../shared/housing/labels";
import styles from "./Costs.module.css";
import type { OfferView } from "./types";

function Rows({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <>
      <h3>{title}</h3>
      <dl>
        {rows.map(([name, value]) => (
          <div key={name} data-missing={value === "Not provided" || undefined}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** What the source says it costs, and what it doesn't say. Only certain monthly amounts are added up. */
export function Costs({ offer }: { offer: OfferView }) {
  const { costs } = offer;
  const subtotal = knownSubtotal(offer.rentCents, costs);
  return (
    <section className={styles.costs} aria-label="Costs">
      <Rows
        title="Every month"
        rows={[
          ["Rent", euros(offer.rentCents)],
          ["Condo fees", chargeText(costs.condo)],
          ["Utilities", chargeText(costs.utilities)],
        ]}
      />
      {subtotal !== null && <p className={styles.subtotal}>{`Known monthly subtotal: ${euros(subtotal)}`}</p>}
      {hasOpenCosts(costs) && <p className="small muted">Other costs are unknown or may vary.</p>}
      <Rows
        title="Once"
        rows={[
          ["Deposit", oneOffText(costs.depositCents)],
          ["Agency or admin fee", oneOffText(costs.feeCents)],
        ]}
      />
    </section>
  );
}
