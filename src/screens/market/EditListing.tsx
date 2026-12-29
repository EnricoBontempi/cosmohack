import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { cityClock } from "../../../shared/meeting";
import { formatPrice } from "../../../shared/market/money";
import { pickupLine } from "../../../shared/market/pickup";
import { GONE, HIDDEN_NOTE, RULES } from "../../../shared/market/texts";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Sheet";
import { TopBar } from "../../components/TopBar";
import { errorCode, errorText } from "../../lib/errors";
import { useLeaveGuard } from "../../lib/useLeaveGuard";
import { useNow } from "../../lib/useNow";
import { draftOf, toData, wrongField, type Draft, type Wrong } from "./draft";
import { ListingFields } from "./ListingFields";
import styles from "./ListingForm.module.css";
import { PhotoFields } from "./PhotoFields";
import { statusLabel } from "./status";
import { savedPhotos, usePhotos } from "./usePhotos";

type Listing = NonNullable<FunctionReturnType<typeof api.market.get>>;

export function EditListing({ token }: { token: string }) {
  const listingId = useParams().listingId!;
  const listing = useQuery(api.market.get, { token, listingId });

  if (!listing?.mine) {
    return (
      <>
        <TopBar title="Edit listing" back="/market/mine" />
        <main className="screen" aria-busy={listing === undefined}>
          {listing !== undefined && <h2>{GONE}</h2>}
        </main>
      </>
    );
  }
  return <Editor key={listing.listingId} token={token} listing={listing} />;
}

/** The same form, already full. City and currency stay as they are. */
function Editor({ token, listing }: { token: string; listing: Listing }) {
  const update = useMutation(api.market.update);
  const navigate = useNavigate();
  const now = useNow(15_000);
  const city = cityById(listing.cityId)!;
  const today = cityClock(now, city.timeZone).day;
  const [version, setVersion] = useState(listing.version);
  const [draft, setDraft] = useState<Draft>(() => draftOf(listing, today));
  const [typed, setTyped] = useState(false);
  const [problem, setProblem] = useState<{ field: Wrong } | null>(null);
  const [conflict, setConflict] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const photos = usePhotos(token, savedPhotos(listing.photos));
  const guard = useLeaveGuard((typed || photos.touched) && !saved);
  const page = `/market/${listing.listingId}`;

  useEffect(() => {
    if (problem) form.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: "center" });
  }, [problem]);

  useEffect(() => {
    if (saved) navigate(page, { replace: true });
  }, [saved, navigate, page]);

  function change(changes: Partial<Draft>) {
    setTyped(true);
    setProblem(null);
    setDraft((old) => ({ ...old, ...changes }));
  }

  async function save(from: number) {
    const found = wrongField(draft, city.key, today, photos.photos.length);
    setProblem(found && { field: found });
    setError("");
    if (found) return;
    try {
      await update({ token, listingId: listing.listingId, version: from, ...toData(draft, today), photos: photos.ids });
      setSaved(true);
    } catch (failure) {
      if (errorCode(failure) === "STALE") setConflict(true);
      else setError(errorText(failure));
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void save(version);
  }

  function useCurrent() {
    setDraft(draftOf(listing, today));
    photos.reset(savedPhotos(listing.photos));
    setVersion(listing.version);
    setTyped(false);
    setProblem(null);
    setConflict(false);
  }

  function keepMine() {
    setVersion(listing.version);
    setConflict(false);
    void save(listing.version);
  }

  return (
    <>
      <TopBar title="Edit listing" back={page} />
      <main className="screen">
        {listing.hidden && <p>{HIDDEN_NOTE}</p>}
        <form ref={form} className={styles.form} onSubmit={submit} noValidate>
          <PhotoFields value={photos} missing={problem?.field === "photos"} />
          <ListingFields cityId={city.key} today={today} value={draft} onChange={change} wrong={problem?.field ?? null} />
          <p className="small muted">{RULES}</p>
          {conflict && (
            <div className={styles.conflict} role="alert">
              <strong>Things moved. Take another look.</strong>
              <p>{`Now: ${listing.title} · ${formatPrice(listing.price, listing.currency)} · ${statusLabel(listing.status)}`}</p>
              <p>{`${listing.zone} · ${pickupLine({ from: listing.pickupFrom, to: listing.pickupTo ?? undefined }, today)}`}</p>
              <p>{listing.description}</p>
              <Button variant="light" onClick={useCurrent}>
                Use the current version
              </Button>
              <Button onClick={keepMine}>Keep mine and save</Button>
            </div>
          )}
          {error && <p className="error" role="alert">{error}</p>}
          {!conflict && (
            <Button type="submit" disabled={!photos.ready}>
              Save changes
            </Button>
          )}
        </form>
      </main>
      {guard.asking && (
        <Sheet title="Discard your changes?" onClose={guard.stay}>
          <Button variant="danger" onClick={guard.leave}>
            Discard
          </Button>
          <Button variant="light" onClick={guard.stay}>
            Keep editing
          </Button>
        </Sheet>
      )}
    </>
  );
}
