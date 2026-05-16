import {
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { users as allUsers, vehicles } from "../data/mockData";
import { api, BackendState } from "../services/backend";
import { filterRidesForUser } from "../utils/rideFilters";
import { filterPassengerBrowseRides, validateRideAppearsInPassengerList } from "../utils/rideRules";
import {
  AuthSessionInput,
  AuthStage,
  Booking,
  Conversation,
  Ride,
  RideSearch,
  SafetyState,
  TripDraft,
  User,
  UserMode,
  Vehicle,
} from "../types";

type HamSafarContextValue = BackendState & {
  authStage: AuthStage;
  loading: boolean;
  searchingRides: boolean;
  userMode: UserMode;
  sidebarOpen: boolean;
  activeRideId: string | null;
  selectedSeatIndexes: number[];
  rideResults: Ride[];
  activeSearch: RideSearch | null;
  vehicles: Vehicle[];
  setAuthStage: (stage: AuthStage) => void;
  setUserMode: (mode: UserMode) => void;
  toggleUserMode: () => void;
  openSidebar: () => void;
  closeSidebar: () => void;
  setActiveRideId: (rideId: string | null) => void;
  prepareRideBooking: (rideId: string) => void;
  setSelectedSeatIndexes: (indexes: number[]) => void;
  toggleSeat: (seatIndex: number) => void;
  startSession: (input: AuthSessionInput) => Promise<void>;
  verifyIdentity: (gender: User["gender"]) => Promise<void>;
  logout: () => Promise<void>;
  searchRides: (search: RideSearch) => Promise<void>;
  bookActiveRide: () => Promise<void>;
  postRide: (draft: TripDraft) => Promise<void>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  toggleRouteDeviation: () => Promise<void>;
  completeActiveRide: () => Promise<void>;
  resetPassengerBrowse: () => void;
  getUser: (userId: string) => User | undefined;
  getVehicle: (vehicleId: string) => Vehicle | undefined;
  getRide: (rideId: string) => Ride | undefined;
  currentBookings: Booking[];
  currentConversations: Conversation[];
};

const HamSafarContext = createContext<HamSafarContextValue | null>(null);

const fallbackState: BackendState = {
  token: null,
  currentUser: {
    id: "u-me",
    name: "Ahmed Raza",
    initials: "AR",
    phone: "+92 300 1112233",
    email: "ahmed@itu.edu.pk",
    city: "Lahore",
    gender: "male",
    avatarColor: "#123333",
    rating: 4.9,
    reviewCount: 38,
    trustBadges: ["CNIC Verified", "Phone Confirmed"],
    verified: true,
    reliabilityScore: 96,
    walletBalance: 2840,
  },
  rides: [],
  bookings: [],
  conversations: [],
  safety: {
    etaMin: 17,
    progress: 0.58,
    carPosition: { latitude: 31.4972, longitude: 74.325 },
    routeDeviation: false,
    sharedWith: ["Amna", "Father"],
  },
};

export function HamSafarProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<BackendState>(fallbackState);
  const [authStage, setAuthStage] = useState<AuthStage>("onboarding");
  const [loading, setLoading] = useState(true);
  const [searchingRides, setSearchingRides] = useState(false);
  const [userMode, setUserMode] = useState<UserMode>("passenger");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeRideId, setActiveRideId] = useState<string | null>(null);
  const [selectedSeatIndexes, setSelectedSeatIndexes] = useState<number[]>([]);
  const [rideResults, setRideResults] = useState<Ride[]>([]);
  const [activeSearch, setActiveSearch] = useState<RideSearch | null>(null);

  useEffect(() => {
    let mounted = true;
    api.bootstrap().then((nextState) => {
      if (!mounted) {
        return;
      }
      setState(nextState);
      setRideResults(buildBrowseRides(nextState));
      setAuthStage(nextState.token ? "app" : "onboarding");
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  function buildBrowseRides(nextState: BackendState) {
    const eligibleRides = filterPassengerBrowseRides(
      filterRidesForUser(
        nextState.rides.filter((ride) => ride.driverId !== nextState.currentUser.id),
        nextState.currentUser,
      ),
      nextState.currentUser,
    );
    return filterAlreadyBookedRides(eligibleRides, nextState);
  }

  function filterAlreadyBookedRides(rides: Ride[], nextState: BackendState) {
    const activeBookingRideIds = new Set(
      nextState.bookings
        .filter(
          (booking) =>
            booking.passengerId === nextState.currentUser.id &&
            (booking.status === "upcoming" || booking.status === "live"),
        )
        .map((booking) => booking.rideId),
    );
    return rides.filter((ride) => !activeBookingRideIds.has(ride.id));
  }

  function deriveSeatIndexes(ride: Ride, seatCount: number) {
    return ride.seats
      .map((seat, index) => ({ seat, index }))
      .filter((entry) => entry.seat === "available")
      .slice(0, seatCount)
      .map((entry) => entry.index);
  }

  function resetPassengerBrowse() {
    setActiveSearch(null);
    setSelectedSeatIndexes([]);
    setActiveRideId(null);
    setSearchingRides(false);
    setRideResults(buildBrowseRides(state));
  }

  function toggleUserMode() {
    setUserMode((current) => (current === "passenger" ? "driver" : "passenger"));
  }

  function toggleSeat(seatIndex: number) {
    setSelectedSeatIndexes((current) =>
      current.includes(seatIndex)
        ? current.filter((item) => item !== seatIndex)
        : [...current, seatIndex],
    );
  }

  function prepareRideBooking(rideId: string) {
    setActiveRideId(rideId);
    const ride = state.rides.find((item) => item.id === rideId);
    if (!ride) {
      setSelectedSeatIndexes([]);
      return;
    }
    const requestedSeats = Math.max(activeSearch?.seats ?? 0, 0);
    if (requestedSeats > 0) {
      setSelectedSeatIndexes(deriveSeatIndexes(ride, requestedSeats));
      return;
    }
    setSelectedSeatIndexes([]);
  }

  async function startSession(input: AuthSessionInput) {
    const nextState = await api.startSession(input);
    setState(nextState);
    setAuthStage("verify");
  }

  async function verifyIdentity(gender: User["gender"]) {
    const nextState = await api.verifyIdentity(gender);
    setState(nextState);
    setAuthStage("app");
  }

  async function logout() {
    const nextState = await api.logout();
    setState(nextState);
    setAuthStage("auth");
    setSearchingRides(false);
  }

  async function searchRides(search: RideSearch) {
    const normalized: RideSearch = {
      ...search,
      vehicleTypes: search.vehicleTypes ?? [],
    };
    setSearchingRides(true);
    setActiveSearch(normalized);
    setSelectedSeatIndexes([]);
    setRideResults([]);
    const results = await api.searchRides(normalized);
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 620);
    });
    const visible = filterAlreadyBookedRides(
      filterPassengerBrowseRides(filterRidesForUser(results, state.currentUser), state.currentUser),
      state,
    );
    setRideResults(visible);
    setSearchingRides(false);
  }

  async function bookActiveRide() {
    if (!activeRideId || selectedSeatIndexes.length === 0) {
      return;
    }
    const ride = state.rides.find((item) => item.id === activeRideId);
    if (ride) {
      const check = validateRideAppearsInPassengerList(ride, state.currentUser);
      if (!check.ok) {
        throw new Error(check.reason);
      }
    }
    const nextState = await api.bookRide(activeRideId, selectedSeatIndexes, activeSearch);
    setState(nextState);
    setSelectedSeatIndexes([]);
    setSearchingRides(false);
  }

  async function postRide(draft: TripDraft) {
    const nextState = await api.postRide(draft);
    setState(nextState);
    setActiveSearch(null);
    setSearchingRides(false);
    setRideResults(buildBrowseRides(nextState));
  }

  async function sendMessage(conversationId: string, text: string) {
    const cleaned = text.trim();
    if (!cleaned) {
      return;
    }
    const nextState = await api.sendMessage(conversationId, state.currentUser.id, cleaned);
    setState(nextState);
  }

  async function toggleRouteDeviation() {
    const nextSafety: SafetyState = {
      ...state.safety,
      routeDeviation: !state.safety.routeDeviation,
      etaMin: state.safety.routeDeviation ? 17 : state.safety.etaMin + 8,
      progress: state.safety.routeDeviation ? 0.58 : 0.5,
    };
    const nextState = await api.updateSafety(nextSafety);
    setState(nextState);
  }

  async function completeActiveRide() {
    if (!activeRideId) {
      return;
    }
    const nextState = await api.completeRide(activeRideId, state.currentUser.id);
    setState(nextState);
    setActiveRideId(null);
    setSelectedSeatIndexes([]);
    setActiveSearch(null);
    setSearchingRides(false);
    setRideResults(buildBrowseRides(nextState));
  }

  const currentBookings = state.bookings.filter((booking) => booking.passengerId === state.currentUser.id);
  const currentConversations = state.conversations.filter((conversation) =>
    conversation.participantIds.includes(state.currentUser.id),
  );

  const value = useMemo<HamSafarContextValue>(
    () => ({
      ...state,
      authStage,
      loading,
      searchingRides,
      userMode,
      sidebarOpen,
      activeRideId,
      selectedSeatIndexes,
      rideResults,
      activeSearch,
      vehicles,
      setAuthStage,
      setUserMode,
      toggleUserMode,
      openSidebar: () => setSidebarOpen(true),
      closeSidebar: () => setSidebarOpen(false),
      setActiveRideId,
      prepareRideBooking,
      setSelectedSeatIndexes,
      toggleSeat,
      startSession,
      verifyIdentity,
      logout,
      searchRides,
      bookActiveRide,
      postRide,
      sendMessage,
      toggleRouteDeviation,
      completeActiveRide,
      resetPassengerBrowse,
      getUser: (userId) =>
        [state.currentUser, ...allUsers].find((user) => user.id === userId),
      getVehicle: (vehicleId) => vehicles.find((vehicle) => vehicle.id === vehicleId),
      getRide: (rideId) => state.rides.find((ride) => ride.id === rideId),
      currentBookings,
      currentConversations,
    }),
    [
      activeRideId,
      authStage,
      currentBookings,
      currentConversations,
      loading,
      searchingRides,
      sidebarOpen,
      activeSearch,
      rideResults,
      selectedSeatIndexes,
      state,
      userMode,
    ],
  );

  return <HamSafarContext.Provider value={value}>{children}</HamSafarContext.Provider>;
}

export function useHamSafar() {
  const context = useContext(HamSafarContext);
  if (!context) {
    throw new Error("useHamSafar must be used within HamSafarProvider");
  }
  return context;
}
