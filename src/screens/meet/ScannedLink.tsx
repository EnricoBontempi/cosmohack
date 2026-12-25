import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";

/** Where the phone's own camera app lands when it scans the code. */
export function ScannedLink({ token }: { token: string }) {
  const missionId = useParams().missionId as Id<"missions">;
  const code = useLocation().hash.slice(1);
  const redeem = useMutation(api.missions.redeemCode);
  const navigate = useNavigate();
  const used = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (used.current) return;
    used.current = true;
    async function use() {
      try {
        const { result } = await redeem({ token, missionId, code });
        // The stamp itself comes down by its own, over any screen.
        if (result === "stamped") navigate("/matches", { replace: true });
        else setError("That code has changed. Ask for the new one and scan again.");
      } catch (failure) {
        setError(errorText(failure));
      }
    }
    void use();
  }, [redeem, token, missionId, code, navigate]);

  return (
    <>
      <TopBar title="Your stamp" back="/matches" profile={false} />
      <main className="screen" aria-busy={!error}>
        {!error && <p role="status">Checking the code…</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {error && <Button onClick={() => navigate("/matches")}>Go to your matches</Button>}
      </main>
    </>
  );
}
