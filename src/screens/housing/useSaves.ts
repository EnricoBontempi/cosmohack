import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { errorText } from "../../lib/errors";

/** What is saved, as the server knows it: nothing changes on screen before it answers. */
export function useSaves(token: string) {
  const saved = useQuery(api.housing.saved, { token });
  const setSaved = useMutation(api.housing.setSaved);
  const [error, setError] = useState<{ groupKey: string; text: string } | null>(null);
  const keys = new Set(saved?.items.map((item) => item.groupKey));

  async function set(groupKey: string, value: boolean) {
    setError(null);
    try {
      await setSaved({ token, groupKey, saved: value });
    } catch (failure) {
      setError({ groupKey, text: errorText(failure) });
    }
  }

  return { saved, keys, set, errorFor: (groupKey: string) => (error?.groupKey === groupKey ? error.text : "") };
}
