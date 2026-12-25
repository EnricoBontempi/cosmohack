import { useConvex, useMutation } from "convex/react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { validatePrompts } from "../../../shared/validate";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import { useSession, type Me } from "../../lib/session";
import { savePhotos, type PhotoItem } from "../../lib/upload";
import { missingText, youError, type YouDraft } from "../join/draft";
import { StepPhotos } from "../join/StepPhotos";
import { StepPrompts, TopicPicker } from "../join/StepPrompts";
import { StepYou } from "../join/StepYou";
import styles from "./Profile.module.css";

const savedYou = (me: Me): YouDraft => ({
  nickname: me.nickname,
  adult: true,
  gender: me.gender,
  homeCountry: me.homeCountry,
  homeCity: me.homeCity,
  homeUniversity: me.homeUniversity ?? "",
  languages: me.languages,
});

const savedPhotos = (me: Me): PhotoItem[] =>
  me.photos.map(({ url, storageId, path }) => ({ url, storageId: storageId ?? undefined, path: path ?? undefined }));

export function EditProfile() {
  const { token, me } = useSession();
  return me ? <Editor token={token!} me={me} /> : null;
}

function Editor({ token, me }: { token: string; me: Me }) {
  const client = useConvex();
  const navigate = useNavigate();
  const update = useMutation(api.profiles.update);
  const setStay = useMutation(api.profiles.setStay);
  const [you, setYou] = useState(() => savedYou(me));
  const [photos, setPhotos] = useState(() => savedPhotos(me));
  const [prompts, setPrompts] = useState(me.prompts);
  const [topics, setTopics] = useState(me.stay.topics);
  const [error, setError] = useState("");

  const photosChanged = photos.map((p) => p.url).join() !== me.photos.map((p) => p.url).join();
  const missing =
    youError(you) ?? (photosChanged && photos.length === 0 ? "photos" : null) ?? validatePrompts(prompts) ?? (topics.length > 0 ? null : "topics");

  async function save() {
    setError("");
    const { adult: _, ...identity } = you;
    const { cityId, role, university, arriveMonth, leaveMonth } = me.stay;
    try {
      await update({ token, ...identity, prompts });
      await setStay({ token, cityId, role, university, arriveMonth: arriveMonth ?? undefined, leaveMonth: leaveMonth ?? undefined, topics });
      if (photosChanged) await savePhotos(client, token, photos);
      navigate("/profile");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <>
      <TopBar title="Edit profile" back="/profile" profile={false} />
      <main className="screen">
        <StepYou value={you} onChange={setYou} askAge={false} />
        <StepPhotos value={photos} onChange={setPhotos} />
        <StepPrompts value={prompts} onChange={setPrompts} />
        <TopicPicker role={me.stay.role} value={topics} onChange={setTopics} />
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      <footer className={styles.footer}>
        {missing && <p className={styles.missing} role="status">{missingText(missing)}</p>}
        <Button disabled={missing !== null} onClick={save}>
          Save
        </Button>
      </footer>
    </>
  );
}
