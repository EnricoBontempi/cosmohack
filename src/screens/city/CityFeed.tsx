import { BadgeCheck, Map as MapIcon, MapPin } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { cityById, type CityId } from "../../../shared/catalog";
import { CHECKED_ON, placeByKey, postPhoto, POSTS, SPONSORED, SPONSORED_AFTER } from "../../../shared/feed";
import { POST_KINDS, type PostData } from "../../../shared/feed/types";
import { PHOTO_CREDITS, STOCK_PHOTOS } from "../../../shared/feed/credits";
import { missionByKey, missionPhoto } from "../../../shared/missions";
import { FindSomeone } from "../../components/FindSomeone";
import { SectionBar } from "../../components/SectionBar";
import { TabBar } from "../../components/TabBar";
import type { Me } from "../../lib/session";
import { useWish } from "../../lib/useWish";
import styles from "./CityFeed.module.css";

/** What people do in this city, one thing per screen. Every post ends in a mission. */
export function CityFeed({ token, me }: { token: string; me: Me }) {
  const { cityId } = me.stay;
  const posts = POSTS[cityId];
  const cameFrom = useLocation().hash.slice(1);
  const action = (mission: string) => <Mission token={token} mission={mission} cityId={cityId} saved={me.wishes.includes(mission)} />;

  // Back from the map: the same post again, not the first one.
  useEffect(() => {
    if (cameFrom) document.getElementById(cameFrom)?.scrollIntoView();
  }, [cameFrom]);

  return (
    <>
      <SectionBar />
      <div className={styles.city}>
        <main className={styles.feed} tabIndex={0} aria-label={`What people do in ${cityById(cityId)?.name}`}>
          {posts.slice(0, SPONSORED_AFTER).map((post) => <Post key={post.key} post={post} me={me} action={action(post.mission)} />)}
          <Advert action={action(SPONSORED.mission)} />
          {posts.slice(SPONSORED_AFTER).map((post) => <Post key={post.key} post={post} me={me} action={action(post.mission)} />)}
        </main>
        <header className={styles.top}>
          <h1>{`In ${cityById(cityId)?.name}`}</h1>
          <Link to="/map" state={{ back: "/city" }} className={styles.toMap}>
            <MapIcon size={18} aria-hidden />
            Map
          </Link>
        </header>
      </div>
      <TabBar />
    </>
  );
}

function Post({ post, me, action }: { post: PostData; me: Me; action: ReactNode }) {
  const place = placeByKey(me.stay.cityId, post.place);
  const stock = STOCK_PHOTOS[post.key];
  const credit = PHOTO_CREDITS[post.key] ?? stock;
  return (
    <article id={post.key} className={styles.post} aria-label={post.title}>
      <img src={postPhoto(post.key)} alt="" loading="lazy" />
      <div className={styles.text}>
        <p className={styles.kind}>{POST_KINDS[post.kind]}</p>
        <h2>{post.title}</h2>
        <p>{post.text}</p>
        {place && (
          <Link className={styles.place} to={`/map?place=${place.key}`} state={{ back: `/city#${post.key}` }}>
            <MapPin size={16} aria-hidden />
            {place.name}
          </Link>
        )}
        {action}
        <p className={styles.source}>
          <BadgeCheck size={14} aria-hidden />
          <span>
            {"Source: "}
            <a href={post.source.url} target="_blank" rel="noreferrer">{post.source.name}</a>
            {`, checked ${CHECKED_ON}. `}
            {credit ? (
              <>
                {"Photo: "}
                <a href={credit.url} target="_blank" rel="noreferrer">{`${credit.author}, ${credit.license}`}</a>
                {stock && !stock.here ? ", cropped. Not this place." : ", cropped."}
              </>
            ) : (
              "The picture is an illustration, not this place."
            )}
          </span>
        </p>
      </div>
    </article>
  );
}

function Advert({ action }: { action: ReactNode }) {
  return (
    <article className={styles.post} aria-label={SPONSORED.title}>
      <img src={missionPhoto(SPONSORED.mission)} alt="" loading="lazy" />
      <div className={styles.text}>
        <p className={`${styles.kind} ${styles.sponsored}`}>Sponsored · invented example</p>
        <h2>{SPONSORED.title}</h2>
        <p>{SPONSORED.text}</p>
        {action}
      </div>
    </article>
  );
}

function Mission({ token, mission, cityId, saved }: { token: string; mission: string; cityId: CityId; saved: boolean }) {
  const { forget } = useWish(token);
  return (
    <div className={styles.mission}>
      <p className={styles.title}>{`Mission: ${missionByKey(mission)?.title}`}</p>
      <FindSomeone token={token} mission={mission} cityId={cityId} />
      {saved && (
        <button type="button" className={styles.saved} onClick={() => forget(mission)}>
          Saved for your next deck. Remove
        </button>
      )}
    </div>
  );
}
