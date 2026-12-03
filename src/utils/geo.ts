/** Great-circle distance in kilometres between two lat/lng points. */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Most points a single map round can earn. */
export const MAP_MAX_POINTS = 500;

/** A pin within this distance counts as a win (keeps the streak going). */
export const MAP_WIN_KM = 500;

/**
 * Points for a pin `km` away from the battle. Full marks inside 25 km, then a
 * smooth decay: about 340 at 500 km, 120 at 2,000 km, near zero past 8,000 km.
 */
export function mapPoints(km: number): number {
  if (km <= 25) return MAP_MAX_POINTS;
  return Math.round(MAP_MAX_POINTS * Math.exp(-(km - 25) / 1300));
}

/** "35 km", "1,240 km": distances for display. */
export function formatKm(km: number): string {
  return `${Math.round(km).toLocaleString('en-US')} km`;
}
