import { vehicles } from "../data/mockData";
import { Ride, RideSearch, VehicleType } from "../types";

/** Canonical labels used in mock rides; picker must resolve to these for exact matches. */
export const CANONICAL_LOCATIONS = [
  "DHA Phase 6",
  "ITU Lahore",
  "Johar Town",
  "Gulberg Main Blvd",
  "Model Town",
] as const;

export function normalizeLocationLabel(label: string) {
  const trimmed = label.trim().toLowerCase();
  const canonical = CANONICAL_LOCATIONS.find((item) => item.toLowerCase() === trimmed);
  if (canonical) {
    return canonical;
  }
  const fuzzy = CANONICAL_LOCATIONS.find(
    (item) =>
      trimmed.includes(item.toLowerCase().split(" ")[0] ?? "") ||
      item.toLowerCase().includes(trimmed.split(" ")[0] ?? ""),
  );
  return fuzzy ?? label.trim();
}

export function locationsMatch(a: string, b: string) {
  return normalizeLocationLabel(a) === normalizeLocationLabel(b);
}

export function getVehicleTypeForRide(ride: Ride): VehicleType | undefined {
  return vehicles.find((vehicle) => vehicle.id === ride.vehicleId)?.type;
}

export function rideMatchesRoute(ride: Ride, origin: string, destination: string) {
  return (
    locationsMatch(ride.origin.label, origin) && locationsMatch(ride.destination.label, destination)
  );
}

export function rideMatchesVehicleTypes(ride: Ride, vehicleTypes?: VehicleType[]) {
  if (!vehicleTypes || vehicleTypes.length === 0) {
    return true;
  }
  const type = getVehicleTypeForRide(ride);
  return type ? vehicleTypes.includes(type) : false;
}

export function rideMatchesSearch(ride: Ride, search: RideSearch) {
  if (!rideMatchesRoute(ride, search.origin, search.destination)) {
    return false;
  }
  if (!rideMatchesVehicleTypes(ride, search.vehicleTypes)) {
    return false;
  }
  return true;
}

export function assertRideMatchesSearch(ride: Ride, search: RideSearch) {
  if (!rideMatchesSearch(ride, search)) {
    const type = getVehicleTypeForRide(ride);
    throw new Error(
      `Ride ${ride.id} does not match search (${search.origin} to ${search.destination}, types: ${search.vehicleTypes.join(", ") || "any"}). Got ${ride.origin.label} to ${ride.destination.label}, type ${type ?? "unknown"}.`,
    );
  }
}
