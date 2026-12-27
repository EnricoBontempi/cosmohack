import { Columns3, Heart, House } from "lucide-react";
import { compareColumns } from "../../../shared/housing/compare";
import { Tabs } from "../../components/Tabs";
import type { Homes } from "./useHomes";

export function HousingTabs({ homes: { saves, store: [state] } }: { homes: Homes }) {
  const chosen = compareColumns(state.choices, saves.saved?.items ?? []).columns.length;
  return (
    <Tabs
      label="Housing"
      tabs={[
        { to: "/housing", end: true, label: "Homes", Icon: House },
        { to: "/housing/saved", label: "Saved", Icon: Heart, count: saves.keys.size },
        { to: "/housing/compare", label: "Compare", Icon: Columns3, count: chosen },
      ]}
    />
  );
}
