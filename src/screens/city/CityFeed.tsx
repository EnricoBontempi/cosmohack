import { BadgeCheck, Map as MapIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { cityById, type Role } from "../../../shared/catalog";
import { CHECKED_ON, placeByKey, postPhoto, POSTS, SPONSORED, SPONSORED_AFTER } from "../../../shared/feed";
import { POST_KINDS, type PostData } from "../../../shared/feed/types";
import { missionByKey } from "../../../shared/missions";
import { Button } from "../../components/Button";
import { TabBar } from "../../components/TabBar";
import type { Me } from "../../lib/session";
import { useWish } from "../../lib/useWish";
import styles from "./CityFeed.module.css";

const DO_IT: Record<Role, string> = { new: "Do this with a Local", local: "Show this to someone new" };

/** What people do in this city, one thing per screen. Every post ends in a mission. */
export function CityFeed({ token, me }: { token: string; me: Me }) {
  const { cityId, role } = me.stay;
  const posts = POSTS[cityId];
  const action = (mission: string) => <Mission token={token} mission={mission} role={role} saved={me.wishes.includes(mission)} />;

  return (
    <>
      <main className={styles.feed} tabIndex={0} aria-label={`What people do in ${cityById(cityId)?.name}`}>
        <h1 className="visuallyHidden">{cityById(cityId)?.name}</h1>
        {posts.slice(0, SPONSORED_AFTER).map((post) => <Post key={post.key} post={post} me={me} action={action(post.mission)} />)}
        <Advert action={action(SPONSORED.mission)} />
        {posts.slice(SPONSORED_AFTER).map((post) => <Post key={post.key} post={post} me={me} action={action(post.mission)} />)}
      </main>
      <Link to="/map" className={styles.toMap}>
        <MapIcon size={18} aria-hidden />
        Map
      </Link>
      <TabBar />
    </>
  );
}

function Post({ post, me, action }: { post: PostData; me: Me; action: ReactNode }) {
  const place = placeByKey(me.stay.cityId, post.place);
  return (
    <article className={styles.post} aria-label={post.title}>
      <img src={postPhoto(post.image)} alt="" loading="lazy" />
      <div className={styles.text}>
        <p className={styles.kind}>{POST_KINDS[post.kind]}</p>
        <h2>{post.title}</h2>
        <p>{post.text}</p>
        {place && (
          <Link className={styles.place} to={`/map?place=${place.key}`}>
            <MapIcon size={16} aria-hidden />
            {place.name}
          </Link>
        )}
        {action}
        <p className={styles.source}>
          <BadgeCheck size={14} aria-hidden />
          <span>
            {"Source: "}
            <a href={post.source.url} target="_blank" rel="noreferrer">{post.source.name}</a>
            {`, checked ${CHECKED_ON}. The picture is an illustration, not this place.`}
          </span>
        </p>
      </div>
    </article>
  );
}

function Advert({ action }: { action: ReactNode }) {
  return (
    <article className={styles.post} aria-label={SPONSORED.title}>
      <img src={postPhoto(SPONSORED.image)} alt="" loading="lazy" />
      <div className={styles.text}>
        <p className={`${styles.kind} ${styles.sponsored}`}>Sponsored · invented example</p>
        <h2>{SPONSORED.title}</h2>
        <p>{SPONSORED.text}</p>
        {action}
      </div>
    </article>
  );
}

function Mission({ token, mission, role, saved }: { token: string; mission: string; role: Role; saved: boolean }) {
  const { find, forget } = useWish(token);
  return (
    <div className={styles.mission}>
      <p className={styles.title}>{`Mission: ${missionByKey(mission)?.title}`}</p>
      <Button onClick={() => find(mission)}>{DO_IT[role]}</Button>
      {saved && (
        <button type="button" className={styles.saved} onClick={() => forget(mission)}>
          Saved for your next deck. Remove
        </button>
      )}
    </div>
  );
}
