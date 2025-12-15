export function computeFeedScore({
  distanceKm,
  createdAt,
  sameLocation,
}: {
  distanceKm: number | null;
  createdAt: string;
  sameLocation: boolean;
}) {
  let score = 0;

  // 📍 Distance score
  if (distanceKm === null) score += 10;
  else if (distanceKm <= 1) score += 100;
  else if (distanceKm <= 5) score += 80;
  else if (distanceKm <= 20) score += 50;
  else if (distanceKm <= 50) score += 30;
  else score += 10;

  // 🕒 Recency boost
  const hoursAgo =
    (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60);

  if (hoursAgo <= 1) score += 40;
  else if (hoursAgo <= 6) score += 30;
  else if (hoursAgo <= 24) score += 20;
  else if (hoursAgo <= 72) score += 10;

  // 📌 Same location bonus
  if (sameLocation) score += 30;

  return score;
}
