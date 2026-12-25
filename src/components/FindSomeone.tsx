import { useNavigate } from "react-router";
import { cityById, type CityId } from "../../shared/catalog";
import { useSession } from "../lib/session";
import { useWish } from "../lib/useWish";
import { Button } from "./Button";

type Props = { token: string; mission: string; cityId: CityId; label?: string };

/** From a mission to the people for it. They are the people of the city you are in, so another city comes first. */
export function FindSomeone({ token, mission, cityId, label }: Props) {
  const { me } = useSession();
  const { find } = useWish(token);
  const navigate = useNavigate();
  if (!me) return null;

  if (me.stay.cityId !== cityId) {
    return (
      <>
        <p className="muted">{`You're in ${cityById(me.stay.cityId)?.name} now. Change city to do this one.`}</p>
        <Button onClick={() => navigate(`/profile/city?to=${cityId}`)}>{`Go to ${cityById(cityId)?.name}`}</Button>
      </>
    );
  }
  return <Button onClick={() => find(mission)}>{label ?? (me.stay.role === "new" ? "Do this with a Local" : "Show this to someone new")}</Button>;
}
