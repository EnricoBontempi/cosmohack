import { useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { CODE_TTL_MS } from "../../../shared/limits";
import { stampLink } from "../../../shared/stampCode";
import { errorText } from "../../lib/errors";
import styles from "./Meet.module.css";

const SIZE = 220;
const COLORS = { dark: "#1A1523", light: "#FFFFFF" };
// Changed a little early, so nobody scans a code that is about to die.
const RENEW_MS = CODE_TTL_MS - 5000;

type Props = { token: string; missionId: Id<"missions">; name: string; simulated: boolean };

export function MyCode({ token, missionId, name, simulated }: Props) {
  const showCode = useMutation(api.missions.showCode);
  const [shown, setShown] = useState<{ code: string; image: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let open = true;
    async function renew() {
      try {
        const { code } = await showCode({ token, missionId });
        const { toDataURL } = await import("qrcode");
        const image = await toDataURL(stampLink(window.location.origin, missionId, code), { width: SIZE * 2, color: COLORS });
        if (!open) return;
        setShown({ code, image });
        setError("");
      } catch (failure) {
        if (!open) return;
        // The old code is about to stop working: better none than one that fails.
        setShown(null);
        setError(errorText(failure));
      }
    }
    void renew();
    const timer = setInterval(renew, RENEW_MS);
    return () => {
      open = false;
      clearInterval(timer);
    };
  }, [showCode, token, missionId]);

  return (
    <>
      <p>{`${name} scans this from the same screen on their phone, or with the camera app. The stamp lands on both.`}</p>
      <div className={styles.code} aria-busy={!shown}>
        {shown && <img src={shown.image} width={SIZE} height={SIZE} alt="QR code of your stamp" />}
      </div>
      {shown && (
        <p className={styles.letters}>
          <span className="small muted">No camera? Read it out:</span>
          <strong>{shown.code}</strong>
        </p>
      )}
      <p className="small muted">It changes every minute and works once.</p>
      {simulated && <p className={styles.simulated}>{`Simulated: ${name} is a demo character, so the scan happens by itself in a few seconds.`}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
