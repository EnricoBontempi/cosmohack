import { useConvex, useMutation } from "convex/react";
import { ImagePlus, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { cityById } from "../../../shared/catalog";
import { PLACES, placeByKey } from "../../../shared/feed";
import { PLACE_NAME_MAX, PLAN_COST_MAX, PLAN_DEFAULT_PEOPLE, PLAN_MAX_PEOPLE, PLAN_MIN_PEOPLE, PLAN_TEXT_MAX, PLAN_TITLE_MAX } from "../../../shared/limits";
import { cityClock, cityTime } from "../../../shared/meeting";
import { publishNotice } from "../../../shared/plans/texts";
import { isPlanTime, validatePlan } from "../../../shared/validate";
import { Button } from "../../components/Button";
import { Field } from "../../components/Field";
import { SectionBar } from "../../components/SectionBar";
import { errorText } from "../../lib/errors";
import { prepareImage, UNREADABLE } from "../../lib/image";
import type { Me } from "../../lib/session";
import { uploadFile } from "../../lib/upload";
import { useNow } from "../../lib/useNow";
import { AddPhotoSheet } from "./AddPhotoSheet";
import styles from "./NewPlan.module.css";
import { PlanCard } from "./PlanCard";
import { PlansTabs } from "./PlansTabs";

const DAY = 24 * 60 * 60 * 1000;
const ELSEWHERE = "elsewhere";

type Picture = { blob: Blob; url: string };
type Wrong = "title" | "description" | "place" | "capacity" | "costNote" | "time";

export function NewPlan({ token, me }: { token: string; me: Me }) {
  const client = useConvex();
  const create = useMutation(api.plans.create);
  const navigate = useNavigate();
  const now = useNow(15_000);
  const cityId = me.stay.cityId;
  const { key: city, name: cityName, timeZone } = cityById(cityId)!;
  const places = PLACES[city];

  const [opened] = useState(() => Date.now());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [picture, setPicture] = useState<Picture | null>(null);
  const [placeKey, setPlaceKey] = useState(places[0]?.key ?? ELSEWHERE);
  const [elsewhere, setElsewhere] = useState("");
  const [day, setDay] = useState(() => cityClock(opened + DAY, timeZone).day);
  const [time, setTime] = useState("18:00");
  const [capacity, setCapacity] = useState(PLAN_DEFAULT_PEOPLE);
  const [costNote, setCostNote] = useState("");
  const [preview, setPreview] = useState(false);
  // A new object at every try, so the same mistake is shown again.
  const [problem, setProblem] = useState<{ field: Wrong } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [addingPhoto, setAddingPhoto] = useState(false);
  // A second try after a failed publish does not send the same picture again.
  const uploaded = useRef<{ blob: Blob; storageId: Id<"_storage"> } | null>(null);

  const place = placeByKey(city, placeKey);
  const startsAt = cityTime(day, time, timeZone);
  const where = place ? { placeKey } : { placeName: elsewhere };
  const data = { title, description, capacity, costNote: costNote || undefined, ...where };

  // The button is at the bottom of a long screen: what is wrong has to come into sight.
  useEffect(() => {
    if (problem) form.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: "center" });
  }, [problem]);

  const wrong = problem?.field;

  function check(event: FormEvent) {
    event.preventDefault();
    const found = (validatePlan(data) as Wrong | null) ?? (isPlanTime(startsAt, Date.now()) ? null : "time");
    setProblem(found && { field: found });
    setError("");
    if (found) return;
    if (me.photos.length === 0) return setAddingPhoto(true);
    setPreview(true);
  }

  async function choosePicture(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    try {
      const blob = await prepareImage(file);
      setPicture({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setError(UNREADABLE);
    }
  }

  async function publish() {
    setError("");
    try {
      if (picture && uploaded.current?.blob !== picture.blob) {
        uploaded.current = { blob: picture.blob, storageId: await uploadFile(client, token, picture.blob) };
      }
      const photo = picture ? uploaded.current!.storageId : undefined;
      const planId = await create({ token, ...data, startsAt, photo });
      navigate(`/plans/${planId}/chat`, { replace: true, state: { live: true } });
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  if (preview) {
    const card = { title: title.trim(), photoUrl: picture?.url ?? `/cities/${city}.webp`, cityId: city, placeName: place?.name ?? elsewhere.trim(), startsAt, capacity, memberCount: 1, joined: false };
    return (
      <>
        <SectionBar />
        {/* Its own element, so it does not keep the scroll of the form. */}
        <main key="preview" className="screen">
          <h1>Preview</h1>
          <div className={styles.preview}>
            <PlanCard plan={card} now={now} first />
          </div>
          <p>{description.trim()}</p>
          {costNote.trim() && <p className="small muted">{`Cost: ${costNote.trim()}`}</p>}
          <p className="small muted">{publishNotice(cityName)}</p>
          {error && <p className="error" role="alert">{error}</p>}
          <Button onClick={publish}>Publish</Button>
          <Button
            variant="light"
            onClick={() => setPreview(false)}
          >
            Edit
          </Button>
        </main>
        <PlansTabs />
      </>
    );
  }

  return (
    <>
      <SectionBar />
      <main key="form" className="screen">
        <h1>New plan</h1>
        <form ref={form} className={styles.form} onSubmit={check} onChange={() => setProblem(null)} noValidate>
          <Field label="Title" error={wrong === "title"}>
            <input value={title} maxLength={PLAN_TITLE_MAX} placeholder="Sunday picnic" onChange={(event) => setTitle(event.target.value)} />
          </Field>
          <Field label="Description" error={wrong === "description"}>
            <textarea value={description} maxLength={PLAN_TEXT_MAX} placeholder="What you'll do, and what to bring." onChange={(event) => setDescription(event.target.value)} />
          </Field>
          <div>
            <label className={styles.photo}>
              {picture ? (
                <img src={picture.url} alt="Your plan photo" />
              ) : (
                <span>
                  <ImagePlus aria-hidden />
                  Add a photo (optional)
                </span>
              )}
              <input className="visuallyHidden" type="file" accept="image/*" aria-label="Plan photo" onChange={choosePicture} />
            </label>
            {picture && (
              <Button type="button" variant="link" onClick={() => setPicture(null)}>
                Remove photo
              </Button>
            )}
          </div>
          <Field label="Place" error={wrong === "place"}>
            <select value={placeKey} onChange={(event) => setPlaceKey(event.target.value)}>
              {places.map(({ key, name }) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
              <option value={ELSEWHERE}>Somewhere else</option>
            </select>
          </Field>
          {!place && (
            <Field label="Where, in a few words" error={wrong === "place"}>
              <input value={elsewhere} maxLength={PLACE_NAME_MAX} placeholder="Main gate of the campus" onChange={(event) => setElsewhere(event.target.value)} />
            </Field>
          )}
          <div className={styles.when}>
            <Field label="Day">
              <input type="date" value={day} min={cityClock(opened, timeZone).day} onChange={(event) => setDay(event.target.value)} />
            </Field>
            <Field label="Time">
              <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
            </Field>
          </div>
          <p className={wrong === "time" ? "error" : "small muted"} role={wrong === "time" ? "alert" : undefined}>
            {wrong === "time" ? "Pick a time between 30 minutes and 30 days from now." : `${cityName} time.`}
          </p>
          <div className={styles.people} role="group" aria-label="People in total">
            <span>People in total</span>
            <button type="button" aria-label="Fewer people" disabled={capacity <= PLAN_MIN_PEOPLE} onClick={() => setCapacity(capacity - 1)}>
              <Minus aria-hidden />
            </button>
            <output>{capacity}</output>
            <button type="button" aria-label="More people" disabled={capacity >= PLAN_MAX_PEOPLE} onClick={() => setCapacity(capacity + 1)}>
              <Plus aria-hidden />
            </button>
          </div>
          <p className="small muted">{`Including you: ${capacity - 1} spots for others`}</p>
          <Field label="Cost (optional)" error={wrong === "costNote"}>
            <input value={costNote} maxLength={PLAN_COST_MAX} placeholder="About $10 each" onChange={(event) => setCostNote(event.target.value)} />
          </Field>
          {error && <p className="error" role="alert">{error}</p>}
          <Button type="submit">Preview</Button>
        </form>
      </main>
      <PlansTabs />
      {addingPhoto && <AddPhotoSheet token={token} onClose={() => setAddingPhoto(false)} />}
    </>
  );
}
