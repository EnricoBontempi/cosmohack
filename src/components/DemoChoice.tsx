import { useState } from "react";
import { useNavigate } from "react-router";
import type { Role } from "../../shared/catalog";
import { errorText } from "../lib/errors";
import { useSession } from "../lib/session";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

/** "Try the demo" only asks who you want to be. */
export function DemoChoice({ onClose }: { onClose: () => void }) {
  const { startDemo } = useSession();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function start(role: Role) {
    try {
      await startDemo(role);
      navigate("/discover");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title="Try the demo" onClose={onClose}>
      <Button onClick={() => start("new")}>New here</Button>
      <Button variant="light" onClick={() => start("local")}>
        Local
      </Button>
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}
