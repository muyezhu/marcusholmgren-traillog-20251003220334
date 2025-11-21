import { describe, it, expect } from "vitest";
describe("calculateDistance", () => {
  const paris = { latitude: 48.8566, longitude: 2.3522 };
  const newYork = { latitude: 40.7128, longitude: -74.006 };
  const london = { latitude: 51.5072, longitude: -0.1276 };

  it("should return 0 for the same coordinates", () => {
    expect(calculateDistance(paris, paris)).toBe(0);
  });

  it("should calculate the correct distance between Paris and London", () => {
    // Expected distance is ~344 km
    const distance = calculateDistance(paris, london);
    expect(distance).toBeCloseTo(343.5, 0);
  });

  it("should calculate the correct distance between Paris and New York", () => {
    // Expected distance is ~5837 km
    const distance = calculateDistance(paris, newYork);
    expect(distance).toBeCloseTo(5837, 0);
  });

  it("should handle coordinates crossing the prime meridian and equator", () => {
    const point1 = { latitude: 10, longitude: 10 };
    const point2 = { latitude: -10, longitude: -10 };
    // Expected distance is ~3130 km
    const distance = calculateDistance(point1, point2);
    expect(distance).toBeCloseTo(3137.0, 0);
  });
});

describe("calculateTotalRouteDistance", () => {
  it("should calculate the total distance for a route", () => {
    // Let's plan a simple road trip in Sweden
    const stockholm = { latitude: 59.3293, longitude: 18.0686 };
    const uppsala = { latitude: 59.8586, longitude: 17.6389 };
    const vasteras = { latitude: 59.6162, longitude: 16.5528 };

    const myRoute = [stockholm, uppsala, vasteras];

    const totalDistance = calculateTotalRouteDistance(myRoute);
    // The distance from Stockholm to Uppsala is ~64 km
    // The distance from Uppsala to Västerås is ~70 km
    // Total should be around 134 km

    // Expected output: Total route distance: 133.72 km
    expect(totalDistance).toBeCloseTo(130.19, 0.5);
  });
});

import {
  calculateDistance,
  calculateTotalRouteDistance,
  calculateBearing,
  bearingToDirection,
} from "./geolocation";

describe("calculateBearing", () => {
  const center = { latitude: 50, longitude: 5 };
  const north = { latitude: 51, longitude: 5 };
  const east = { latitude: 50, longitude: 6 };
  const south = { latitude: 49, longitude: 5 };
  const west = { latitude: 50, longitude: 4 };

  it("should return a bearing of 0 for a point to the north", () => {
    const bearing = calculateBearing(center, north);
    expect(bearing).toBeCloseTo(0, 0);
  });

  it("should return a bearing of 90 for a point to the east", () => {
    const bearing = calculateBearing(center, east);
    expect(bearing).toBeCloseTo(90, 0);
  });

  it("should return a bearing of 180 for a point to the south", () => {
    const bearing = calculateBearing(center, south);
    expect(bearing).toBeCloseTo(180, 0);
  });

  it("should return a bearing of 270 for a point to the west", () => {
    const bearing = calculateBearing(center, west);
    expect(bearing).toBeCloseTo(270, 0);
  });
  
  it("should return a bearing of ~32.07 for a point to the northeast", () => {
    const ne = { latitude: 51, longitude: 6 };
    const bearing = calculateBearing(center, ne);
    expect(bearing).toBeCloseTo(32.07, 0.1);
  });

  it("should return a bearing of ~146.62 for a point to the southeast", () => {
    const se = { latitude: 49, longitude: 6 };
    const bearing = calculateBearing(center, se);
    expect(bearing).toBeCloseTo(146.62, 0.1);
  });

  it("should return a bearing of ~213.38 for a point to the southwest", () => {
    const sw = { latitude: 49, longitude: 4 };
    const bearing = calculateBearing(center, sw);
    expect(bearing).toBeCloseTo(213.38, 0.1);
  });

  it("should return a bearing of ~327.93 for a point to the northwest", () => {
    const nw = { latitude: 51, longitude: 4 };
    const bearing = calculateBearing(center, nw);
    expect(bearing).toBeCloseTo(327.93, 0.1);
  });
  
  it("should return NaN for identical points", () => {
    const bearing = calculateBearing(center, center);
    expect(Number.isNaN(bearing)).toBe(true);
  });
  
  it("should handle negative coordinates (southern and western hemispheres)", () => {
    const p1 = { latitude: -10, longitude: -20 };
    const p2 = { latitude: -11, longitude: -21 };
    const bearing = calculateBearing(p1, p2);
    expect(typeof bearing).toBe("number");
    expect(bearing).toBeGreaterThanOrEqual(0);
    expect(bearing).toBeLessThan(360);
  });
  
  it("should handle points near the antimeridian", () => {
    const p1 = { latitude: 10, longitude: 179.9 };
    const p2 = { latitude: 10, longitude: -179.9 };
    const bearing = calculateBearing(p1, p2);
    expect(typeof bearing).toBe("number");
    expect(bearing).toBeGreaterThanOrEqual(0);
    expect(bearing).toBeLessThan(360);
  });
  
  it("should handle points near the poles", () => {
    const northPole = { latitude: 89.9999, longitude: 0 };
    const p = { latitude: 89.9998, longitude: 90 };
    const bearing = calculateBearing(northPole, p);
    expect(typeof bearing).toBe("number");
    expect(bearing).toBeGreaterThanOrEqual(0);
    expect(bearing).toBeLessThan(360);
  });
  
  it("should throw or return NaN for invalid input (non-numeric)", () => {
    // @ts-expect-error
    const bearing = calculateBearing({ latitude: "foo", longitude: 0 }, { latitude: 0, longitude: 0 });
    expect(Number.isNaN(bearing)).toBe(true);
  });
});

describe("bearingToDirection", () => {
  it("should return the correct shorthand direction for a given bearing", () => {
    expect(bearingToDirection(0)).toBe("N");
    expect(bearingToDirection(22.4)).toBe("N");
    expect(bearingToDirection(22.5)).toBe("N-E");
    expect(bearingToDirection(45)).toBe("N-E");
    expect(bearingToDirection(67.4)).toBe("N-E");
    expect(bearingToDirection(67.5)).toBe("E");
    expect(bearingToDirection(90)).toBe("E");
    expect(bearingToDirection(112.4)).toBe("E");
    expect(bearingToDirection(112.5)).toBe("S-E");
    expect(bearingToDirection(135)).toBe("S-E");
    expect(bearingToDirection(157.4)).toBe("S-E");
    expect(bearingToDirection(157.5)).toBe("S");
    expect(bearingToDirection(180)).toBe("S");
    expect(bearingToDirection(202.4)).toBe("S");
    expect(bearingToDirection(202.5)).toBe("S-W");
    expect(bearingToDirection(225)).toBe("S-W");
    expect(bearingToDirection(247.4)).toBe("S-W");
    expect(bearingToDirection(247.5)).toBe("W");
    expect(bearingToDirection(270)).toBe("W");
    expect(bearingToDirection(292.4)).toBe("W");
    expect(bearingToDirection(292.5)).toBe("N-W");
    expect(bearingToDirection(315)).toBe("N-W");
    expect(bearingToDirection(337.4)).toBe("N-W");
    expect(bearingToDirection(337.5)).toBe("N");
    expect(bearingToDirection(359)).toBe("N");
  });
  
  it("should handle negative bearings by wrapping to correct direction", () => {
    expect(bearingToDirection(-1)).toBe("N");
    expect(bearingToDirection(-45)).toBe("N-W");
    expect(bearingToDirection(-360)).toBe("N");
  });
  
  it("should handle bearings >= 360 by wrapping to correct direction", () => {
    expect(bearingToDirection(360)).toBe("N");
    expect(bearingToDirection(405)).toBe("N-E");
    expect(bearingToDirection(720)).toBe("N");
  });
  
  it("should return 'N' for NaN or non-numeric input", () => {
    // @ts-expect-error
    expect(bearingToDirection(NaN)).toBe("N");
    // @ts-expect-error
    expect(bearingToDirection("foo")).toBe("N");
  });
});
