import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { PLACES } from "../../shared/feed";
import type { CityId } from "../../shared/catalog";
import type { Point } from "../../shared/geo";
import styles from "./CityMap.module.css";

const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

export type Pin = { key: string; kind: "place" | "stamp" | "me" | "them"; point: Point; label: string };
type Props = { cityId: CityId; pins: Pin[]; selected?: string; onSelect?: (key: string) => void };

function icon({ kind, label }: Pin, selected: boolean): L.DivIcon {
  const inside = document.createElement("span");
  // As text, never as HTML: a label can be somebody's name.
  inside.textContent = label;
  const named = kind === "me" || kind === "them";
  return L.divIcon({ className: `${styles.pin} ${styles[kind]} ${selected ? styles.selected : ""}`, html: named ? inside : false, iconSize: [30, 30] });
}

/** People glide only when they walk, not when the map itself moves under them. */
const still = (map: L.Map) => map.getContainer().classList.add(styles.still);

/** The chosen pin from close up, otherwise all of them, clear of the names above and the credit below. */
function frame(map: L.Map, pins: Pin[], selected?: string) {
  still(map);
  const chosen = pins.find((pin) => pin.key === selected);
  if (chosen) map.setView(chosen.point, Math.max(map.getZoom(), 15), { animate: false });
  else if (pins.length > 0) map.fitBounds(L.latLngBounds(pins.map((pin) => pin.point)), { paddingTopLeft: [44, 64], paddingBottomRight: [44, 48], maxZoom: 16, animate: false });
}

/** OpenStreetMap, no key and no account. */
export function CityMap({ cityId, pins, selected, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const select = useRef(onSelect);
  const shown = useRef({ pins, selected });
  useEffect(() => {
    select.current = onSelect;
    shown.current = { pins, selected };
  });

  useEffect(() => {
    const known = markers.current;
    const created = L.map(box.current!, { zoomControl: false }).setView(PLACES[cityId][0], 13);
    created.on("resize", () => frame(created, shown.current.pins, shown.current.selected));
    created.on("zoomstart", () => still(created));
    created.attributionControl.setPrefix(false);
    L.tileLayer(TILES, { maxZoom: 19, attribution: CREDIT }).addTo(created);
    map.current = created;
    // The sheet around the map can get its size after the map is born, and Leaflet only listens to the window.
    const watcher = new ResizeObserver(() => created.invalidateSize({ animate: false }));
    watcher.observe(box.current!);
    return () => {
      watcher.disconnect();
      created.remove();
      known.clear();
    };
  }, [cityId]);

  // Markers move instead of being drawn again, so a person glides along the street.
  useEffect(() => {
    const known = markers.current;
    const before = [...known.keys()].join();
    for (const [key, marker] of known) {
      if (pins.some((pin) => pin.key === key)) continue;
      marker.remove();
      known.delete(key);
    }
    // Reading the width settles what the map just moved, so only the walk that follows is animated.
    if (map.current!.getContainer().offsetWidth > 0) map.current!.getContainer().classList.remove(styles.still);
    for (const pin of pins) {
      const marker = known.get(pin.key);
      if (marker) {
        marker.setLatLng(pin.point);
        continue;
      }
      const added = L.marker(pin.point, { icon: icon(pin, false), title: pin.label, alt: pin.label, interactive: Boolean(select.current) }).addTo(map.current!);
      added.on("click", () => select.current?.(pin.key));
      known.set(pin.key, added);
    }
    const changed = before !== [...known.keys()].join();
    // Someone who walks out of the picture brings the picture along.
    const lost = !shown.current.selected && pins.some((pin) => pin.kind !== "place" && !map.current!.getBounds().contains(pin.point));
    if (changed || lost) frame(map.current!, pins, shown.current.selected);
  }, [cityId, pins]);

  useEffect(() => {
    for (const pin of pins) markers.current.get(pin.key)?.getElement()?.classList.toggle(styles.selected, pin.key === selected);
    frame(map.current!, pins, selected);
    // Only a new choice moves the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  return <div ref={box} className={styles.map} role="group" aria-label="Map" />;
}
