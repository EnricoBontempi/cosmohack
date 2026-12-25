import { useConvex } from "convex/react";
import { useState } from "react";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Sheet";
import { errorText } from "../../lib/errors";
import { savePhotos, useUpload, type PhotoItem } from "../../lib/upload";
import { StepPhotos } from "../join/StepPhotos";
import styles from "./AddPhoto.module.css";

/** A profile without a photo can look around, but nobody sees it yet. */
export function AddPhoto({ token, hasPhoto }: { token: string; hasPhoto: boolean }) {
  const client = useConvex();
  const upload = useUpload();
  const [open, setOpen] = useState(false);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [error, setError] = useState("");

  async function save() {
    try {
      await savePhotos(client, token, photos);
      setOpen(false);
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  if (hasPhoto || upload.uploading) return null;
  return (
    <div className={styles.banner}>
      <p role="status">{upload.retry ? "Your photo didn't upload." : "Add a photo to start swiping."}</p>
      {upload.retry ? (
        <Button onClick={upload.retry}>Try again</Button>
      ) : (
        <Button onClick={() => setOpen(true)}>Add a photo</Button>
      )}
      {open && (
        <Sheet title="Add a photo" onClose={() => setOpen(false)}>
          <StepPhotos value={photos} onChange={setPhotos} />
          <Button disabled={photos.length === 0} onClick={save}>
            Save
          </Button>
          {error && <p className="error" role="alert">{error}</p>}
        </Sheet>
      )}
    </div>
  );
}
