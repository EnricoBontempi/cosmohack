import { useMutation, useQuery } from "convex/react";
import { Check, SlidersHorizontal, Undo2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { topicLabel } from "../../../shared/catalog";
import { dayOf } from "../../../shared/rules";
import { Button } from "../../components/Button";
import { PersonCard, type Card } from "../../components/PersonCard";
import { SwipeStack, type SwipeHandle } from "../../components/SwipeStack";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { errorCode, errorText } from "../../lib/errors";
import { useSession } from "../../lib/session";
import { useDeck } from "../../lib/useDeck";
import { AddPhoto } from "./AddPhoto";
import styles from "./Discover.module.css";
import { Filters, hasFilters } from "./Filters";
import { NoMoreCards } from "./NoMoreCards";
import { PersonSheet } from "./PersonSheet";

export function Discover() {
  const { token, me } = useSession();
  const [params, setParams] = useSearchParams();
  const visit = useLocation().key;
  const boost = params.get("for") ?? undefined;
  const feed = useQuery(api.discover.feed, token ? { token, today: dayOf(Date.now()), boost } : "skip");
  const setPaused = useMutation(api.profiles.setPaused);
  const [filtering, setFiltering] = useState(false);
  const swipe = useMutation(api.discover.swipe);
  const undoNo = useMutation(api.discover.undoNo);
  const deck = useDeck<Card>(feed?.cards ?? [], (card) => card.profileId, `${visit}${boost}${JSON.stringify(me?.filters)}`);
  const stack = useRef<SwipeHandle>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [open, setOpen] = useState<Card | null>(null);
  const [error, setError] = useState("");

  // Preload the next two cards, so a swipe never shows an empty frame.
  const upcoming = deck.upcoming.flatMap((card) => card.photoUrls).join(" ");
  useEffect(() => {
    for (const url of upcoming.split(" ").filter(Boolean)) new Image().src = url;
  }, [upcoming]);

  async function decide(id: string, yes: boolean) {
    setError("");
    setCanUndo(!yes);
    deck.decide(id);
    try {
      await swipe({ token: token!, profileId: id as Id<"profiles">, yes });
    } catch (failure) {
      // Gone in the meantime: just move on.
      if (errorCode(failure) === "NOT_AVAILABLE") return;
      deck.putBack(id);
      setCanUndo(false);
      setError(errorText(failure));
    }
  }

  async function undo() {
    setCanUndo(false);
    try {
      const { profileId } = await undoNo({ token: token! });
      if (profileId) deck.putBack(profileId);
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  const { top, next } = deck;
  const item = (card: Card) => ({ id: card.profileId, node: <PersonCard card={card} onOpen={() => setOpen(card)} /> });

  return (
    <>
      <TopBar
        title="Discover"
        action={
          <button type="button" className={styles.filters} aria-label="Filters" onClick={() => setFiltering(true)}>
            <SlidersHorizontal aria-hidden />
            {me && hasFilters(me.filters) && <span className={styles.dot} role="img" aria-label="Filters are on" />}
          </button>
        }
      />
      <main className={`screen ${styles.discover}`}>
        {me && <AddPhoto token={token!} hasPhoto={me.photos.length > 0} />}
        {boost && (
          <button type="button" className={styles.boost} onClick={() => setParams({})}>
            {`Showing ${topicLabel(boost)} first`}
            <X size={16} aria-label="Stop" />
          </button>
        )}
        {me?.paused ? (
          <div className={styles.paused}>
            <p>You're on pause. Nobody sees you, and you don't see them.</p>
            <Button onClick={() => setPaused({ token: token!, paused: false })}>Resume</Button>
          </div>
        ) : top ? (
          <SwipeStack
            ref={stack}
            top={item(top)}
            next={next && item(next)}
            yesText="YES, YOU"
            noText="NOT TODAY"
            onDecide={decide}
            onDragChange={deck.setFrozen}
          />
        ) : (
          feed && me ? <NoMoreCards me={me} hidden={feed.hiddenByMyFilters} onFilters={() => setFiltering(true)} /> : <div className={styles.paused} />
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.undo} aria-label="Undo last no" disabled={!canUndo} onClick={undo}>
            <Undo2 size={20} aria-hidden />
          </button>
          <button type="button" className={styles.no} aria-label="Not today" disabled={!top} onClick={() => stack.current?.swipe("no")}>
            <X size={20} aria-hidden />
            Not today
          </button>
          <button type="button" className={styles.yes} aria-label="Yes, you" disabled={!top} onClick={() => stack.current?.swipe("yes")}>
            <Check size={20} aria-hidden />
            Yes, you
          </button>
        </div>
      </main>
      <TabBar />
      {filtering && me && <Filters token={token!} role={me.stay.role} value={me.filters} onClose={() => setFiltering(false)} />}
      {open && <PersonSheet token={token!} profileId={open.profileId} name={open.nickname} onClose={() => setOpen(null)} />}
    </>
  );
}
