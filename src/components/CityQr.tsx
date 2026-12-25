import { toDataURL } from "qrcode";
import { useEffect, useState } from "react";
import { cityLink, shareLink } from "../lib/share";
import type { Me } from "../lib/session";
import { Button } from "./Button";
import styles from "./CityQr.module.css";

const SIZE = 240;

const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function CityQr({ me }: { me: Me }) {
  const url = cityLink(me);
  const [image, setImage] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    // Twice the shown size, so it stays sharp on a phone screen.
    void toDataURL(url, { width: SIZE * 2, color: { dark: color("--ink"), light: color("--sheet") } }).then(setImage);
  }, [url]);

  async function share() {
    try {
      if ((await shareLink(url)) === "copied") setNote("Link copied");
    } catch {
      setNote("That didn't work. Try again.");
    }
  }

  return (
    <div className={styles.box}>
      {image && <img src={image} width={SIZE} height={SIZE} alt="QR code of the city link" />}
      <Button variant="light" onClick={share}>
        Share link
      </Button>
      {note && <p className="small" role="status">{note}</p>}
    </div>
  );
}
