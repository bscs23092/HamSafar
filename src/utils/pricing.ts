const LOCATION_COORDS: Record<string, { lat: number; lng: number }> = {
  "dha phase 6": { lat: 31.4671, lng: 74.3857 },
  "itu lahore": { lat: 31.5203, lng: 74.2954 },
  "johar town": { lat: 31.4699, lng: 74.2728 },
  "gulberg main blvd": { lat: 31.5157, lng: 74.3431 },
  "gulberg": { lat: 31.5157, lng: 74.3431 },
  "model town": { lat: 31.4714, lng: 74.3152 },
};

function normalize(label: string) {
  return label.trim().toLowerCase();
}

function coordsFor(label: string) {
  const key = normalize(label);
  for (const [name, coord] of Object.entries(LOCATION_COORDS)) {
    if (key.includes(name.split(" ")[0] ?? "") || name.includes(key.split(" ")[0] ?? "")) {
      return coord;
    }
  }
  return { lat: 31.49, lng: 74.33 };
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function estimateRouteDistanceKm(origin: string, destination: string, stops: string[] = []) {
  const points = [origin, ...stops.filter((s) => s.trim().length > 0), destination].filter(Boolean);
  if (points.length < 2) {
    return 12;
  }
  let total = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    total += haversineKm(coordsFor(points[i]), coordsFor(points[i + 1]));
  }
  return Math.max(5, Math.round(total * 10) / 10);
}

export function calculateSuggestedPrice(
  origin: string,
  destination: string,
  seats: number,
  stops: string[] = [],
) {
  const distanceKm = estimateRouteDistanceKm(origin, destination, stops);
  const base = 40;
  const perKm = 3.2;
  const seatFactor = Math.max(1, Math.min(seats, 4));
  const raw = base + distanceKm * perKm * (1 + (seatFactor - 1) * 0.08);
  return Math.round(raw / 5) * 5;
}
