import { Heart } from "lucide-react";
import { useState } from "react";
import styles from "./HousingCard.module.css";

/** A round heart over the picture. It says "Saved" only once the server does. */
export function SaveButton({ saved, onSave }: { saved: boolean; onSave: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    await onSave();
    setBusy(false);
  }

  return (
    <button type="button" className={styles.heart} aria-label={saved ? "Saved" : "Save"} aria-pressed={saved} disabled={busy} onClick={save}>
      <Heart size={22} aria-hidden fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
