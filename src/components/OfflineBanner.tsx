import { useConvexConnectionState } from "convex/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import styles from "./OfflineBanner.module.css";

// Short drops are normal on a phone: only say something after this long.
const PATIENCE_MS = 3000;

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

export function OfflineBanner() {
  const { isWebSocketConnected } = useConvexConnectionState();
  // The socket can take a long while to notice that the phone lost the network.
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
  const connected = online && isWebSocketConnected;
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (connected) return;
    const timer = setTimeout(() => setLate(true), PATIENCE_MS);
    return () => {
      clearTimeout(timer);
      setLate(false);
    };
  }, [connected]);

  return (
    <p className={styles.banner} role="status" hidden={!late}>
      {late && "You're offline. We'll catch up when you're back."}
    </p>
  );
}
