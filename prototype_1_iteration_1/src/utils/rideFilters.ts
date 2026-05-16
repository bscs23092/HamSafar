import { Ride, User } from "../types";

/** Male users must not see ladies-only rides unless they are the driver. */
export function canViewRide(ride: Ride, user: User): boolean {
  if (!ride.ladiesOnly) {
    return true;
  }
  if (ride.driverId === user.id) {
    return true;
  }
  return user.gender === "female";
}

export function filterRidesForUser(rides: Ride[], user: User): Ride[] {
  return rides.filter((ride) => canViewRide(ride, user));
}
