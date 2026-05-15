import { vehicles } from "../data/mockData";
import { Booking, Ride, RideSearch, TripDraft, User } from "../types";
import { canViewRide } from "./rideFilters";
import { getVehicleTypeForRide, rideMatchesSearch } from "./routeMatching";

export type RideRuleResult = { ok: true } | { ok: false; reason: string };

export function isOwnRide(ride: Ride, user: User) {
  return ride.driverId === user.id;
}

export function countAvailableSeats(ride: Ride) {
  return ride.seats.filter((seat) => seat === "available").length;
}

export function validateSeatSelection(ride: Ride, selectedSeatIndexes: number[]): RideRuleResult {
  if (selectedSeatIndexes.length === 0) {
    return { ok: false, reason: "Select at least one seat." };
  }
  const duplicates = new Set(selectedSeatIndexes);
  if (duplicates.size !== selectedSeatIndexes.length) {
    return { ok: false, reason: "Duplicate seat selection." };
  }
  for (const index of selectedSeatIndexes) {
    if (index < 0 || index >= ride.seats.length) {
      return { ok: false, reason: "Invalid seat selection." };
    }
    if (ride.seats[index] !== "available") {
      return { ok: false, reason: "One or more seats are no longer available." };
    }
  }
  return { ok: true };
}

export function validatePassengerCanBook(
  user: User,
  ride: Ride,
  selectedSeatIndexes: number[],
  activeSearch?: RideSearch | null,
  existingBookings: Booking[] = [],
): RideRuleResult {
  if (isOwnRide(ride, user)) {
    return { ok: false, reason: "You cannot book a ride you posted as the driver." };
  }

  if (ride.status !== "upcoming") {
    return { ok: false, reason: "This ride is no longer open for booking." };
  }

  if (!canViewRide(ride, user)) {
    return { ok: false, reason: "This ride is not available for your profile." };
  }

  if (ride.ladiesOnly && user.gender === "male") {
    return { ok: false, reason: "Ladies-only rides are for female passengers." };
  }

  const seatCheck = validateSeatSelection(ride, selectedSeatIndexes);
  if (!seatCheck.ok) {
    return seatCheck;
  }

  const alreadyBooked = existingBookings.some(
    (booking) =>
      booking.rideId === ride.id &&
      booking.passengerId === user.id &&
      (booking.status === "upcoming" || booking.status === "live"),
  );
  if (alreadyBooked) {
    return { ok: false, reason: "You already have an active booking on this ride." };
  }

  if (activeSearch && !rideMatchesSearch(ride, activeSearch)) {
    return {
      ok: false,
      reason: "This ride does not match your current route and vehicle search.",
    };
  }

  return { ok: true };
}

export function validateRideAppearsInPassengerList(ride: Ride, user: User): RideRuleResult {
  if (isOwnRide(ride, user)) {
    return { ok: false, reason: "Your own posted rides cannot be booked as a passenger." };
  }
  if (ride.status !== "upcoming") {
    return { ok: false, reason: "Ride is not available." };
  }
  if (countAvailableSeats(ride) === 0) {
    return { ok: false, reason: "No seats available." };
  }
  if (!canViewRide(ride, user)) {
    return { ok: false, reason: "Ride not visible for your profile." };
  }
  return { ok: true };
}

export function validateDriverCanPost(user: User, draft: TripDraft): RideRuleResult {
  if (!user.verified) {
    return { ok: false, reason: "Verify your account before posting a ride." };
  }
  if (!draft.origin.trim() || !draft.destination.trim()) {
    return { ok: false, reason: "Origin and destination are required." };
  }
  if (draft.origin.trim().toLowerCase() === draft.destination.trim().toLowerCase()) {
    return { ok: false, reason: "Origin and destination must be different." };
  }
  if (draft.ladiesOnly && user.gender === "male") {
    return { ok: false, reason: "Only female drivers can post ladies-only rides." };
  }
  const vehicle = vehicles.find((item) => item.id === draft.vehicleId);
  if (!vehicle) {
    return { ok: false, reason: "Select a valid vehicle." };
  }
  if (vehicle.ownerId !== user.id) {
    return { ok: false, reason: "You can only post rides with your registered vehicle." };
  }
  if (draft.seats < 1 || draft.seats > vehicle.seats) {
    return { ok: false, reason: `Seat count must be between 1 and ${vehicle.seats}.` };
  }
  return { ok: true };
}

export function filterPassengerBrowseRides(rides: Ride[], user: User) {
  return rides.filter((ride) => validateRideAppearsInPassengerList(ride, user).ok);
}

export function assertPassengerCanBook(
  user: User,
  ride: Ride,
  selectedSeatIndexes: number[],
  activeSearch?: RideSearch | null,
  existingBookings: Booking[] = [],
) {
  const result = validatePassengerCanBook(user, ride, selectedSeatIndexes, activeSearch, existingBookings);
  if (!result.ok) {
    throw new Error(result.reason);
  }
}
