import { describe, expect, test } from "vitest";
import { CITIES } from "./catalog";
import { placeByKey, PLACES, placesFor, POSTS, SPONSORED } from "./feed";
import { distance } from "./geo";
import { missionByKey, missionsIn } from "./missions";

describe.each(CITIES.map((city) => city.key))("%s", (cityId) => {
  const places = PLACES[cityId];
  const posts = POSTS[cityId];
  const missions = missionsIn(cityId);

  test("every place has an address, a source and missions of this city", () => {
    expect(new Set(places.map((place) => place.key)).size).toBe(places.length);
    for (const place of places) {
      expect(place.key.startsWith(`${cityId}-`), place.key).toBe(true);
      expect(place.address.length, place.key).toBeGreaterThan(5);
      expect(place.source, place.key).toMatch(/^https:\/\//);
      expect(place.missions.length, place.key).toBeGreaterThan(0);
      for (const key of place.missions) expect(missions.some((mission) => mission.key === key), `${place.key}: ${key}`).toBe(true);
    }
  });

  test("the places are all in the same city", () => {
    const middle = { lat: places[0].lat, lng: places[0].lng };
    for (const place of places) expect(distance(middle, place), place.key).toBeLessThan(35_000);
  });

  test("8 posts, each about a real place and with its source", () => {
    expect(posts).toHaveLength(8);
    expect(new Set(posts.map((post) => post.key)).size).toBe(8);
    for (const post of posts) {
      expect(placeByKey(cityId, post.place), post.key).toBeDefined();
      expect(missions.some((mission) => mission.key === post.mission), post.key).toBe(true);
      expect(post.source.url, post.key).toMatch(/^https:\/\//);
      expect(post.title.length, post.key).toBeLessThanOrEqual(50);
      expect(post.text.length, post.key).toBeLessThanOrEqual(150);
      // Prices and opening hours change: nobody should read them here.
      expect(`${post.title} ${post.text}`, post.key).not.toMatch(/[€$£¥₹฿]|\d{1,2}[:.]\d{2}\b/);
    }
  });

  test("the right places come first, and none is lost", () => {
    const key = places[0].missions[0];
    expect(placesFor(cityId, key)[0].missions).toContain(key);
    expect(placesFor(cityId, key)).toHaveLength(places.length);
  });
});

test("the advert is an invented example, about a mission that works anywhere", () => {
  expect(SPONSORED.text).toContain("does not exist");
  expect(missionByKey(SPONSORED.mission)!.city).toBeUndefined();
});
