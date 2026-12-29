import { useMutation, useQuery } from "convex/react";
import { Navigate, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { formatPrice } from "../../../shared/market/money";
import { suggestedQuestions } from "../../../shared/market/script";
import { TopBar } from "../../components/TopBar";
import type { Me } from "../../lib/session";
import { useVisibleHeight } from "../../lib/useVisibleHeight";
import chat from "../chat/Chat.module.css";
import styles from "./MarketChat.module.css";
import { MessageForm } from "./MessageForm";
import { useSend } from "./useSend";

/** The first message. The chat is born when it is sent, not before: a seller never sees an empty one. */
export function Compose({ token, me }: { token: string; me: Me }) {
  const listingId = useParams().listingId!;
  const listing = useQuery(api.market.get, { token, listingId });
  const start = useMutation(api.marketChats.start);
  const navigate = useNavigate();
  const value = useSend(async (text, requestId) => {
    const chatId = await start({ token, listingId: listing!.listingId, text, requestId });
    navigate(`/market/chats/${chatId}`, { replace: true });
  });
  useVisibleHeight();
  const page = `/market/${listingId}`;

  if (listing === undefined) return <TopBar title="New message" back={page} />;
  // Already talking: that chat. While sending, the answer of the server decides where to go.
  if (listing?.myChatId && !value.sending) return <Navigate to={`/market/chats/${listing.myChatId}`} replace />;
  const open = listing && !listing.mine && ["available", "reserved"].includes(listing.status) && listing.cityId === me.stay.cityId;
  // Nothing to ask here: the page of the listing says why.
  if (!open && !value.sending) return <Navigate to={page} replace />;
  if (!listing) return null;

  return (
    <>
      <TopBar title="New message" back={page} />
      <main className={chat.chat}>
        <header className={styles.header}>
          <span className={styles.listing}>
            {listing.photoUrl && <img src={listing.photoUrl} alt="" />}
            <span>
              <strong>{listing.title}</strong>
              <span className="small muted">{`${formatPrice(listing.price, listing.currency)} · ${listing.seller.nickname}`}</span>
            </span>
          </span>
        </header>
        <div className={chat.messages}>
          <p className={chat.hint}>{`Ask ${listing.seller.nickname} about it.`}</p>
        </div>
        <MessageForm value={value} questions={suggestedQuestions(listing.pieces > 0, listing.special ?? undefined)} />
      </main>
    </>
  );
}
