// Asks before what somebody typed is lost. The router has no way to block, so this watches links and "back".
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

export function useLeaveGuard(dirty: boolean) {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState<string | "back" | null>(null);
  const gone = useRef(false);

  useEffect(() => {
    if (!dirty) return;
    // A second entry for the same page: "back" lands on the first and nothing is lost.
    const guard = () => window.history.pushState({ ...window.history.state, guard: true }, "");
    if (!window.history.state?.guard) guard();
    const onBack = () => {
      if (gone.current) return;
      guard();
      setLeaving("back");
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const url = link && new URL((link as HTMLAnchorElement).href);
      if (!url || url.origin !== window.location.origin) return;
      event.preventDefault();
      event.stopPropagation();
      setLeaving(url.pathname + url.search + url.hash);
    };
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("popstate", onBack);
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onBack);
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  function leave() {
    gone.current = true;
    // Past the extra entry and the page itself.
    if (leaving === "back") window.history.go(-2);
    else if (leaving) navigate(leaving, { replace: true });
  }

  return { asking: leaving !== null, leave, stay: () => setLeaving(null) };
}
