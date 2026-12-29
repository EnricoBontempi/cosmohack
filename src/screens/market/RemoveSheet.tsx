import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { REMOVE_LISTING } from "../../../shared/market/texts";
import { ConfirmSheet } from "../../components/ConfirmSheet";

export function RemoveSheet({ token, listingId, onClose }: { token: string; listingId: Id<"listings">; onClose: () => void }) {
  const remove = useMutation(api.market.remove);
  return (
    <ConfirmSheet
      title="Remove listing"
      body={REMOVE_LISTING}
      confirm="Remove"
      keep="Keep it"
      onConfirm={() => remove({ token, listingId })}
      onClose={onClose}
    />
  );
}
