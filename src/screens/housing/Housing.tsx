import { Component, type ReactNode } from "react";
import { Link, Route, Routes } from "react-router";
import type { CityId } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { UniLifeSwitch } from "../../components/UniLifeSwitch";
import { Compare } from "./Compare";
import { HousingFeed } from "./HousingFeed";
import styles from "./Housing.module.css";
import { Sample } from "./Sample";
import { Saved } from "./Saved";
import { useHousingState } from "./store";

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
        <p role="alert">Listings didn't load.</p>
        <Button onClick={() => this.setState(({ attempt }) => ({ failed: false, attempt: attempt + 1 }))}>Retry</Button>
        <Link to="/discover">Back to Discover</Link>
      </main>
    );
  }
}

export function Housing({ token, cityId }: { token: string; cityId: CityId }) {
  const store = useHousingState(`${token}:${cityId}`);

  if (cityId !== "milan") {
    return (
      <>
        <TopBar title="Housing" />
        <UniLifeSwitch />
        <main className={`screen ${styles.message}`}>
          <p>Housing is available in Milan only</p>
          <Link to="/discover">Back to Discover</Link>
        </main>
      </>
    );
  }

  return (
    <HousingBoundary>
      <Routes>
        <Route index element={<HousingFeed token={token} store={store} />} />
        <Route path="saved" element={<Saved token={token} store={store} />} />
        <Route path="compare" element={<Compare token={token} store={store} />} />
        <Route path="sample/:source/:externalId" element={<Sample token={token} />} />
        <Route path="*" element={<HousingFeed token={token} store={store} />} />
      </Routes>
    </HousingBoundary>
  );
}
