import { Component, type ReactNode } from "react";
import { Button } from "./Button";
import styles from "./ErrorBoundary.module.css";

/** Never a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className={styles.box}>
        <p role="alert">That didn't work. Try again.</p>
        <Button onClick={() => window.location.assign("/")}>Try again</Button>
      </main>
    );
  }
}
