import { describe, expect, it } from "vitest";
import { placesData } from "../data";
import { nearestPlace, placeForZone } from "./places";

describe("time-zone cities", () => {
  it("has every zone from zone.tab, with coordinates", () => {
    expect(placesData.length).toBeGreaterThan(400);
    expect(placeForZone("America/Los_Angeles")).toMatchObject({ name: "Los Angeles", lat: 34.0522, lon: -118.2428 });
    expect(placeForZone("Australia/Sydney")).toMatchObject({ name: "Sydney", country: "AU" });
    expect(placeForZone("Mars/Olympus_Mons")).toBeUndefined();
  });

  it("names the nearest city", () => {
    expect(nearestPlace(36.75, -119.77).name).toBe("Los Angeles");
    expect(nearestPlace(51.5, -0.13).name).toBe("London");
    expect(nearestPlace(-33.9, 151.2).name).toBe("Sydney");
  });
});
