import { useEffect, useState } from "react";
import { cityById } from "../../shared/catalog";
import type { Me } from "../lib/session";
import { inviteLink, shareLink } from "../lib/share";
import { Button } from "./Button";
import styles from "./InviteQr.module.css";
import { Sheet } from "./Sheet";

const SIZE = 200;
const COLORS = { dark: "#1A1523", light: "#FFFFFF" };

/** What happens to whoever scans it: a QR alone does not say. */
function explain(me: Me): string {
  if (me.worldId) return `Scan this with another phone. It joins your demo as ${me.stay.role === "new" ? "a Local" : "New here"}, so the two of you can match for real.`;
  return `Ask a friend to scan this. It opens Meet Your Local on their phone, ready for ${cityById(me.stay.cityId)?.name}.`;
}

export function InviteQr({ me, onClose }: { me: Me; onClose: () => void }) {
  const url = inviteLink(me);
  const [image, setImage] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    // Loaded only when someone invites. Twice the shown size, so it stays sharp on a phone screen.
    void import("qrcode").then(({ toDataURL }) => toDataURL(url, { width: SIZE * 2, color: COLORS })).then(setImage);
  }, [url]);

  async function share() {
    try {
      if ((await shareLink(url)) === "copied") setNote("Link copied");
    } catch {
      setNote("That didn't work. Try again.");
    }
  }

  return (
    <Sheet title={me.worldId ? "Bring a second phone" : "Invite a friend"} onClose={onClose}>
      <p>{explain(me)}</p>
      <div className={styles.code}>{image && <img src={image} width={SIZE} height={SIZE} alt="QR code of the invitation" />}</div>
      <Button variant="light" onClick={share}>
        Share link
      </Button>
      {note && <p className={styles.note} role="status">{note}</p>}
    </Sheet>
  );
}
