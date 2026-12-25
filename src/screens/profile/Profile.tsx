import { useMutation, useQuery } from "convex/react";
import { Ban, ChevronRight, GraduationCap, MapPin, Pause, Pencil, Play, SlidersHorizontal, Trash2, UserPlus, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { InviteQr } from "../../components/InviteQr";
import { LocalSuggestion } from "../../components/LocalSuggestion";
import { PersonCard, type Card } from "../../components/PersonCard";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import { useSession, type Me } from "../../lib/session";
import { Filters } from "../discover/Filters";
import { StudentSheet } from "./StudentSheet";
import styles from "./Profile.module.css";

/** The card other people get, built from what `me` knows. */
function ownCard(me: Me, guidedCount: number | null): Card {
  return {
    profileId: me.profileId,
    nickname: me.nickname,
    photoUrls: me.photos.map((photo) => photo.url),
    cityId: me.stay.cityId,
    role: me.stay.role,
    homeCountry: me.homeCountry,
    homeCity: me.homeCity,
    leaveMonth: me.stay.leaveMonth,
    prompt: me.prompts[0],
    topics: me.stay.topics,
    guidedCount,
    studentBadge: me.studentBadge,
  };
}

export function Profile() {
  const { token, me, deleteEverything } = useSession();
  const navigate = useNavigate();
  const passport = useQuery(api.passport.get, token ? { token } : "skip");
  const setPaused = useMutation(api.profiles.setPaused);
  const [filtering, setFiltering] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [badge, setBadge] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  if (!me) return null;

  async function togglePause() {
    try {
      await setPaused({ token: token!, paused: !me!.paused });
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <>
      <TopBar title="Profile" back="/discover" profile={false} />
      <main className="screen">
        <div className={styles.card}>
          <PersonCard card={ownCard(me, passport?.role === "local" ? passport.guidedCount : null)} />
        </div>
        {me.paused && <p>You're on pause. Nobody sees you, and you don't see them.</p>}
        <ul className={styles.rows}>
          <Row Icon={GraduationCap} label={me.studentBadge ? "Student badge: on" : "Get the student badge"} onClick={() => setBadge(true)} />
          <Row Icon={Pencil} label="Edit profile" onClick={() => navigate("/profile/edit")} />
          <Row Icon={MapPin} label="Change city" onClick={() => navigate("/profile/city")} />
          <Row Icon={SlidersHorizontal} label="Filters" onClick={() => setFiltering(true)} />
          {!me.demo && <Row Icon={UserPlus} label="Invite a friend" onClick={() => setInviting(true)} />}
        </ul>
        {me.suggestLocalCity && <LocalSuggestion cityId={me.suggestLocalCity} />}
        <ul className={styles.rows}>
          <Row Icon={me.paused ? Play : Pause} label={me.paused ? "Resume" : "Pause"} onClick={togglePause} />
          <Row Icon={Ban} label="Blocked people" onClick={() => navigate("/profile/blocked")} />
          <Row Icon={Trash2} label="Delete everything" onClick={() => setDeleting(true)} />
        </ul>
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      <TabBar />
      {deleting && (
        <ConfirmSheet
          title="Delete everything"
          body="This removes your profile, photos, chats and stamps. No undo."
          confirm="Delete everything"
          keep="Cancel"
          onConfirm={async () => {
            await deleteEverything();
            navigate("/");
          }}
          onClose={() => setDeleting(false)}
        />
      )}
      {badge && <StudentSheet token={token!} on={me.studentBadge} onClose={() => setBadge(false)} />}
      {inviting && <InviteQr me={me} onClose={() => setInviting(false)} />}
      {filtering && <Filters token={token!} role={me.stay.role} value={me.filters} onClose={() => setFiltering(false)} />}
    </>
  );
}

function Row({ Icon, label, onClick }: { Icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" className={styles.row} onClick={onClick}>
        <Icon size={20} aria-hidden />
        {label}
        <ChevronRight size={20} aria-hidden />
      </button>
    </li>
  );
}
