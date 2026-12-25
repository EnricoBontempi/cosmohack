import { ArrowUpToLine, ImagePlus, Trash2 } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { PHOTOS_MAX } from "../../../shared/limits";
import { prepareImage, UNREADABLE } from "../../lib/image";
import { newPhoto, type PhotoItem } from "../../lib/upload";
import styles from "./StepPhotos.module.css";

export function StepPhotos({ value, onChange }: { value: PhotoItem[]; onChange: (value: PhotoItem[]) => void }) {
  const [error, setError] = useState("");

  async function add(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])].slice(0, PHOTOS_MAX - value.length);
    event.target.value = "";
    setError("");
    // One picture we can't read does not take the good ones away.
    const results = await Promise.allSettled(files.map(async (file) => newPhoto(await prepareImage(file))));
    const added = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
    if (added.length > 0) onChange([...value, ...added]);
    if (added.length < files.length) setError(UNREADABLE);
  }

  return (
    <>
      <h2>Your photos</h2>
      <p className="muted">The first one is your card. Show your face, not a landscape.</p>
      <ul className={styles.grid}>
        {value.map((photo, index) => (
          <li key={photo.url} className={styles.cell}>
            <img className={styles.photo} src={photo.url} alt={`Your photo ${index + 1}`} />
            <div className={styles.tools}>
              {index > 0 && (
                <button type="button" aria-label={`Make photo ${index + 1} first`} onClick={() => onChange([photo, ...value.filter((p) => p !== photo)])}>
                  <ArrowUpToLine size={20} aria-hidden />
                </button>
              )}
              <button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => onChange(value.filter((p) => p !== photo))}>
                <Trash2 size={20} aria-hidden />
              </button>
            </div>
          </li>
        ))}
        {value.length < PHOTOS_MAX && (
          <li className={styles.cell}>
            <label className={styles.add}>
              <ImagePlus aria-hidden />
              Add a photo
              <input className="visuallyHidden" type="file" accept="image/*" multiple onChange={add} />
            </label>
          </li>
        )}
      </ul>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
