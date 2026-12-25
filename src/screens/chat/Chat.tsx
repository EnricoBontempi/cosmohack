import { useMutation, useQuery } from "convex/react";
import { Ellipsis, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { QUICK_REPLIES } from "../../../shared/catalog";
import { MESSAGE_MAX } from "../../../shared/limits";
import { Button } from "../../components/Button";
import { MissionPhoto } from "../../components/MissionPhoto";
import { SafetySheet } from "../../components/SafetySheet";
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
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [menu, setMenu] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const open = Boolean(match);
  // Not how many there are: the server only sends the last hundred.
  const newest = messages?.at(-1)?.id;
  useVisibleHeight();

  // The newest message stays in sight: when it arrives, and when the keyboard or the plan above takes room.
  useEffect(() => {
    const box = log.current;
    if (!box) return;
    const toBottom = () => (box.scrollTop = box.scrollHeight);
    toBottom();
    const watcher = new ResizeObserver(toBottom);
    watcher.observe(box);
    return () => watcher.disconnect();
  }, [open, newest, match?.lastDone?.photo?.url]);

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
  const { mission, lastDone } = match;
  const memory = lastDone?.photo ? lastDone : null;
  const more = (
    <button type="button" className={styles.more} aria-label="More options" onClick={() => setMenu(true)}>
      <Ellipsis aria-hidden />
    </button>
  );

  return (
    <>
      <TopBar title={name} back="/matches" profile={false} action={more} />
      <main className={styles.chat}>
        <MissionHeader token={token!} match={match} />
        <div ref={log} className={styles.messages} role="log" aria-label="Messages">
          {match.chatOpen && messages?.length === 0 && <p className={styles.hint}>{`Say hi to ${name} and set a time up there.`}</p>}
          {/* Few messages sit next to the field, where the next one is written. */}
          <span className={styles.air} />
          {messages?.map((message, index) => (
            <p
              key={message.id}
              className={`${message.mine ? styles.mine : styles.theirs} ${messages[index - 1]?.mine === message.mine ? styles.same : ""}`}
            >
              <span className="visuallyHidden">{message.mine ? "You: " : `${name}: `}</span>
              {message.text}
            </p>
          ))}
          {memory && <MissionPhoto token={token!} missionId={memory.missionId} photo={memory.photo} />}
        </div>
        {match.chatOpen && mission && !mission.meeting?.accepted && (
          <div className={styles.quick}>
            {QUICK_REPLIES.map((reply) => (
              <Button key={reply.key} variant="light" onClick={() => post(reply.text)}>
                {reply.text}
              </Button>
            ))}
          </div>
        )}
        {error && <p className={`error ${styles.error}`} role="alert">{error}</p>}
        {match.chatOpen && (
          <form className={styles.form} onSubmit={submit}>
            <input
              className={styles.input}
              aria-label="Message"
              value={text}
              maxLength={MESSAGE_MAX}
              enterKeyHint="send"
              placeholder={`Message ${name}`}
              onChange={(event) => setText(event.target.value)}
            />
            <button type="submit" className={styles.send} aria-label="Send" disabled={!text.trim()}>
              <SendHorizontal size={21} aria-hidden />
            </button>
          </form>
        )}
      </main>
      {menu && (
        <SafetySheet
          token={token!}
          profileId={match.other.profileId}
          name={name}
          matchId={matchId}
          onDone={() => navigate("/matches")}
          onClose={() => setMenu(false)}
        />
      )}
    </>
  );
}
