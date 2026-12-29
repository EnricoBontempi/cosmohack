import { useConvex } from "convex/react";
import { useState } from "react";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Sheet";
import { errorText } from "../../lib/errors";
import { savePhotos, type PhotoItem } from "../../lib/upload";
import { StepPhotos } from "../join/StepPhotos";

/** In a group people have to recognise each other: joining and creating need a photo. */
export function AddPhotoSheet({ token, onClose }: { token: string; onClose: () => void }) {
  const client = useConvex();
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [error, setError] = useState("");

  async function save() {
    try {
      await savePhotos(client, token, photos);
      onClose();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title="Add a photo" onClose={onClose}>
      <StepPhotos value={photos} onChange={setPhotos} />
      <Button disabled={photos.length === 0} onClick={save}>
        Save
      </Button>
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}
