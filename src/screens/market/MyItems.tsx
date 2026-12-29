import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { formatPrice } from "../../../shared/market/money";
import { Button } from "../../components/Button";
import { SectionBar } from "../../components/SectionBar";
import { useNow } from "../../lib/useNow";
import { CATEGORY_ICONS } from "./categoryIcons";
import { MarketTabs } from "./MarketTabs";
import styles from "./MyItems.module.css";
import { OwnerActions } from "./OwnerActions";
import { RemoveSheet } from "./RemoveSheet";
import { statusLabel, statusNow } from "./status";

type Item = NonNullable<FunctionReturnType<typeof api.market.mine>>[number];

export function MyItems({ token }: { token: string }) {
  const items = useQuery(api.market.mine, { token });
  const navigate = useNavigate();
  const now = useNow(15_000);
  const [removing, setRemoving] = useState<Id<"listings"> | null>(null);
  const isOn = (item: Item) => ["available", "reserved"].includes(statusNow(item.status, item.expiresAt, now));

  const group = (title: string, list: Item[]) =>
    list.length > 0 && (
      <section aria-label={title} className={styles.group}>
        <h2>{title}</h2>
        <ul>
          {list.map((item) => {
            const Icon = CATEGORY_ICONS[item.category];
            return (
              <li key={item.listingId} className={styles.item} aria-label={item.title}>
                <Link to={`/market/${item.listingId}`} state={{ back: "/market/mine" }} className={styles.row}>
                  {item.photoUrl ? <img src={item.photoUrl} alt="" loading="lazy" /> : <Icon aria-hidden />}
                  <span className={styles.text}>
                    <strong>{item.title}</strong>
                    <span>{formatPrice(item.price, item.currency)}</span>
                    <span className="small muted">{`${statusLabel(statusNow(item.status, item.expiresAt, now))} · ${item.chats} ${item.chats === 1 ? "chat" : "chats"}`}</span>
                  </span>
                </Link>
                <OwnerActions token={token} listing={item} onRemove={() => setRemoving(item.listingId)} />
                {!item.hidden && (
                  <Button variant="link" onClick={() => setRemoving(item.listingId)}>
                    Remove
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );

  return (
    <>
      <SectionBar />
      <main className="screen" aria-busy={items === undefined}>
        <h1>My items</h1>
        {items?.length === 0 && (
          <div className={styles.empty}>
            <p>Got something someone else could use?</p>
            <Button onClick={() => navigate("/market/new")}>Sell or give something</Button>
          </div>
        )}
        {items && group("On UniMarket", items.filter(isOn))}
        {items && group("Past", items.filter((item) => !isOn(item)))}
      </main>
      <MarketTabs token={token} />
      {removing && <RemoveSheet token={token} listingId={removing} onClose={() => setRemoving(null)} />}
    </>
  );
}
