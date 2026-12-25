import { useEffect, useRef, useState } from "react";
import type { Point } from "../../../shared/geo";
import { errorText } from "../../lib/errors";

const SEND_EVERY_MS = 5000;

/** While it is on, sends where the phone is. Turning it off, or leaving, takes the position away. */
export function useShareLocation(on: boolean, send: (point: Point) => Promise<unknown>, stop: () => Promise<unknown>): string {
  const [problem, setProblem] = useState("");
  // The latest version of both, without starting the GPS again at every render.
  const actions = useRef({ send, stop });
  useEffect(() => {
    actions.current = { send, stop };
  });

  useEffect(() => {
    if (!on) return;
    setProblem("");
    let point: Point | null = null;
    let sentAt = 0;

    async function sendNow() {
      if (!point || Date.now() - sentAt < SEND_EVERY_MS) return;
      sentAt = Date.now();
      try {
        await actions.current.send(point);
      } catch (failure) {
        setProblem(errorText(failure));
      }
    }

    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        point = { lat: coords.latitude, lng: coords.longitude };
        void sendNow();
      },
      () => setProblem("We can't read your location. Allow it in the browser, or just write in the chat."),
      { enableHighAccuracy: true },
    );
    // Standing still is news too: it says that the position is fresh.
    const timer = setInterval(sendNow, SEND_EVERY_MS);
    return () => {
      navigator.geolocation.clearWatch(watch);
      clearInterval(timer);
      // The mission may be over by now, and then the position is already gone.
      if (sentAt) actions.current.stop().catch(() => undefined);
    };
  }, [on]);

  return problem;
}
