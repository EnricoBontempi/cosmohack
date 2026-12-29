import { useMutation } from "convex/react";
import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation, useSearchParams } from "react-router";
import { api } from "../convex/_generated/api";
import { APP_NAME, MARKET_NAME, PLANS_NAME, UMBRELLA_NAME } from "../shared/brand";
import { BesideApp } from "./components/BesideApp";
import { DemoBanner } from "./components/DemoBanner";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { OfflineBanner } from "./components/OfflineBanner";
import { lastSection, rememberSection, SECTION_HOME, sectionOf, type Section } from "./lib/section";
import { ensureRealToken, setMode, useSession } from "./lib/session";
import { cityTheme } from "./lib/theme";
import { Home } from "./screens/home/Home";

// A first visit loads the door of UniLife. Each room comes when somebody walks in.
const Landing = lazy(() => import("./screens/landing/Landing").then((m) => ({ default: m.Landing })));
const Join = lazy(() => import("./screens/join/Join").then((m) => ({ default: m.Join })));
const Discover = lazy(() => import("./screens/discover/Discover").then((m) => ({ default: m.Discover })));
const Housing = lazy(() => import("./screens/housing/Housing").then((m) => ({ default: m.Housing })));
const CityFeed = lazy(() => import("./screens/city/CityFeed").then((m) => ({ default: m.CityFeed })));
const MapScreen = lazy(() => import("./screens/map/MapScreen").then((m) => ({ default: m.MapScreen })));
const ScannedLink = lazy(() => import("./screens/meet/ScannedLink").then((m) => ({ default: m.ScannedLink })));
const Matches = lazy(() => import("./screens/matches/Matches").then((m) => ({ default: m.Matches })));
const Chat = lazy(() => import("./screens/chat/Chat").then((m) => ({ default: m.Chat })));
const Missions = lazy(() => import("./screens/missions/Missions").then((m) => ({ default: m.Missions })));
const Passport = lazy(() => import("./screens/passport/Passport").then((m) => ({ default: m.Passport })));
const Profile = lazy(() => import("./screens/profile/Profile").then((m) => ({ default: m.Profile })));
const Guest = lazy(() => import("./screens/profile/Guest").then((m) => ({ default: m.Guest })));
const EditProfile = lazy(() => import("./screens/profile/EditProfile").then((m) => ({ default: m.EditProfile })));
const ChangeCity = lazy(() => import("./screens/profile/ChangeCity").then((m) => ({ default: m.ChangeCity })));
const Blocked = lazy(() => import("./screens/profile/Blocked").then((m) => ({ default: m.Blocked })));
const MatchMoment = lazy(() => import("./components/MatchMoment").then((m) => ({ default: m.MatchMoment })));
const StampMoment = lazy(() => import("./components/StampMoment").then((m) => ({ default: m.StampMoment })));

const PlansFeed = lazy(() => import("./screens/plans/PlansFeed").then((m) => ({ default: m.PlansFeed })));

const PlanDetail = lazy(() => import("./screens/plans/PlanDetail").then((m) => ({ default: m.PlanDetail })));

const PlanRoom = lazy(() => import("./screens/plans/PlanRoom").then((m) => ({ default: m.PlanRoom })));
const MyPlans = lazy(() => import("./screens/plans/MyPlans").then((m) => ({ default: m.MyPlans })));

const NewPlan = lazy(() => import("./screens/plans/NewPlan").then((m) => ({ default: m.NewPlan })));

const MarketFeed = lazy(() => import("./screens/market/MarketFeed").then((m) => ({ default: m.MarketFeed })));

const ListingDetail = lazy(() => import("./screens/market/ListingDetail").then((m) => ({ default: m.ListingDetail })));
const Seller = lazy(() => import("./screens/market/Seller").then((m) => ({ default: m.Seller })));

const NewListing = lazy(() => import("./screens/market/NewListing").then((m) => ({ default: m.NewListing })));
const EditListing = lazy(() => import("./screens/market/EditListing").then((m) => ({ default: m.EditListing })));
const MyItems = lazy(() => import("./screens/market/MyItems").then((m) => ({ default: m.MyItems })));

const MarketChats = lazy(() => import("./screens/market/MarketChats").then((m) => ({ default: m.MarketChats })));
const MarketChat = lazy(() => import("./screens/market/MarketChat").then((m) => ({ default: m.MarketChat })));
const Compose = lazy(() => import("./screens/market/Compose").then((m) => ({ default: m.Compose })));

const SECTION_NAME: Record<Section, string> = { meet: APP_NAME, housing: "Housing", plans: PLANS_NAME, market: MARKET_NAME };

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
  const { state } = useLocation() as { state: { door?: boolean } | null };
  const invited = params.has("demo") && params.has("role");
  // A city link means the real app, even on a phone that was trying the demo.
  const leaveDemo = !invited && params.has("city") && mode === "demo";

  useEffect(() => {
    if (leaveDemo) setMode("real");
  }, [leaveDemo]);

  if (leaveDemo) return null;
  if (invited) return <Landing />;
  // Whoever is already in goes back to where they were, unless they asked for the door.
  if (me && !state?.door) return <Navigate to={SECTION_HOME[lastSection()]} replace />;
  return params.has("city") && !me ? <Landing /> : <Home />;
}

/** Looking for a home needs a key and no profile: the key is made on the way in. */
function HousingEntry() {
  const { token, mode, me } = useSession();
  const gone = mode === "demo" && !me;

  useEffect(() => {
    if (!token && !gone) ensureRealToken();
  }, [token, gone]);

  if (gone) return <Navigate to="/" replace />;
  return token ? <Housing token={token} me={me ?? null} /> : null;
}

/** Names the page and remembers which half of UniLife it belongs to. */
function usePlace() {
  const { pathname } = useLocation();
  const section = sectionOf(pathname);
  useEffect(() => {
    if (pathname === "/") document.title = UMBRELLA_NAME;
    else document.title = `${SECTION_NAME[section]} · ${UMBRELLA_NAME}`;
    // The profile and signing up belong to every section: whoever opens them has already chosen.
    if (pathname !== "/" && pathname !== "/join" && !pathname.startsWith("/profile")) rememberSection(section);
  }, [pathname, section]);
  return { door: pathname === "/", section };
}

export function App() {
  const { token, me } = useSession();
  const [params] = useSearchParams();
  const { door, section } = usePlace();
  useTouch(token, Boolean(me));

  if (me === undefined) {
    return (
      <div className="app">
        <OfflineBanner />
        <main className="screen splash" aria-busy="true">
          <h1 className="visuallyHidden">{UMBRELLA_NAME}</h1>
          <img src="/unilife.svg" width={72} height={72} alt="" />
        </main>
      </div>
    );
  }

  const inside = (screen: ReactNode) => (me ? screen : <Navigate to="/meet" replace />);
  const outside = (screen: ReactNode) => (me ? <Navigate to={SECTION_HOME[lastSection()]} replace /> : screen);
  // Plans and UniMarket need a profile too, and ask for it at the door of UniLife, where each has its own way in.
  const atDoor = (screen: ReactNode) => (me ? screen : <Navigate to="/" state={{ door: true }} replace />);
  // A link to a city or a demo opens Meet Your Local straight from the first address.
  const wide = section === "housing" || (door && !params.has("city") && !params.has("demo"));
  // The homes are in Milan, wherever you are.
  const cityId = section === "housing" ? "milan" : door ? undefined : me?.stay.cityId;

  return (
    <div className="app" data-wide={wide || undefined} style={cityTheme(cityId)}>
      {!wide && <BesideApp />}
      <OfflineBanner />
      {me?.demo && <DemoBanner />}
      <ErrorBoundary>
        {/* A new key means a new person: every screen starts over. */}
        <Suspense fallback={<main className="screen" aria-busy="true" />}>
          <Routes key={token}>
            <Route path="/" element={<Entry />} />
            <Route path="/meet" element={outside(<Landing />)} />
            <Route path="/join" element={outside(<Join />)} />
            <Route path="/discover" element={inside(<Discover />)} />
            <Route path="/city" element={inside(<CityFeed token={token!} me={me!} />)} />
            <Route path="/housing/*" element={<HousingEntry />} />
            <Route path="/plans" element={atDoor(<PlansFeed token={token!} />)} />
            <Route path="/plans/new" element={atDoor(<NewPlan token={token!} me={me!} />)} />
            <Route path="/plans/mine" element={atDoor(<MyPlans token={token!} />)} />
            <Route path="/plans/:planId/chat" element={atDoor(<PlanRoom token={token!} me={me!} />)} />
            <Route path="/plans/:planId" element={atDoor(<PlanDetail token={token!} me={me!} />)} />
            <Route path="/market" element={atDoor(<MarketFeed token={token!} />)} />
            <Route path="/market/new" element={atDoor(<NewListing token={token!} me={me!} />)} />
            <Route path="/market/mine" element={atDoor(<MyItems token={token!} />)} />
            <Route path="/market/:listingId/edit" element={atDoor(<EditListing token={token!} />)} />
            <Route path="/market/chats" element={atDoor(<MarketChats token={token!} />)} />
            <Route path="/market/chats/:chatId" element={atDoor(<MarketChat token={token!} />)} />
            <Route path="/market/:listingId/message" element={atDoor(<Compose token={token!} me={me!} />)} />
            <Route path="/market/seller/:profileId" element={atDoor(<Seller token={token!} me={me!} />)} />
            <Route path="/market/:listingId" element={atDoor(<ListingDetail token={token!} me={me!} />)} />
            <Route path="/map" element={inside(<MapScreen token={token!} homeCity={me?.stay.cityId ?? "milan"} />)} />
            <Route path="/stamp/:missionId" element={inside(<ScannedLink token={token!} />)} />
            <Route path="/matches" element={inside(<Matches />)} />
            <Route path="/matches/:matchId" element={inside(<Chat />)} />
            <Route path="/matches/:matchId/missions" element={inside(<Missions />)} />
            <Route path="/passport" element={inside(<Passport />)} />
            <Route path="/profile" element={me ? <Profile /> : <Guest />} />
            <Route path="/profile/edit" element={inside(<EditProfile />)} />
            <Route path="/profile/city" element={inside(<ChangeCity />)} />
            <Route path="/profile/blocked" element={inside(<Blocked />)} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        {me && (
          <Suspense>
            <MatchMoment key={`match-${token}`} />
            <StampMoment key={`stamp-${token}`} />
          </Suspense>
        )}
      </ErrorBoundary>
    </div>
  );
}
