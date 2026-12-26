import { useMutation } from "convex/react";
import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { Navigate, Route, Routes, useSearchParams } from "react-router";
import { api } from "../convex/_generated/api";
import { APP_NAME } from "../shared/brand";
import { BesideApp } from "./components/BesideApp";
import { DemoBanner } from "./components/DemoBanner";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { MatchMoment } from "./components/MatchMoment";
import { OfflineBanner } from "./components/OfflineBanner";
import { StampMoment } from "./components/StampMoment";
import { setMode, useSession } from "./lib/session";
import { cityTheme } from "./lib/theme";
import { Chat } from "./screens/chat/Chat";
import { Discover } from "./screens/discover/Discover";
import { Join } from "./screens/join/Join";
import { Landing } from "./screens/landing/Landing";
import { Matches } from "./screens/matches/Matches";
import { Missions } from "./screens/missions/Missions";
import { Passport } from "./screens/passport/Passport";
import { Blocked } from "./screens/profile/Blocked";
import { ChangeCity } from "./screens/profile/ChangeCity";
import { EditProfile } from "./screens/profile/EditProfile";
import { Profile } from "./screens/profile/Profile";

// Everything a first visit can do without.
const Housing = lazy(() => import("./screens/housing/Housing").then((m) => ({ default: m.Housing })));
const CityFeed = lazy(() => import("./screens/city/CityFeed").then((m) => ({ default: m.CityFeed })));
const MapScreen = lazy(() => import("./screens/map/MapScreen").then((m) => ({ default: m.MapScreen })));
const ScannedLink = lazy(() => import("./screens/meet/ScannedLink").then((m) => ({ default: m.ScannedLink })));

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

/** The first page. The address of a QR link wins over everything else. */
function Entry() {
  const { mode, me } = useSession();
  const [params] = useSearchParams();
  const invited = params.has("demo") && params.has("role");
  // A city link means the real app, even on a phone that was trying the demo.
  const leaveDemo = !invited && params.has("city") && mode === "demo";

  useEffect(() => {
    if (leaveDemo) setMode("real");
  }, [leaveDemo]);

  if (leaveDemo) return null;
  return me && !invited ? <Navigate to="/discover" replace /> : <Landing />;
}

export function App() {
  const { token, me } = useSession();
  useTouch(token, Boolean(me));

  if (me === undefined) {
    return (
      <div className="app">
        <OfflineBanner />
        <main className="screen splash" aria-busy="true">
          <h1 className="visuallyHidden">{APP_NAME}</h1>
          <img src="/icon.svg" width={72} height={72} alt="" />
        </main>
      </div>
    );
  }

  const inside = (screen: ReactNode) => (me ? screen : <Navigate to="/" replace />);
  const outside = (screen: ReactNode) => (me ? <Navigate to="/discover" replace /> : screen);

  return (
    <div className="app" style={cityTheme(me?.stay.cityId)}>
      <BesideApp />
      <OfflineBanner />
      {me?.demo && <DemoBanner />}
      <ErrorBoundary>
        {/* A new key means a new person: every screen starts over. */}
        <Suspense fallback={<main className="screen" aria-busy="true" />}>
          <Routes key={token}>
            <Route path="/" element={<Entry />} />
            <Route path="/join" element={outside(<Join />)} />
            <Route path="/discover" element={inside(<Discover />)} />
            <Route path="/city" element={inside(<CityFeed token={token!} me={me!} />)} />
            <Route path="/housing/*" element={inside(<Housing token={token!} cityId={me?.stay.cityId ?? "milan"} />)} />
            <Route path="/map" element={inside(<MapScreen token={token!} homeCity={me?.stay.cityId ?? "milan"} />)} />
            <Route path="/stamp/:missionId" element={inside(<ScannedLink token={token!} />)} />
            <Route path="/matches" element={inside(<Matches />)} />
            <Route path="/matches/:matchId" element={inside(<Chat />)} />
            <Route path="/matches/:matchId/missions" element={inside(<Missions />)} />
            <Route path="/passport" element={inside(<Passport />)} />
            <Route path="/profile" element={inside(<Profile />)} />
            <Route path="/profile/edit" element={inside(<EditProfile />)} />
            <Route path="/profile/city" element={inside(<ChangeCity />)} />
            <Route path="/profile/blocked" element={inside(<Blocked />)} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <MatchMoment key={`match-${token}`} />
        <StampMoment key={`stamp-${token}`} />
      </ErrorBoundary>
    </div>
  );
}
