import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "../../components/Button";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { useSession } from "../../lib/session";
import styles from "./Blocked.module.css";

export function Blocked() {
  const { token } = useSession();
  const people = useQuery(api.safety.blocked, token ? { token } : "skip");
  const unblock = useMutation(api.safety.unblock);

  return (
    <>
      <TopBar title="Blocked people" back="/profile" profile={false} />
      <main className="screen">
        {people?.length === 0 && <p className="muted">You haven't blocked anyone.</p>}
        <ul className={styles.list}>
          {people?.map((person) => (
            <li key={person.profileId} className={styles.row}>
              <span className={styles.name}>{person.nickname}</span>
              <Button variant="light" aria-label={`Unblock ${person.nickname}`} onClick={() => unblock({ token: token!, profileId: person.profileId })}>
                Unblock
              </Button>
            </li>
          ))}
        </ul>
      </main>
      <TabBar />
    </>
  );
}
