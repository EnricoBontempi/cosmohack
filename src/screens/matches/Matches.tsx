import { useQuery } from "convex/react";
import { Link, useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { missionByKey } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { useSession } from "../../lib/session";
import styles from "./Matches.module.css";

export function Matches() {
  const { token } = useSession();
  const navigate = useNavigate();
  const matches = useQuery(api.matches.list, token ? { token } : "skip");

  return (
    <>
      <TopBar title="Matches" />
      <main className="screen">
        {matches?.length === 0 && (
          <div className={styles.empty}>
            <p>No matches yet. Someone's out there, also not swiping.</p>
            <Button onClick={() => navigate("/discover")}>Discover</Button>
          </div>
        )}
        <ul className={styles.list}>
          {matches?.map((match) => (
            <li key={match.matchId}>
              <Link className={styles.row} to={`/matches/${match.matchId}${match.chatOpen ? "" : "/missions"}`}>
                <img className={styles.photo} src={match.other.photoUrl ?? undefined} alt="" />
                <span className={styles.text}>
                  <span className={styles.name}>{match.other.nickname}</span>
                  <span className={styles.line}>{match.missionKey ? missionByKey(match.missionKey)?.title : "Pick a mission"}</span>
                  {match.lastMessage && (
                    <span className={`${styles.line} muted`}>
                      {match.lastMessage.mine ? "You: " : ""}
                      {match.lastMessage.text}
                    </span>
                  )}
                  {match.expiresSoon && <span className={styles.expires}>Expires soon</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <TabBar />
    </>
  );
}
