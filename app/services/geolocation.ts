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
 * Calculates the compass bearing (initial bearing) from point1 to point2.
 * 
 * @param point1 - The starting coordinate point { latitude, longitude }.
 * @param point2 - The destination coordinate point { latitude, longitude }.
 * @returns The bearing in degrees (0-360), where 0/360 is North, 90 is East, 180 is South, 270 is West.
 */
export function calculateBearing(
  point1: Coordinates,
  point2: Coordinates
): number {
  const lat1Rad = toRadians(point1.latitude);
  const lat2Rad = toRadians(point2.latitude);
  const deltaLonRad = toRadians(point2.longitude - point1.longitude);

  const x = Math.sin(deltaLonRad) * Math.cos(lat2Rad);
  const y = Math.cos(lat1Rad) * Math.sin(lat2Rad) -
            Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLonRad);

  const bearingRad = Math.atan2(x, y);
  const bearingDeg = toDegrees(bearingRad);

  // Normalize to 0-360 range
  return (bearingDeg + 360) % 360;
}

/**
 * Converts a bearing in degrees to an 8-point compass direction.
 * 
 * @param bearing - The bearing in degrees (0-360).
 * @returns The compass direction as a string (N, NE, E, SE, S, SW, W, NW).
 */
export function bearingToCompass8(bearing: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(bearing / 45) % 8;
  return directions[index];
}

/**
 * Converts a bearing in degrees to a 16-point compass direction.
 * 
 * @param bearing - The bearing in degrees (0-360).
 * @returns The compass direction as a string (N, NNE, NE, ENE, E, ESE, SE, SSE, S, SSW, SW, WSW, W, WNW, NW, NNW).
 */
export function bearingToCompass16(bearing: number): string {
  const directions = [
    'N', 'NNE', 'NE', 'ENE',
    'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW',
    'W', 'WNW', 'NW', 'NNW'
  ];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index];
}

/**
 * Calculates the compass direction from point1 to point2.
 * This is a convenience function that combines calculateBearing with compass conversion.
 * 
 * @param point1 - The starting coordinate point { latitude, longitude }.
 * @param point2 - The destination coordinate point { latitude, longitude }.
 * @param precision - The precision of the compass direction: 8 for 8-point (N, NE, E, etc.) or 16 for 16-point (N, NNE, NE, etc.). Defaults to 8.
 * @returns An object containing the bearing in degrees and the compass direction string.
 */
export function getCompassDirection(
  point1: Coordinates,
  point2: Coordinates,
  precision: 8 | 16 = 8
): { bearing: number; direction: string } {
  const bearing = calculateBearing(point1, point2);
  const direction = precision === 16 
    ? bearingToCompass16(bearing)
    : bearingToCompass8(bearing);
  
  return { bearing, direction };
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
