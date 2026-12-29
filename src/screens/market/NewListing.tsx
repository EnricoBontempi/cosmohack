import { useMutation } from "convex/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { cityClock } from "../../../shared/meeting";
import { currencyOf } from "../../../shared/market/money";
import { publishNotice, RULES } from "../../../shared/market/texts";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Sheet";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import { newRequestId } from "../../lib/requestId";
import type { Me } from "../../lib/session";
import { useLeaveGuard } from "../../lib/useLeaveGuard";
import { useNow } from "../../lib/useNow";
import { emptyDraft, toData, wrongField, type Draft, type Wrong } from "./draft";
import { ListingBody } from "./ListingBody";
import { ListingCard } from "./ListingCard";
import { ListingFields } from "./ListingFields";
import styles from "./ListingForm.module.css";
import { PhotoFields } from "./PhotoFields";
import { usePhotos } from "./usePhotos";

export function NewListing({ token, me }: { token: string; me: Me }) {
  const create = useMutation(api.market.create);
  const navigate = useNavigate();
  const now = useNow(15_000);
  const city = cityById(me.stay.cityId)!;
  const cityId = city.key;
  const today = cityClock(now, city.timeZone).day;
  // One per form: publishing twice gives one listing.
  const [requestId] = useState(newRequestId);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(today));
  const [typed, setTyped] = useState(false);
  const [preview, setPreview] = useState(false);
  const [published, setPublished] = useState<string | null>(null);
  // A new object at every try, so the same mistake comes into sight again.
  const [problem, setProblem] = useState<{ field: Wrong } | null>(null);
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const photos = usePhotos(token, []);
  const guard = useLeaveGuard((typed || photos.touched) && !published);

  useEffect(() => {
    if (problem) form.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: "center" });
  }, [problem]);

  // Only once the guard is off, or it would ask about leaving.
  useEffect(() => {
    if (published) navigate(`/market/${published}`, { replace: true, state: { published: true } });
  }, [published, navigate]);

  function change(changes: Partial<Draft>) {
    setTyped(true);
    setProblem(null);
    setDraft((old) => ({ ...old, ...changes }));
  }

  function check(event: FormEvent) {
    event.preventDefault();
    const found = wrongField(draft, cityId, today, photos.photos.length);
    setProblem(found && { field: found });
    setError("");
    if (!found) setPreview(true);
  }

  async function publish() {
    setError("");
    try {
      setPublished(await create({ token, requestId, ...toData(draft, today), photos: photos.ids }));
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  const discard = guard.asking && (
    <Sheet title="Discard this listing?" onClose={guard.stay}>
      <Button variant="danger" onClick={guard.leave}>
        Discard
      </Button>
      <Button variant="light" onClick={guard.stay}>
        Keep editing
      </Button>
    </Sheet>
  );

  if (preview) {
    const data = toData(draft, today);
    const listing = {
      ...data,
      cityId,
      currency: currencyOf(cityId).code,
      pickupTo: data.pickupTo ?? null,
      photos: photos.photos.map((photo) => ({ photoId: photo.key, url: photo.url })),
    };
    const card = {
      ...listing,
      pieces: data.items.length,
      status: "available",
      photoUrl: photos.photos[0].url,
      seller: { nickname: me.nickname, photoUrl: me.photos[0]?.url ?? null },
      mine: false,
    };
    return (
      <>
        <TopBar title="Preview" />
        {/* Its own element, so it does not keep the scroll of the form. */}
        <main key="preview" className="screen">
          <div className={styles.preview}>
            <ListingCard listing={card} now={now} eager />
          </div>
          <div className={styles.page}>
            <ListingBody listing={listing} />
          </div>
          <h2>Who can see this</h2>
          <p>{publishNotice(city.name)}</p>
          {error && <p className="error" role="alert">{error}</p>}
          <Button onClick={publish}>Publish</Button>
          <Button variant="light" onClick={() => setPreview(false)}>
            Edit
          </Button>
        </main>
        {discard}
      </>
    );
  }

  return (
    <>
      <TopBar title="New listing" back="/market" />
      <main key="form" className="screen">
        <form ref={form} className={styles.form} onSubmit={check} noValidate>
          <PhotoFields value={photos} missing={problem?.field === "photos"} />
          <ListingFields cityId={cityId} today={today} value={draft} onChange={change} wrong={problem?.field ?? null} />
          <p className="small muted">{RULES}</p>
          <Button type="submit" disabled={!photos.ready}>
            Preview
          </Button>
        </form>
      </main>
      {discard}
    </>
  );
}
