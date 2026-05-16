import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  defaultDraft,
  bookings as seedBookings,
  conversations as seedConversations,
  rides as seedRides,
  safetyState as seedSafety,
  users as seedUsers,
  vehicles,
} from "../data/mockData";
import { AuthSessionInput, Booking, Conversation, Ride, RideSearch, RideStatus, SafetyState, TripDraft, User } from "../types";
import { canViewRide } from "../utils/rideFilters";
import { calculateSuggestedPrice, estimateRouteDistanceKm } from "../utils/pricing";
import { assertPassengerCanBook, validateDriverCanPost } from "../utils/rideRules";
import { assertRideMatchesSearch, normalizeLocationLabel, rideMatchesSearch } from "../utils/routeMatching";

const STORAGE_KEY = "hamsafar.prototype.state.v6";

const defaultSafety = seedSafety;

export type BackendState = {
  token: string | null;
  currentUser: User;
  rides: Ride[];
  bookings: Booking[];
  conversations: Conversation[];
  safety: SafetyState;
};

function delay(ms = 220) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getInitials(fullName: string) {
  const chunks = fullName
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2);
  if (chunks.length === 0) {
    return "HS";
  }
  return chunks.map((chunk) => chunk[0]?.toUpperCase() ?? "").join("");
}

function initialState(): BackendState {
  return {
    token: null,
    currentUser: seedUsers[0],
    rides: seedRides,
    bookings: seedBookings,
    conversations: seedConversations,
    safety: seedSafety,
  };
}

function mergeWithSeedRides(rides: Ride[]) {
  const byId = new Map(rides.map((ride) => [ride.id, ride]));
  for (const seedRide of seedRides) {
    byId.set(seedRide.id, seedRide);
  }
  return Array.from(byId.values());
}

function resolveUser(userId: string, currentUser: User) {
  return [currentUser, ...seedUsers].find((user) => user.id === userId);
}

async function readState(): Promise<BackendState> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return initialState();
  }

  const parsed = JSON.parse(stored) as BackendState;
  return {
    ...parsed,
    rides: mergeWithSeedRides(parsed.rides ?? []),
  };
}

async function writeState(state: BackendState) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

export const api = {
  async bootstrap() {
    await delay(160);
    return readState();
  },

  async startSession(input: AuthSessionInput) {
    await delay(300);
    const state = await readState();
    const fullName = input.fullName.trim();
    const city = input.city.trim();
    const phone = input.phone?.trim();
    const email = input.email?.trim();

    const user = {
      ...state.currentUser,
      name: fullName.length > 0 ? fullName : state.currentUser.name,
      initials: getInitials(fullName.length > 0 ? fullName : state.currentUser.name),
      city: city.length > 0 ? city : state.currentUser.city,
      phone: phone && phone.length > 0 ? phone : state.currentUser.phone,
      email: email && email.length > 0 ? email : state.currentUser.email,
    };
    return writeState({ ...state, currentUser: user, token: "demo-auth-token" });
  },

  async verifyIdentity(gender: User["gender"]) {
    await delay(300);
    const state = await readState();
    const currentUser = {
      ...state.currentUser,
      gender,
      verified: true,
      trustBadges: Array.from(new Set([...state.currentUser.trustBadges, "CNIC Verified"])),
    };
    return writeState({ ...state, currentUser, token: "demo-auth-token" });
  },

  async logout() {
    await delay(160);
    const state = await readState();
    return writeState({ ...state, token: null });
  },

  async searchRides(search: RideSearch) {
    await delay(240);
    const state = await readState();
    const catalogRides = mergeWithSeedRides(state.rides);
    const seats = Math.max(search.seats, 1);
    const filters = new Set(search.filters);
    const dateQuery = search.date.trim().toLowerCase();
    const vehicleTypes = search.vehicleTypes ?? [];
    const normalizedSearch: RideSearch = {
      ...search,
      origin: normalizeLocationLabel(search.origin),
      destination: normalizeLocationLabel(search.destination),
      vehicleTypes,
    };

    return catalogRides.filter((ride) => {
      const availableSeats = ride.seats.filter((seat) => seat === "available").length;
      const driver = resolveUser(ride.driverId, state.currentUser);
      const routeMatch = rideMatchesSearch(ride, normalizedSearch);

      const ladiesFilter = filters.has("Ladies only") ? ride.ladiesOnly : true;
      const verifiedFilter = filters.has("Verified") ? driver?.verified !== false : true;
      const acFilter = filters.has("AC") ? ride.preferences.includes("AC") : true;
      const lowPriceFilter = filters.has("Low price") ? ride.pricePerSeat <= 120 : true;
      const scopeFilter = ride.scope === normalizedSearch.scope;
      const dateFilter =
        dateQuery === "today" || dateQuery === "tomorrow"
          ? ride.date.toLowerCase() === dateQuery
          : true;
      const genderVisible = canViewRide(ride, state.currentUser);

      return (
        availableSeats >= seats
        && routeMatch
        && scopeFilter
        && ladiesFilter
        && verifiedFilter
        && acFilter
        && lowPriceFilter
        && dateFilter
        && genderVisible
        && ride.driverId !== state.currentUser.id
        && ride.status === "upcoming"
      );
    });
  },

  async bookRide(rideId: string, selectedSeats: number[], activeSearch?: RideSearch | null) {

    await delay(350);
    const state = await readState();
    const ride = state.rides.find((item) => item.id === rideId);
    if (!ride) {
      throw new Error("Ride not found");
    }
    if (activeSearch) {
      const normalizedSearch: RideSearch = {
        ...activeSearch,
        origin: normalizeLocationLabel(activeSearch.origin),
        destination: normalizeLocationLabel(activeSearch.destination),
      };
      assertRideMatchesSearch(ride, normalizedSearch);
    }
    assertPassengerCanBook(
      state.currentUser,
      ride,
      selectedSeats,
      activeSearch,
      state.bookings,
    );
    const booking: Booking = {
      id: `b-${Date.now()}`,
      rideId,
      passengerId: state.currentUser.id,
      selectedSeats,
      status: "upcoming",
      paid: false,
    };
    const rides = state.rides.map((ride) =>
      ride.id === rideId
        ? {
            ...ride,
            seats: ride.seats.map((seat, index) =>
              selectedSeats.includes(index) ? "taken" : seat,
            ),
          }
        : ride,
    );
    const driverId = state.rides.find((ride) => ride.id === rideId)?.driverId ?? "u-ahsan";
    const conversation: Conversation = {
      id: `c-${Date.now()}`,
      rideId,
      participantIds: [state.currentUser.id, driverId],
      online: true,
      privacyLocked: false,
      messages: [
        {
          id: `m-${Date.now()}`,
          senderId: state.currentUser.id,
          text: "Booking confirmed. I can coordinate pickup inside HamSafar.",
          sentAt: "Now",
        },
      ],
    };
    return writeState({
      ...state,
      rides,
      bookings: [booking, ...state.bookings],
      conversations: [conversation, ...state.conversations],
    });
  },

  async postRide(draft: TripDraft) {
    await delay(360);
    const state = await readState();
    const postCheck = validateDriverCanPost(state.currentUser, draft);
    if (!postCheck.ok) {
      throw new Error(postCheck.reason);
    }
    const vehicle = vehicles.find((item) => item.id === draft.vehicleId) ?? vehicles[2];
    const cleanedStops = draft.stops.map((s) => s.trim()).filter(Boolean);
    const distanceKm = estimateRouteDistanceKm(draft.origin, draft.destination, cleanedStops);
    const durationMin = Math.round(distanceKm * 1.6);
    const ride: Ride = {
      id: `r-${Date.now()}`,
      driverId: state.currentUser.id,
      vehicleId: vehicle.id,
      scope: draft.scope,
      origin: {
        label: draft.origin,
        city: "Lahore",
        coordinate: { latitude: 31.4671, longitude: 74.3857 },
      },
      destination: {
        label: draft.destination,
        city: "Lahore",
        coordinate: { latitude: 31.5203, longitude: 74.2954 },
      },
      stops: cleanedStops.map((label, index) => ({
        label,
        city: "Lahore",
        coordinate: {
          latitude: 31.48 + index * 0.01,
          longitude: 74.34 - index * 0.01,
        },
      })),
      route: [
        { latitude: 31.4671, longitude: 74.3857 },
        ...cleanedStops.map((_, index) => ({
          latitude: 31.48 + index * 0.01,
          longitude: 74.34 - index * 0.01,
        })),
        { latitude: 31.5203, longitude: 74.2954 },
      ],
      date: draft.date,
      time: draft.time,
      durationMin,
      distanceKm,
      seats: Array.from({ length: vehicle.seats }, (_, index) =>
        index < draft.seats ? "available" : "taken",
      ),
      pricePerSeat: Number(draft.price) || calculateSuggestedPrice(draft.origin, draft.destination, draft.seats, cleanedStops),
      ladiesOnly: draft.ladiesOnly,
      preferences: draft.preferences,
      status: "upcoming",
      requests: [],
    };
    return writeState({ ...state, rides: [ride, ...state.rides] });
  },

  async sendMessage(conversationId: string, senderId: string, text: string) {
    await delay(150);
    const state = await readState();
    const conversations = state.conversations.map((conversation) =>
      conversation.id === conversationId
        ? {
            ...conversation,
            messages: [
              ...conversation.messages,
              { id: `m-${Date.now()}`, senderId, text, sentAt: "Now" },
            ],
          }
        : conversation,
    );
    return writeState({ ...state, conversations });
  },

  async updateSafety(nextSafety: SafetyState) {
    await delay(160);
    const state = await readState();
    return writeState({ ...state, safety: nextSafety });
  },

  async completeRide(rideId: string, passengerId: string) {
    await delay(280);
    const state = await readState();
    const rides = state.rides.map((ride) =>
      ride.id === rideId ? { ...ride, status: "completed" as RideStatus } : ride,
    );
    const bookings = state.bookings.map((booking) =>
      booking.rideId === rideId && booking.passengerId === passengerId
        ? { ...booking, status: "completed" as RideStatus }
        : booking,
    );
    return writeState({
      ...state,
      rides,
      bookings,
      safety: {
        ...defaultSafety,
        etaMin: 0,
        progress: 1,
      },
    });
  },

  defaultDraft,
};
