import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { cityClock } from "../../../shared/meeting";
import { formatPrice } from "../../../shared/market/money";
import { shortDay } from "../../../shared/market/pickup";
import { CHAT_CLOSED, changeLine, GONE, SAFETY_ADVICE, SIMULATED_PERSON } from "../../../shared/market/texts";
import { Button } from "../../components/Button";
import { SafetyReminder } from "../../components/SafetyReminder";
import { SafetySheet } from "../../components/SafetySheet";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import { useNow } from "../../lib/useNow";
import { useVisibleHeight } from "../../lib/useVisibleHeight";
import chat from "../chat/Chat.module.css";
import styles from "./MarketChat.module.css";
import { MessageForm } from "./MessageForm";
import { statusLabel, statusNow } from "./status";
import { useSend } from "./useSend";

type Chat = NonNullable<FunctionReturnType<typeof api.marketChats.get>>;
type Entry = NonNullable<FunctionReturnType<typeof api.marketChats.messages>>[number];

export function MarketChat({ token }: { token: string }) {
  const chatId = useParams().chatId!;
  const found = useQuery(api.marketChats.get, { token, chatId });
  const entries = useQuery(api.marketChats.messages, { token, chatId });

  if (found && entries) return <Room token={token} found={found} entries={entries} />;
  return (
    <>
      <TopBar title="Chat" back="/market/chats" />
      <main className="screen" aria-busy={found === undefined}>
        {found === null && <h2>{GONE}</h2>}
      </main>
    </>
  );
}

function Room({ token, found, entries }: { token: string; found: Chat; entries: Entry[] }) {
  const navigate = useNavigate();
  const now = useNow(15_000);
  const send = useMutation(api.marketChats.send);
  const markRead = useMutation(api.marketChats.markRead);
  const [safety, setSafety] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const { chatId, listing, other } = found;
  const value = useSend((text, requestId) => send({ token, chatId, text, requestId }));
  const newest = entries.at(-1)?.id;
  const today = cityClock(now, cityById(listing.cityId)!.timeZone).day;
  const until = cityClock(found.writableUntil, cityById(listing.cityId)!.timeZone).day;
  const status = statusNow(listing.status, listing.expiresAt, now);
  const writable = now < found.writableUntil;
  const closing = status === "sold" || status === "expired" || status === "removed";
  useVisibleHeight();

  // What is on screen is read.
  useEffect(() => {
    void markRead({ token, chatId }).catch(() => undefined);
  }, [markRead, token, chatId, newest]);

  // The newest message stays in sight: when it arrives, and when the keyboard takes room.
  useEffect(() => {
    const box = log.current!;
    const toBottom = () => (box.scrollTop = box.scrollHeight);
    toBottom();
    const watcher = new ResizeObserver(toBottom);
    watcher.observe(box);
    return () => watcher.disconnect();
  }, [newest]);

  const summary = (
    <>
      {listing.photoUrl && <img src={listing.photoUrl} alt="" />}
      <span>
        <strong>{listing.title}</strong>
        <span className="small muted">{`${formatPrice(listing.price, listing.currency)} · ${statusLabel(status)}`}</span>
      </span>
    </>
  );

  const more = (
    <button type="button" className={chat.more} aria-label="More options" onClick={() => setSafety(true)}>
      <Ellipsis aria-hidden />
    </button>
  );

  return (
    <>
      <TopBar title={other.nickname} back="/market/chats" action={more} />
      <main className={chat.chat}>
        <header className={styles.header}>
          {listing.linkable ? (
            <Link to={`/market/${listing.listingId}`} state={{ back: `/market/chats/${chatId}` }} className={styles.listing}>
              {summary}
            </Link>
          ) : (
            <span className={styles.listing}>{summary}</span>
          )}
          {found.role === "selling" && !closing && <SellerTools token={token} listing={listing} />}
        </header>
        <div ref={log} className={chat.messages} role="log" aria-label="Messages">
          <span className={chat.air} />
          {other.simulated && <p className={styles.system}>{SIMULATED_PERSON}</p>}
          {entries.map((entry) => {
            if (entry.kind === "change") {
              return (
                <p key={entry.id} className={styles.system}>
                  {changeLine(entry.change, listing.currency, today)}
                </p>
              );
            }
            return (
              <p key={entry.id} className={entry.mine ? chat.mine : chat.theirs}>
                <span className="visuallyHidden">{entry.mine ? "You: " : `${other.nickname}: `}</span>
                {entry.text}
              </p>
            );
          })}
        </div>
        {writable && closing && <p className={styles.until}>{`You can still write until ${shortDay(until, today)}.`}</p>}
        {writable ? <MessageForm value={value} questions={found.questions} /> : <p className={styles.until}>{CHAT_CLOSED}</p>}
      </main>
      {safety && (
        <SafetySheet
          token={token}
          profileId={other.profileId}
          name={other.nickname}
          onDone={() => navigate("/market/chats")}
          onClose={() => setSafety(false)}
        />
      )}
      <SafetyReminder token={token} list="mylocal.marketSafety" advice={SAFETY_ADVICE} />
    </>
  );
}

/** Whoever sells can say where the listing stands without leaving the chat. */
function SellerTools({ token, listing }: { token: string; listing: Chat["listing"] }) {
  const setStatus = useMutation(api.market.setStatus);
  const [error, setError] = useState("");

  async function move(to: "available" | "reserved" | "sold") {
    setError("");
    try {
      await setStatus({ token, listingId: listing.listingId, status: to, version: listing.version });
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <>
      <div className={styles.tools}>
        {listing.status === "reserved" ? (
          <Button variant="light" onClick={() => move("available")}>
            Make available again
          </Button>
        ) : (
          <Button variant="light" onClick={() => move("reserved")}>
            Mark as reserved
          </Button>
        )}
        <Button variant="light" onClick={() => move("sold")}>
          Mark as sold
        </Button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
