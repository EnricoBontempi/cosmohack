import { UserRound } from "lucide-react";
import styles from "./Avatar.module.css";

export function Avatar({ url, size }: { url: string | null; size: number }) {
  return (
    <span className={styles.avatar} style={{ width: size, height: size }}>
      {url ? <img src={url} alt="" /> : <UserRound size={size * 0.55} aria-hidden />}
    </span>
  );
}
