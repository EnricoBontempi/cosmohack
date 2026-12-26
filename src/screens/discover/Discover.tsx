import { useMutation, useQuery } from "convex/react";
import { Hand, SlidersHorizontal, Undo2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { cityById, SHOW_OPTIONS, topicLabel } from "../../../shared/catalog";
import { missionByKey } from "../../../shared/missions";
import { dayOf } from "../../../shared/rules";
import { Button } from "../../components/Button";
import { PersonCard, type Card } from "../../components/PersonCard";
import { SwipeStack, type SwipeHandle } from "../../components/SwipeStack";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { UniLifeSwitch } from "../../components/UniLifeSwitch";
import { errorCode, errorText } from "../../lib/errors";
import { useSession, type Me } from "../../lib/session";
import { useDeck } from "../../lib/useDeck";
import { AddPhoto } from "./AddPhoto";
import styles from "./Discover.module.css";
import { Filters, hasMoreFilters } from "./Filters";
import { NoMoreCards } from "./NoMoreCards";
import { PersonSheet } from "./PersonSheet";
import { useShowMe } from "./useShowMe";

export function Discover() {
  const { token, me } = useSession();
  return me ? <Deck token={token!} me={me} /> : null;
}

function Deck({ token, me }: { token: string; me: Me }) {
  const [params, setParams] = useSearchParams();
  const visit = useLocation().key;
  const boost = params.get("for") ?? undefined;
  const wish = missionByKey(params.get("wish") ?? "");
  const feed = useQuery(api.discover.feed, { token, today: dayOf(Date.now()), boost });
  const setPaused = useMutation(api.profiles.setPaused);
  const swipe = useMutation(api.discover.swipe);
  const undoNo = useMutation(api.discover.undoNo);
  const { showOnly, showEveryone } = useShowMe(token, me);
  const [looks, setLooks] = useState(0);
  const deck = useDeck<Card>(feed?.cards ?? [], (card) => card.profileId, `${visit}${looks}${boost}${JSON.stringify(me.filters)}`);
  const stack = useRef<SwipeHandle>(null);
  const [filtering, setFiltering] = useState(false);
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
      await swipe({ token, profileId: id as Id<"profiles">, yes });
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
      const { profileId } = await undoNo({ token });
      if (profileId) deck.putBack(profileId);
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  const { top, next } = deck;
  const item = (card: Card) => ({ id: card.profileId, node: <PersonCard card={card} onOpen={() => setOpen(card)} /> });
  const city = cityById(me.stay.cityId)!.name;

  function content() {
    if (me.paused) {
      return (
        <div className={styles.paused}>
          <p>You're on pause. Nobody sees you, and you don't see them.</p>
          <Button onClick={() => setPaused({ token, paused: false })}>Resume</Button>
        </div>
      );
    }
    if (top) {
      return (
        <SwipeStack
          ref={stack}
          top={item(top)}
          next={next && item(next)}
          yesText="YES, YOU"
          noText="NOT TODAY"
          onDecide={decide}
          onDragChange={deck.setFrozen}
        />
      );
    }
    if (!feed) return <div className={`skeleton ${styles.loading}`} aria-busy="true" />;
    return (
      <NoMoreCards
        token={token}
        me={me}
        hidden={feed.hiddenByMyFilters}
        skipped={feed.skipped}
        onShowEveryone={showEveryone}
        onFilters={() => setFiltering(true)}
        onLookAgain={() => setLooks(looks + 1)}
      />
    );
  }

  return (
    <>
      <TopBar
        title={me.stay.role === "new" ? `Locals in ${city}` : `New in ${city}`}
        action={
          <button type="button" className={styles.filters} aria-label="Filters" onClick={() => setFiltering(true)}>
            <SlidersHorizontal size={21} aria-hidden />
            {hasMoreFilters(me.filters) && <span className={styles.dot} role="img" aria-label="More filters are on" />}
          </button>
        }
      />
      <UniLifeSwitch />
      <main className={`screen ${styles.discover}`}>
        {!me.paused && (
          <div className={styles.show} role="group" aria-label="Who you see">
            {SHOW_OPTIONS.map(({ key, label }) => (
              <button key={key} type="button" className={styles.option} aria-pressed={me.filters.showMe === key} onClick={() => void showOnly(key)}>
                {label}
              </button>
            ))}
          </div>
        )}
        <AddPhoto token={token} hasPhoto={me.photos.length > 0} />
        {boost && (
          <button type="button" className={styles.boost} onClick={() => setParams({})}>
            {wish ? `Saved: ${wish.title}. Who with?` : `Showing ${topicLabel(boost)} first`}
            <X size={16} aria-label="Stop" />
          </button>
        )}
        {content()}
        {error && <p className="error" role="alert">{error}</p>}
        {!top && canUndo && (
          <Button variant="light" onClick={undo}>
            <Undo2 size={20} aria-hidden />
            Undo last no
          </Button>
        )}
        {top && !me.paused && (
          <div className={styles.actions}>
            <button type="button" aria-label="Undo last no" disabled={!canUndo} onClick={undo}>
              <Undo2 size={20} aria-hidden />
            </button>
            <button type="button" onClick={() => stack.current?.swipe("no")}>
              <X size={20} aria-hidden />
              Not today
            </button>
            <button type="button" className={styles.yes} onClick={() => stack.current?.swipe("yes")}>
              <Hand size={20} aria-hidden />
              Yes, you
            </button>
          </div>
        )}
      </main>
      <TabBar />
      {filtering && <Filters token={token} role={me.stay.role} value={me.filters} onClose={() => setFiltering(false)} />}
      {open && <PersonSheet token={token} profileId={open.profileId} name={open.nickname} onClose={() => setOpen(null)} />}
    </>
  );
}
