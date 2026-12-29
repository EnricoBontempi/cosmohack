import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from "lucide-react";
import type { ChangeEvent } from "react";
import { LISTING_PHOTOS_MAX } from "../../../shared/limits";
import { PHOTO_HINT } from "../../../shared/market/texts";
import { Button } from "../../components/Button";
import styles from "./ListingForm.module.css";
import type { usePhotos } from "./usePhotos";

export function PhotoFields({ value, missing }: { value: ReturnType<typeof usePhotos>; missing: boolean }) {
  const { photos } = value;

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    void value.add(files);
  }

  return (
    <div role="group" aria-label="Photos" className={styles.group}>
      <span className={styles.legend}>Photos</span>
      <ul className={styles.photos}>
        {photos.map((photo, index) => (
          <li key={photo.key}>
            <img src={photo.url} alt={`Listing photo ${index + 1}`} data-state={photo.state} />
            {photo.state === "sending" && <p role="status">Sending…</p>}
            {photo.state === "failed" && (
              <Button variant="link" onClick={() => value.retry(photo)}>
                Try again
              </Button>
            )}
            {index === 0 && <p className="small muted">Cover</p>}
            <div className={styles.tools}>
              <button type="button" aria-label="Move left" disabled={index === 0} onClick={() => value.move(index, -1)}>
                <ArrowLeft size={18} aria-hidden />
              </button>
              <button type="button" aria-label="Remove" onClick={() => value.remove(photo)}>
                <Trash2 size={18} aria-hidden />
              </button>
              <button type="button" aria-label="Move right" disabled={index === photos.length - 1} onClick={() => value.move(index, 1)}>
                <ArrowRight size={18} aria-hidden />
              </button>
            </div>
          </li>
        ))}
        {photos.length < LISTING_PHOTOS_MAX && (
          <li>
            <label className={styles.add}>
              <ImagePlus aria-hidden />
              Add photos
              <input className="visuallyHidden" type="file" accept="image/*" multiple onChange={choose} />
            </label>
          </li>
        )}
      </ul>
      <p className="small muted">{PHOTO_HINT}</p>
      {value.error && <p className="error" role="alert">{value.error}</p>}
      {missing && <p className="error" role="alert">Add at least one photo.</p>}
    </div>
  );
}
