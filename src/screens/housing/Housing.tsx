import { Component, type ReactNode } from "react";
import { Route, Routes } from "react-router";
import { campusOf } from "../../../shared/housing/points";
import { Button } from "../../components/Button";
import type { Me } from "../../lib/session";
import { Compare } from "./Compare";
import { HomePage } from "./HomePage";
import { HousingFeed } from "./HousingFeed";
import styles from "./Housing.module.css";
import { Sample } from "./Sample";
import { Saved } from "./Saved";
import { useHousingState } from "./store";
import { useHomes } from "./useHomes";

/** Reading again is all Retry does: it mounts the screens anew. */
class HousingBoundary extends Component<{ children: ReactNode }, { failed: boolean; attempt: number }> {
  state = { failed: false, attempt: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return <div key={this.state.attempt} className={styles.fill}>{this.props.children}</div>;
    return (
      <main className={`screen ${styles.message}`}>
        <p role="alert">Homes didn't load.</p>
        <Button onClick={() => this.setState(({ attempt }) => ({ failed: false, attempt: attempt + 1 }))}>Retry</Button>
      </main>
    );
  }
}

/** Works with a key alone. A profile only adds the place to measure from. */
export function Housing({ token, me }: { token: string; me: Me | null }) {
  return (
    <HousingBoundary>
      <Screens token={token} me={me} />
    </HousingBoundary>
  );
}

function Screens({ token, me }: { token: string; me: Me | null }) {
  const homes = useHomes(token, useHousingState(token, campusOf(me?.stay.university)));
  return (
    <Routes>
      <Route path="saved" element={<Saved homes={homes} />} />
      <Route path="compare" element={<Compare homes={homes} />} />
      <Route path="home/:source/:externalId" element={<HomePage homes={homes} />} />
      <Route path="sample/:source/:externalId" element={<Sample token={token} />} />
      <Route path="*" element={<HousingFeed homes={homes} cityId={me?.stay.cityId} />} />
    </Routes>
  );
}
