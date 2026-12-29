import { CalendarDays, Compass, SquarePlus } from "lucide-react";
import { Tabs } from "../../components/Tabs";

export function PlansTabs() {
  return (
    <Tabs
      label="Main"
      tabs={[
        { to: "/plans", label: "Explore", Icon: Compass, end: true },
        { to: "/plans/new", label: "Create", Icon: SquarePlus },
        { to: "/plans/mine", label: "My plans", Icon: CalendarDays },
      ]}
    />
  );
}
