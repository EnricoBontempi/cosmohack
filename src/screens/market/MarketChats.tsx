import { useQuery } from "convex/react";
import { MessageCircle } from "lucide-react";
import { Link } from "react-router";
import { api } from "../../../convex/_generated/api";
import { SectionBar } from "../../components/SectionBar";
import { useNow } from "../../lib/useNow";
import styles from "./MarketChats.module.css";
import { MarketTabs } from "./MarketTabs";

/** The time today, the day before that. */
function lastSeen(at: number, now: number) {
  const date = new Date(at);
  return date.toDateString() === new Date(now).toDateString()
    ? date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function MarketChats({ token }: { token: string }) {
  const chats = useQuery(api.marketChats.list, { token });
  const now = useNow(60_000);
  return (
    <>
      <SectionBar />
      <main className="screen" aria-busy={chats === undefined}>
        <h1>Chats</h1>
        {chats?.length === 0 && <p className={styles.empty}>No chats yet. Ask about something you like.</p>}
        <ul className={styles.list} aria-label="Chats">
          {chats?.map((chat) => (
            <li key={chat.chatId}>
              <Link to={`/market/chats/${chat.chatId}`} className={styles.row}>
                {chat.photoUrl ? <img src={chat.photoUrl} alt="" loading="lazy" /> : <MessageCircle aria-hidden />}
                <span className={styles.text}>
                  <strong>{chat.title}</strong>
                  <span>{chat.other.nickname}</span>
                  <span className="small muted">{`${chat.role === "selling" ? "Selling" : "Buying"} · ${lastSeen(chat.lastMessageAt, now)}`}</span>
                </span>
                {chat.unread && <span className={styles.dot} role="img" aria-label="New messages" />}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <MarketTabs token={token} />
    </>
  );
}
