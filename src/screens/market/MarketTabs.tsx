import { useQuery } from "convex/react";
import { CirclePlus, MessageCircle, Package, Store } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { Tabs } from "../../components/Tabs";

export function MarketTabs({ token }: { token: string }) {
  const unread = useQuery(api.marketChats.hasUnread, { token });
  return (
    <Tabs
      label="Main"
      tabs={[
        { to: "/market", label: "Explore", Icon: Store, end: true },
        { to: "/market/new", label: "Sell", Icon: CirclePlus },
        { to: "/market/chats", label: "Chats", Icon: MessageCircle, alert: unread ? "New messages" : undefined },
        { to: "/market/mine", label: "My items", Icon: Package },
      ]}
    />
  );
}
