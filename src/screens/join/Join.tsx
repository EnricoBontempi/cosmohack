import { useConvex, useMutation } from "convex/react";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { validatePrompts } from "../../../shared/validate";
import { Button } from "../../components/Button";
import { errorText } from "../../lib/errors";
import { lastSection, SECTION_HOME } from "../../lib/section";
import { ensureRealToken } from "../../lib/session";
import { cityTheme } from "../../lib/theme";
import { uploadInBackground, type PhotoItem } from "../../lib/upload";
import { cityError, emptyDraft, missingText, stayData, youError, type Draft } from "./draft";
import styles from "./Join.module.css";
import { StepCity } from "./StepCity";
import { StepPhotos } from "./StepPhotos";
import { StepPrompts, TopicPicker } from "./StepPrompts";
import { StepYou } from "./StepYou";

const STORE = "mylocal.join";

export function Join() {
  const client = useConvex();
  const create = useMutation(api.profiles.create);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = sessionStorage.getItem(STORE);
    return saved ? (JSON.parse(saved) as Draft) : emptyDraft(cityById(params.get("city") ?? "")?.key ?? "");
  });
  // Photos are too big to keep across a reload.
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    sessionStorage.setItem(STORE, JSON.stringify(draft));
  }, [draft]);

  // After a reload the photos are gone, so go back to them.
  const step = draft.step > 2 && photos.length === 0 ? 2 : draft.step;
  const set = (changes: Partial<Draft>) => setDraft((old) => ({ ...old, ...changes }));
  const missing = [
    cityError(draft.city),
    youError(draft.you),
    photos.length > 0 ? null : "photos",
    validatePrompts(draft.prompts) ?? (draft.topics.length > 0 ? null : "topics"),
  ][step];
  const ready = missing === null;

  // Back to where the sign-up was asked: Plans and UniMarket are asked at the door of UniLife.
  const back = () => (lastSection() === "plans" || lastSection() === "market" ? navigate("/", { state: { door: true } }) : navigate("/meet"));

  async function finish() {
    setError("");
    const token = ensureRealToken();
    try {
      await create({ token, ...draft.you, prompts: draft.prompts, ...stayData(draft.city, draft.topics) });
    } catch (failure) {
      setError(errorText(failure));
      return;
    }
    sessionStorage.removeItem(STORE);
    void uploadInBackground(client, token, photos);
    navigate(SECTION_HOME[lastSection()], { replace: true });
  }

  return (
    <div className={styles.join} style={cityTheme(draft.city.cityId)}>
      <header className={styles.header}>
        <button type="button" className={styles.back} aria-label="Back" onClick={() => (step === 0 ? back() : set({ step: step - 1 }))}>
          <ArrowLeft aria-hidden />
        </button>
        <div className={styles.progress} role="progressbar" aria-label="Your profile" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step + 1}>
          {[0, 1, 2, 3].map((segment) => (
            <span key={segment} className={segment <= step ? styles.done : styles.todo} />
          ))}
        </div>
      </header>
      <main className="screen" key={step}>
        <h1 className="visuallyHidden">{`Step ${step + 1} of 4`}</h1>
        {step === 0 && <StepCity value={draft.city} onChange={(city) => set({ city })} />}
        {step === 1 && <StepYou value={draft.you} onChange={(you) => set({ you })} />}
        {step === 2 && <StepPhotos value={photos} onChange={setPhotos} />}
        {step === 3 && (
          <>
            <StepPrompts value={draft.prompts} onChange={(prompts) => set({ prompts })} />
            <TopicPicker role={draft.city.role} value={draft.topics} onChange={(topics) => set({ topics })} />
            <p className="small muted">People in your city will see this profile. You can delete everything any time.</p>
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      <footer className={styles.footer}>
        {!ready && <p className={styles.missing} role="status">{missingText(missing)}</p>}
        {step < 3 ? (
          <Button disabled={!ready} onClick={() => set({ step: step + 1 })}>
            Continue
          </Button>
        ) : (
          <Button disabled={!ready} onClick={finish}>
            Show me people
          </Button>
        )}
      </footer>
    </div>
  );
}
