import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { ChevronRight, Ellipsis } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { GONE, SAMPLE_LISTING } from "../../../shared/market/texts";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { SafetySheet } from "../../components/SafetySheet";
import { Sheet } from "../../components/Sheet";
import { StudentBadge } from "../../components/StudentBadge";
import { TopBar } from "../../components/TopBar";
import type { Me } from "../../lib/session";
import { useNow } from "../../lib/useNow";
import { ListingBody } from "./ListingBody";
import styles from "./ListingDetail.module.css";
import { OwnerActions } from "./OwnerActions";
import { RemoveSheet } from "./RemoveSheet";
import { ReportListing } from "./ReportListing";
import { statusLabel, statusNow } from "./status";
import { Thumbs } from "./Thumbs";

type Listing = NonNullable<FunctionReturnType<typeof api.market.get>>;

export function ListingDetail({ token, me }: { token: string; me: Me }) {
  const listingId = useParams().listingId!;
  const listing = useQuery(api.market.get, { token, listingId });

  if (!listing) {
    return (
      <>
        <TopBar title="Listing" back="/market" />
        <main className="screen" aria-busy={listing === undefined}>
          {listing === null ? <h2>{GONE}</h2> : <div className={`skeleton ${styles.loading}`} />}
        </main>
      </>
    );
  }
  return <Page token={token} me={me} listing={listing} />;
}

function Page({ token, me, listing }: { token: string; me: Me; listing: Listing }) {
  const navigate = useNavigate();
  const now = useNow(15_000);
  const { state } = useLocation() as { state: { back?: string; published?: boolean } | null };
  const [menu, setMenu] = useState<"menu" | "report" | "safety" | "remove" | null>(null);
  const city = cityById(listing.cityId)!.name;
  const { seller } = listing;
  const status = statusNow(listing.status, listing.expiresAt, now);

  const more = (
    <button type="button" className={styles.more} aria-label="More options" onClick={() => setMenu("menu")}>
      <Ellipsis aria-hidden />
    </button>
  );

  return (
    <>
      <TopBar title="Listing" back={state?.back ?? `/market#${listing.listingId}`} action={more} />
      <main className={styles.page}>
        {state?.published && <p className={styles.published} role="status">It's up.</p>}
        <ListingBody listing={listing} status={statusLabel(status)}>
          {listing.sample && <p className="small muted">{SAMPLE_LISTING}</p>}
          <Link to={`/market/seller/${seller.profileId}`} state={{ back: `/market/${listing.listingId}` }} className={styles.seller}>
            <Avatar url={seller.photoUrl} size={48} />
            <span className={styles.who}>
              <strong>{listing.mine ? "You" : seller.nickname}</strong>
              <span className="small muted">{listing.sellerRole === "local" ? "Local" : `New in ${city}`}</span>
              {listing.sellerBadge && <StudentBadge />}
            </span>
            <ChevronRight size={18} aria-hidden />
          </Link>
          {listing.more.length > 0 && (
            <>
              <h2>{`More from ${listing.mine ? "you" : seller.nickname}`}</h2>
              <Thumbs listings={listing.more} label={`More from ${listing.mine ? "you" : seller.nickname}`} />
            </>
          )}
        </ListingBody>
      </main>
      <footer className={styles.footer}>
        {listing.mine ? (
          <OwnerActions token={token} listing={listing} onRemove={() => setMenu("remove")} />
        ) : (
          <BuyerAction me={me} listing={listing} status={status} />
        )}
      </footer>
      {menu === "menu" && (
        <Sheet title="This listing" onClose={() => setMenu(null)}>
          {listing.mine ? (
            <Button variant="danger" onClick={() => setMenu("remove")}>
              Remove
            </Button>
          ) : (
            <>
              <Button variant="light" onClick={() => setMenu("report")}>
                Report this listing
              </Button>
              <Button variant="light" onClick={() => setMenu("safety")}>{`Block or report ${seller.nickname}`}</Button>
            </>
          )}
        </Sheet>
      )}
      {menu === "report" && (
        <ReportListing token={token} listingId={listing.listingId} onDone={() => navigate("/market")} onClose={() => setMenu(null)} />
      )}
      {menu === "safety" && (
        <SafetySheet
          key="safety"
          token={token}
          profileId={seller.profileId}
          name={seller.nickname}
          onDone={() => navigate("/market")}
          onClose={() => setMenu(null)}
        />
      )}
      {menu === "remove" && <RemoveSheet token={token} listingId={listing.listingId} onClose={() => setMenu(null)} />}
    </>
  );
}

/** The one button at the bottom for somebody else's listing. */
function BuyerAction({ me, listing, status }: { me: Me; listing: Listing; status: string }) {
  const navigate = useNavigate();
  const note = (text: string) => <p className={styles.note}>{text}</p>;

  if (listing.myChatId) return <Button onClick={() => navigate(`/market/chats/${listing.myChatId}`)}>Open chat</Button>;
  if (status !== "available" && status !== "reserved") return note("This one is gone.");
  if (listing.cityId !== me.stay.cityId) {
    const change = () => navigate(`/profile/city?to=${listing.cityId}`, { state: { back: `/market/${listing.listingId}` } });
    return <Button onClick={change}>{`Switch to ${cityById(listing.cityId)!.name} to write`}</Button>;
  }
  return (
    <>
      {status === "reserved" && note("Reserved. You can still ask.")}
      <Button onClick={() => navigate(`/market/${listing.listingId}/message`)}>Message seller</Button>
    </>
  );
}
