import { useMutation } from "convex/react";
import { useEffect, useRef, type ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router";
import { api } from "../convex/_generated/api";
import { APP_NAME } from "../shared/brand";
import { DemoBanner } from "./components/DemoBanner";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { MatchMoment } from "./components/MatchMoment";
import { StampMoment } from "./components/StampMoment";
import { useSession } from "./lib/session";
import { Chat } from "./screens/chat/Chat";
import { Discover } from "./screens/discover/Discover";
import { Join } from "./screens/join/Join";
import { Landing } from "./screens/landing/Landing";
import { Matches } from "./screens/matches/Matches";
import { Missions } from "./screens/missions/Missions";
import { Passport } from "./screens/passport/Passport";
import { ChangeCity } from "./screens/profile/ChangeCity";
import { EditProfile } from "./screens/profile/EditProfile";
import { Profile } from "./screens/profile/Profile";

/** Updates "last active" once per visit. */
function useTouch(token: string | null, ready: boolean) {
  const touch = useMutation(api.profiles.touch);
  const touched = useRef("");
  useEffect(() => {
    if (!token || !ready || touched.current === token) return;
    touched.current = token;
    void touch({ token });
  }, [token, ready, touch]);
}

export function App() {
  const { token, me } = useSession();
  useTouch(token, Boolean(me));

  if (me === undefined) {
    return (
      <main className="app" aria-busy="true">
        <h1 className="visuallyHidden">{APP_NAME}</h1>
      </main>
    );
  }

  const inside = (screen: ReactNode) => (me ? screen : <Navigate to="/" replace />);
  const outside = (screen: ReactNode) => (me ? <Navigate to="/discover" replace /> : screen);

  return (
    <div className="app">
      {me?.demo && <DemoBanner />}
      <ErrorBoundary>
        {/* A new key means a new person: every screen starts over. */}
        <Routes key={token}>
          <Route path="/" element={outside(<Landing />)} />
          <Route path="/join" element={outside(<Join />)} />
          <Route path="/discover" element={inside(<Discover />)} />
          <Route path="/matches" element={inside(<Matches />)} />
          <Route path="/matches/:matchId" element={inside(<Chat />)} />
          <Route path="/matches/:matchId/missions" element={inside(<Missions />)} />
          <Route path="/passport" element={inside(<Passport />)} />
          <Route path="/profile" element={inside(<Profile />)} />
          <Route path="/profile/edit" element={inside(<EditProfile />)} />
          <Route path="/profile/city" element={inside(<ChangeCity />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <MatchMoment key={`match-${token}`} />
        <StampMoment key={`stamp-${token}`} />
      </ErrorBoundary>
    </div>
  );
}
