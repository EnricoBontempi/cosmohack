import { useConvex, useMutation } from "convex/react";
import { Camera } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { errorText } from "../lib/errors";
import { prepareImage, UNREADABLE } from "../lib/image";
import { shareImage } from "../lib/share";
import { uploadFile } from "../lib/upload";
import { Button } from "./Button";
import styles from "./MissionPhoto.module.css";

type Photo = { url: string; mine: boolean; myOk: boolean; bothOk: boolean } | null;
type Props = { token: string; missionId: Id<"missions">; photo: Photo };

/** A memory only the two can see. It leaves the app only if both say so. */
export function MissionPhoto({ token, missionId, photo }: Props) {
  const client = useConvex();
  const setPhoto = useMutation(api.missions.setPhoto);
  const setShareOk = useMutation(api.missions.setShareOk);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function attempt(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
    } catch (failure) {
      setError((failure as Error).message === UNREADABLE ? UNREADABLE : errorText(failure));
    }
  }

  async function add(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    await attempt(async () => {
      const storageId = await uploadFile(client, token, await prepareImage(file));
      await setPhoto({ token, missionId, storageId });
    });
    setUploading(false);
  }

  const share = () => attempt(async () => shareImage(await (await fetch(photo!.url)).blob(), "mission.jpg"));

  return (
    <div className={styles.box}>
      {photo ? (
        <>
          <img className={styles.photo} src={photo.url} alt="Mission photo" />
          <label className={styles.check}>
            <input type="checkbox" checked={photo.myOk} onChange={(event) => attempt(() => setShareOk({ token, missionId, ok: event.target.checked }))} />
            OK to share
          </label>
          {photo.bothOk && (
            <Button variant="light" onClick={share}>
              Share photo
            </Button>
          )}
          {photo.mine && (
            <Button variant="link" className={styles.remove} onClick={() => attempt(() => setPhoto({ token, missionId, storageId: null }))}>
              Remove photo
            </Button>
          )}
        </>
      ) : (
        <label className={styles.add}>
          <Camera size={20} aria-hidden />
          Add a photo (optional)
          <input className="visuallyHidden" type="file" accept="image/*" disabled={uploading} onChange={add} />
        </label>
      )}
      <p className={`small ${styles.note}`}>Only you two can see it.</p>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
