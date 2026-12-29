import { describe, expect, test } from "vitest";
import { CITIES } from "./catalog";
import { distance, isPoint, mapsLink, roundPoint, walkMinutes, walkPoint } from "./geo";
import { CODE_LENGTH } from "./limits";
import { cityClock, cityTime, isLive, liveWindow, meetingTime } from "./meeting";
import { cleanCode, makeCode, readStampLink, stampLink } from "./stampCode";

describe("the clock of a city", () => {
  test("goes there and back in every city, summer and winter", () => {
    for (const { timeZone } of CITIES) {
      for (const day of ["2027-01-20", "2027-07-20"]) expect(cityClock(cityTime(day, "18:30", timeZone), timeZone)).toEqual({ day, time: "18:30" });
    }
  });

  test("knows time zones and clock changes", () => {
    expect(cityTime("2027-01-20", "18:00", "Asia/Tokyo")).toBe(Date.UTC(2027, 0, 20, 9));
    expect(cityTime("2027-01-20", "18:00", "America/New_York")).toBe(Date.UTC(2027, 0, 20, 23));
    expect(cityTime("2027-03-28", "08:00", "Europe/Rome")).toBe(Date.UTC(2027, 2, 28, 6));
    expect(cityTime("", "18:00", "Europe/Rome")).toBeNaN();
  });

  test("says today and tomorrow as people there do", () => {
    const now = Date.UTC(2027, 0, 20, 16); // already the 21st in Tokyo
    expect(meetingTime(cityTime("2027-01-21", "09:00", "Asia/Tokyo"), now, "Asia/Tokyo")).toBe("Today, 09:00");
    expect(meetingTime(cityTime("2027-01-21", "09:00", "Europe/Rome"), now, "Europe/Rome")).toBe("Tomorrow, 09:00");
    expect(meetingTime(cityTime("2027-01-23", "10:00", "Europe/Rome"), now, "Europe/Rome")).toBe("Sat 23 Jan, 10:00");
  });
});

test("the live window opens before the meeting and closes after it", () => {
  const { from, to } = liveWindow(1e9);
  expect([from - 1, from, 1e9, to - 1, to].map((now) => isLive(1e9, now))).toEqual([false, true, true, true, false]);
});

describe("distances", () => {
  const duomo = { lat: 45.4642, lng: 9.1919 };
  test("are right inside a city", () => {
    expect(distance(duomo, { lat: 45.4706, lng: 9.1793 })).toBeGreaterThan(1150);
    expect(distance(duomo, { lat: 45.4706, lng: 9.1793 })).toBeLessThan(1280);
    expect(walkMinutes(0)).toBe(1);
    expect(walkMinutes(800)).toBe(13);
  });

  test("a demo walk always gets closer, and ends there", () => {
    const left = Array.from({ length: 21 }, (_, step) => distance(walkPoint(duomo, step / 20), duomo));
    for (let i = 1; i < left.length; i++) expect(left[i]).toBeLessThan(left[i - 1]);
    expect(left[0]).toBeGreaterThan(600);
    expect(left[20]).toBeLessThan(1);
  });

  test("positions are rounded and checked", () => {
    expect(roundPoint({ lat: 45.123456, lng: 9.98765 })).toEqual({ lat: 45.1235, lng: 9.9877 });
    expect(isPoint({ lat: 91, lng: 0 })).toBe(false);
    expect(isPoint({ lat: NaN, lng: 0 })).toBe(false);
  });

  test("Google Maps gets the name and the address", () => {
    expect(mapsLink({ name: "Luini", address: "Via Santa Radegonda 16" }, "Milan")).toBe("https://www.google.com/maps/search/?api=1&query=Luini%2C+Via+Santa+Radegonda+16");
  });
});

describe("the stamp code", () => {
  test("has six characters nobody confuses", () => {
    const code = makeCode(Uint8Array.from({ length: 256 }, (_, i) => i).slice(200));
    expect(code).toHaveLength(CODE_LENGTH);
    const all = Array.from({ length: 256 }, (_, i) => makeCode(Uint8Array.of(i))).join("");
    expect(all).not.toMatch(/[ILOU]/);
    expect(new Set(all).size).toBe(32);
  });

  test("forgives how people type it", () => expect(cleanCode(" ab-o1 il")).toBe("AB0111"));

  test("travels in the link after the #, and nothing else is accepted", () => {
    expect(readStampLink(stampLink("https://example.com", "abc123", "7K2MPQ"))).toEqual({ missionId: "abc123", code: "7K2MPQ" });
    for (const text of ["", "https://example.com/?role=new", "https://example.com/stamp/abc123#SHORT"]) expect(readStampLink(text)).toBeNull();
  });
});

describe("meetingTime around a change of clocks", () => {
  test("says tomorrow only for the next day of the calendar", () => {
    // Milan loses an hour on 28 March 2027: 24 hours after 23:30 on the 27th is already the 29th.
    const now = Date.parse("2027-03-27T22:30:00Z");
    expect(meetingTime(Date.parse("2027-03-28T16:00:00Z"), now, "Europe/Rome")).toBe("Tomorrow, 18:00");
    expect(meetingTime(Date.parse("2027-03-29T16:00:00Z"), now, "Europe/Rome")).toBe("Mon 29 Mar, 18:00");
  });
});
