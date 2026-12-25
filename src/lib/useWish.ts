import { useMutation } from "convex/react";
import { useNavigate } from "react-router";
import { api } from "../../convex/_generated/api";
import { missionByKey } from "../../shared/missions";

/** From "I want to do this" to the people you could do it with. */
export function useWish(token: string) {
  const add = useMutation(api.wishes.add);
  const remove = useMutation(api.wishes.remove);
  const navigate = useNavigate();
  return {
    find: async (missionKey: string) => {
      await add({ token, missionKey });
      navigate(`/discover?for=${missionByKey(missionKey)?.topic}&wish=${missionKey}`);
    },
    forget: (missionKey: string) => remove({ token, missionKey }),
  };
}
