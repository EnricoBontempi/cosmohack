import { useQuery } from "convex/react";
import { ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { meetingTime } from "../../../shared/meeting";
import { missionByKey } from "../../../shared/missions";
import { Button } from "../../components/Button";
import { SectionBar } from "../../components/SectionBar";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { MissionIcon } from "../../components/TopicIcon";
import { useSession } from "../../lib/session";
import styles from "./Matches.module.css";

export function Matches() {
  const { token, me } = useSession();
  const navigate = useNavigate();
  const matches = useQuery(api.matches.list, token ? { token } : "skip");

  return (
    <>
      <SectionBar />
      <TopBar title="Matches" />
      <main className="screen">
        {matches === undefined && <div className={`skeleton ${styles.loading}`} aria-busy="true" />}
        {matches?.length === 0 && (
          <div className={styles.empty}>
            <img src={`/cities/${me?.stay.cityId}.webp`} alt="" />
            <h2>No matches yet.</h2>
            <p>When you and someone else both say yes, they show up here and you pick a mission together.</p>
            <Button onClick={() => navigate("/discover")}>Meet people</Button>
          </div>
        )}
        <ul className={styles.list}>
          {matches?.map((match) => (
            <li key={match.matchId}>
              <Link className={styles.row} to={`/matches/${match.matchId}${match.chatOpen ? "" : "/missions"}`}>
                <img className={styles.photo} src={match.other.photoUrl ?? undefined} alt="" />
                <span className={styles.text}>
                  <span className={styles.name}>{match.other.nickname}</span>
                  {match.missionKey ? (
                    <span className={styles.plan}>
                      <MissionIcon mission={match.missionKey} />
                      <span>{missionByKey(match.missionKey)?.title}</span>
                    </span>
                  ) : (
                    <span className={styles.todo}>Pick a mission</span>
                  )}
                  {match.meeting && (
                    <span className={styles.line}>
                      {match.meeting.accepted ? "" : match.meeting.mine ? "Suggested: " : "New plan: "}
                      {`${meetingTime(match.meeting.at, Date.now(), cityById(match.cityId)!.timeZone)}, ${match.meeting.place.name}`}
                    </span>
                  )}
                  {match.lastMessage && (
                    <span className={styles.line}>
                      {match.lastMessage.mine ? "You: " : ""}
                      {match.lastMessage.text}
                    </span>
                  )}
                  {match.expiresSoon && <span className={styles.expires}>Expires soon</span>}
                </span>
                <ChevronRight size={20} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <TabBar />
    </>
  );
}
