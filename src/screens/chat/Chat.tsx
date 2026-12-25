import { useMutation, useQuery } from "convex/react";
import { Ellipsis, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { QUICK_REPLIES } from "../../../shared/catalog";
import { MESSAGE_MAX } from "../../../shared/limits";
import { Button } from "../../components/Button";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { Sheet } from "../../components/Sheet";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import { useSession } from "../../lib/session";
import { useVisibleHeight } from "../../lib/useVisibleHeight";
import styles from "./Chat.module.css";
import { MissionHeader } from "./MissionHeader";

export function Chat() {
  const { token } = useSession();
  const navigate = useNavigate();
  const matchId = useParams().matchId as Id<"matches">;
  const match = useQuery(api.matches.get, token ? { token, matchId } : "skip");
  const messages = useQuery(api.messages.list, token ? { token, matchId } : "skip");
  const send = useMutation(api.messages.send);
  const unmatch = useMutation(api.matches.unmatch);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [menu, setMenu] = useState<"closed" | "open" | "unmatch">("closed");
  const bottom = useRef<HTMLDivElement>(null);
  useVisibleHeight();

  // Braces matter: newer browsers return a promise here, and React would take it for a cleanup.
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages?.length]);

  if (match === undefined) return <TopBar title="Chat" back="/matches" profile={false} />;
  if (match === null) {
    return (
      <>
        <TopBar title="Chat" back="/matches" profile={false} />
        <main className={`screen ${styles.closed}`}>
          <h2>This chat is closed.</h2>
          <Button onClick={() => navigate("/matches")}>Back to Matches</Button>
        </main>
      </>
    );
  }

  async function post(message: string) {
    setError("");
    try {
      await send({ token: token!, matchId, text: message });
      return true;
    } catch (failure) {
      setError(errorText(failure));
      return false;
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message) return;
    setText("");
    if (!(await post(message))) setText(message);
  }

  const name = match.other.nickname;
  const more = (
    <button type="button" className={styles.more} aria-label="More options" onClick={() => setMenu("open")}>
      <Ellipsis aria-hidden />
    </button>
  );

  return (
    <>
      <TopBar title={name} back="/matches" profile={false} action={more} />
      <main className={styles.chat}>
        <MissionHeader token={token!} match={match} />
        {match.chatOpen && (
          <div className={styles.quick}>
            {QUICK_REPLIES.map((reply) => (
              <Button key={reply.key} variant="light" onClick={() => post(reply.text)}>
                {reply.text}
              </Button>
            ))}
          </div>
        )}
        <div className={styles.messages} role="log" aria-label="Messages">
          {match.chatOpen && messages?.length === 0 && <p className="muted">Mission accepted. Now pick a time.</p>}
          {messages?.map((message) => (
            <p key={message.id} className={message.mine ? styles.mine : styles.theirs}>
              <span className="visuallyHidden">{message.mine ? "You: " : `${name}: `}</span>
              {message.text}
            </p>
          ))}
          <div ref={bottom} />
        </div>
        {error && <p className={`error ${styles.error}`} role="alert">{error}</p>}
        {match.chatOpen && (
          <form className={styles.form} onSubmit={submit}>
            <input
              className={styles.input}
              aria-label="Message"
              value={text}
              maxLength={MESSAGE_MAX}
              enterKeyHint="send"
              onChange={(event) => setText(event.target.value)}
            />
            <button type="submit" className={styles.send} aria-label="Send" disabled={!text.trim()}>
              <SendHorizontal aria-hidden />
            </button>
          </form>
        )}
      </main>
      {menu === "open" && (
        <Sheet title={name} onClose={() => setMenu("closed")}>
          <Button variant="danger" onClick={() => setMenu("unmatch")}>
            Unmatch
          </Button>
        </Sheet>
      )}
      {menu === "unmatch" && (
        <ConfirmSheet
          title={`Unmatch ${name}?`}
          body="The chat closes for both of you."
          confirm="Unmatch"
          keep="Stay"
          onConfirm={async () => {
            await unmatch({ token: token!, matchId });
            navigate("/matches");
          }}
          onClose={() => setMenu("closed")}
        />
      )}
    </>
  );
}
