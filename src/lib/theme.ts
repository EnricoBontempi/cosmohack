import type { CSSProperties } from "react";
import { cityById } from "../../shared/catalog";

/** The app wears the colours of the city you are in. */
export function cityTheme(cityId: string | undefined): CSSProperties | undefined {
  const city = cityById(cityId ?? "");
  return city && ({ "--city": city.color, "--city-soft": city.soft, "--city-pop": city.pop } as CSSProperties);
}
