export type UserActivity = {
  userId: string;
  lat: number;
  lng: number;
  timestamp: number;
};

const activityStore: UserActivity[] = [];

// Save activity
export function logUserActivity(activity: UserActivity) {
  activityStore.push(activity);

  // Keep only last 7 days
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  while (activityStore.length && activityStore[0].timestamp < cutoff) {
    activityStore.shift();
  }
}

// Query active users
export function getActiveUsers({
  lat,
  lng,
  radiusKm,
  durationMs,
}: {
  lat: number;
  lng: number;
  radiusKm: number;
  durationMs: number;
}) {
  const now = Date.now();
  return activityStore.filter(a => {
    const withinTime = now - a.timestamp <= durationMs;
    const distance = haversine(lat, lng, a.lat, a.lng);
    return withinTime && distance <= radiusKm;
  });
}

// Distance helper
function haversine(lat1:number, lon1:number, lat2:number, lon2:number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
