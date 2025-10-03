import { describe, it, expect } from "vitest";
import { 
  calculateDistance, 
  calculateTotalRouteDistance,
  calculateBearing,
  bearingToCompass8,
  bearingToCompass16,
  getCompassDirection
} from "./geolocation";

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

describe("calculateBearing", () => {
  it("should calculate bearing from point A to point B", () => {
    const pointA = { latitude: 40.7128, longitude: -74.0060 }; // New York
    const pointB = { latitude: 51.5074, longitude: -0.1278 };  // London
    
    // New York to London should be roughly Northeast (51 degrees)
    const bearing = calculateBearing(pointA, pointB);
    expect(bearing).toBeCloseTo(51.2, 0.5);
  });

  it("should return 0 degrees for due North", () => {
    const pointA = { latitude: 0, longitude: 0 };
    const pointB = { latitude: 10, longitude: 0 };
    
    const bearing = calculateBearing(pointA, pointB);
    expect(bearing).toBeCloseTo(0, 0.1);
  });

  it("should return 90 degrees for due East", () => {
    const pointA = { latitude: 0, longitude: 0 };
    const pointB = { latitude: 0, longitude: 10 };
    
    const bearing = calculateBearing(pointA, pointB);
    expect(bearing).toBeCloseTo(90, 0.1);
  });

  it("should return 180 degrees for due South", () => {
    const pointA = { latitude: 10, longitude: 0 };
    const pointB = { latitude: 0, longitude: 0 };
    
    const bearing = calculateBearing(pointA, pointB);
    expect(bearing).toBeCloseTo(180, 0.1);
  });

  it("should return 270 degrees for due West", () => {
    const pointA = { latitude: 0, longitude: 10 };
    const pointB = { latitude: 0, longitude: 0 };
    
    const bearing = calculateBearing(pointA, pointB);
    expect(bearing).toBeCloseTo(270, 0.1);
  });
});

describe("bearingToCompass8", () => {
  it("should convert bearings to 8-point compass directions", () => {
    expect(bearingToCompass8(0)).toBe("N");
    expect(bearingToCompass8(22.5)).toBe("NE");    // Exactly between N and NE, rounds to NE
    expect(bearingToCompass8(22.4)).toBe("N");     // Just before 22.5, rounds to N
    expect(bearingToCompass8(45)).toBe("NE");
    expect(bearingToCompass8(67.5)).toBe("E");     // Exactly between NE and E, rounds to E
    expect(bearingToCompass8(90)).toBe("E");
    expect(bearingToCompass8(135)).toBe("SE");
    expect(bearingToCompass8(180)).toBe("S");
    expect(bearingToCompass8(225)).toBe("SW");
    expect(bearingToCompass8(270)).toBe("W");
    expect(bearingToCompass8(315)).toBe("NW");
    expect(bearingToCompass8(337.5)).toBe("N");    // Exactly between NW and N, rounds to N
    expect(bearingToCompass8(360)).toBe("N");
  });
});

describe("bearingToCompass16", () => {
  it("should convert bearings to 16-point compass directions", () => {
    expect(bearingToCompass16(0)).toBe("N");
    expect(bearingToCompass16(11.25)).toBe("NNE");   // Exactly between N and NNE, rounds to NNE
    expect(bearingToCompass16(11.24)).toBe("N");     // Just before 11.25, rounds to N
    expect(bearingToCompass16(22.5)).toBe("NNE");
    expect(bearingToCompass16(33.75)).toBe("NE");    // Exactly between NNE and NE, rounds to NE
    expect(bearingToCompass16(45)).toBe("NE");
    expect(bearingToCompass16(67.5)).toBe("ENE");
    expect(bearingToCompass16(90)).toBe("E");
    expect(bearingToCompass16(112.5)).toBe("ESE");
    expect(bearingToCompass16(135)).toBe("SE");
    expect(bearingToCompass16(157.5)).toBe("SSE");
    expect(bearingToCompass16(180)).toBe("S");
    expect(bearingToCompass16(202.5)).toBe("SSW");
    expect(bearingToCompass16(225)).toBe("SW");
    expect(bearingToCompass16(247.5)).toBe("WSW");
    expect(bearingToCompass16(270)).toBe("W");
    expect(bearingToCompass16(292.5)).toBe("WNW");
    expect(bearingToCompass16(315)).toBe("NW");
    expect(bearingToCompass16(337.5)).toBe("NNW");
    expect(bearingToCompass16(348.75)).toBe("N");    // Close to N
    expect(bearingToCompass16(360)).toBe("N");
  });
});

describe("getCompassDirection", () => {
  const sanFrancisco = { latitude: 37.7749, longitude: -122.4194 };
  const losAngeles = { latitude: 34.0522, longitude: -118.2437 };
  const seattle = { latitude: 47.6062, longitude: -122.3321 };
  const miami = { latitude: 25.7617, longitude: -80.1918 };

  it("should return bearing and 8-point compass direction by default", () => {
    const result = getCompassDirection(sanFrancisco, losAngeles);
    
    expect(result.bearing).toBeCloseTo(136.5, 1); // Southeast
    expect(result.direction).toBe("SE");
  });

  it("should return bearing and 16-point compass direction when specified", () => {
    const result = getCompassDirection(sanFrancisco, losAngeles, 16);
    
    expect(result.bearing).toBeCloseTo(136.5, 1);
    expect(result.direction).toBe("SE");
  });

  it("should handle different city pairs correctly", () => {
    // San Francisco to Seattle (North)
    const sfToSeattle = getCompassDirection(sanFrancisco, seattle);
    expect(sfToSeattle.direction).toBe("N");

    // San Francisco to Miami (East/Southeast)
    const sfToMiami = getCompassDirection(sanFrancisco, miami);
    expect(sfToMiami.direction).toBe("E");

    // Miami to San Francisco (Northwest)
    const miamiToSf = getCompassDirection(miami, sanFrancisco);
    expect(miamiToSf.direction).toBe("NW");

    // Los Angeles to Seattle (North)
    const laToSeattle = getCompassDirection(losAngeles, seattle);
    expect(laToSeattle.direction).toBe("N");
  });

  it("should provide more precise directions with 16-point compass", () => {
    const result16 = getCompassDirection(sanFrancisco, losAngeles, 16);
    const result8 = getCompassDirection(sanFrancisco, losAngeles, 8);
    
    // Both should have the same bearing
    expect(result16.bearing).toBeCloseTo(result8.bearing, 0.1);
    
    // 16-point may provide more specific direction
    expect(result16.direction).toBe("SE");
    expect(result8.direction).toBe("SE");
  });
});
