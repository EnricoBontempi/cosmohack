import { useQuery } from "convex/react";
import { BookMarked, Compass, Layers, MessagesSquare } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { useSession } from "../lib/session";
import { Tabs } from "./Tabs";

/** The four places of Meet Your Local. */
export function TabBar() {
  const { token } = useSession();
  const matches = useQuery(api.matches.list, token ? { token } : "skip");
  const alert = matches?.some((match) => match.expiresSoon) ? "Something expires soon" : undefined;
  return (
    <Tabs
      label="Main"
      tabs={[
        { to: "/discover", label: "Discover", Icon: Layers },
        { to: "/city", label: "City", Icon: Compass },
        { to: "/matches", label: "Matches", Icon: MessagesSquare, alert },
        { to: "/passport", label: "Passport", Icon: BookMarked },
      ]}
    />
  );
}
