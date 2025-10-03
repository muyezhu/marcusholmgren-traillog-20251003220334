interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculates the distance between two geographic coordinates using the Haversine formula.
 *
 * @param point1 - The first coordinate point { latitude, longitude }.
 * @param point2 - The second coordinate point { latitude, longitude }.
 * @returns The distance between the two points in kilometers.
 */
export function calculateDistance(
  point1: Coordinates,
  point2: Coordinates
): number {
  const R = 6371; // Earth's radius in kilometers

  const lat1Rad = toRadians(point1.latitude);
  const lon1Rad = toRadians(point1.longitude);
  const lat2Rad = toRadians(point2.latitude);
  const lon2Rad = toRadians(point2.longitude);

  const dLat = lat2Rad - lat1Rad;
  const dLon = lon2Rad - lon1Rad;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = R * c; // Distance in kilometers
  return distance;
}

/**
 * Helper function to convert degrees to radians.
 * @param degrees - The angle in degrees.
 * @returns The angle in radians.
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Helper function to convert radians to degrees.
 * @param radians - The angle in radians.
 * @returns The angle in degrees.
 */
function toDegrees(radians: number): number {
  return radians * (180 / Math.PI);
}

/**
 * Calculates the initial compass bearing from the first coordinate to the second.
 *
 * @param point1 - The starting coordinate { latitude, longitude }.
 * @param point2 - The destination coordinate { latitude, longitude }.
 * @returns The bearing in degrees, ranging from 0° (inclusive) to 360° (exclusive).
 */
export function calculateBearing(
  point1: Coordinates,
  point2: Coordinates
): number {
  const lat1Rad = toRadians(point1.latitude);
  const lat2Rad = toRadians(point2.latitude);
  const deltaLonRad = toRadians(point2.longitude - point1.longitude);

  const x = Math.sin(deltaLonRad) * Math.cos(lat2Rad);
  const y =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLonRad);

  const initialBearing = Math.atan2(x, y);
  const bearing = (toDegrees(initialBearing) + 360) % 360;

  return bearing;
}

/**
 * Converts a bearing (in degrees) to a shorthand compass direction (e.g. "N", "N-E").
 *
 * @param bearing - The compass bearing in degrees.
 * @returns The shorthand compass direction.
 */
export function bearingToCompassDirection(bearing: number): string {
  const directions = ["N", "N-E", "E", "S-E", "S", "S-W", "W", "N-W"];
  const normalizedBearing = ((bearing % 360) + 360) % 360;
  const index = Math.round(normalizedBearing / 45) % directions.length;

  return directions[index];
}

/**
 * Calculates the total distance of a route defined by an array of waypoints.
 *
 * @param route - An array of coordinate points [{ latitude, longitude }].
 * @returns The total distance of the route in kilometers.
 */
export function calculateTotalRouteDistance(route: Coordinates[]): number {
  // A route with 0 or 1 point has a distance of 0.
  if (route.length < 2) {
    return 0;
  }

  let totalDistance = 0;
  // Iterate from the first point to the second-to-last point.
  for (let i = 0; i < route.length - 1; i++) {
    const point1 = route[i];
    const point2 = route[i + 1];
    totalDistance += calculateDistance(point1, point2);
  }

  return totalDistance;
}
