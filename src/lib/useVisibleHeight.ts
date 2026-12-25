import { useEffect } from "react";

/**
 * Phones do not shrink the page when the keyboard opens, so the app would hide
 * behind it. While a screen uses this, the app is as tall as what is visible.
 */
export function useVisibleHeight() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    function fit() {
      root.style.setProperty("--app-height", `${viewport!.height}px`);
      window.scrollTo(0, 0);
    }
    viewport.addEventListener("resize", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      root.style.removeProperty("--app-height");
    };
  }, []);
}
