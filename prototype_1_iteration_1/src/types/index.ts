export type AuthStage = "onboarding" | "auth" | "verify" | "app";
export type UserMode = "passenger" | "driver";
export type ThemeMode = "dark" | "light";
export type UserGender = "male" | "female" | "prefer_not_to_say";
export type GenderPreference = "any" | "female_only" | "male_only";
export type RideStatus = "upcoming" | "live" | "completed" | "cancelled";
export type SeatState = "available" | "taken" | "selected";
export type VehicleType = "sedan" | "hatchback" | "suv" | "bike" | "rickshaw" | "van";
export type RideScope = "campus" | "city" | "intercity";

export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type User = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email?: string;
  city: string;
  gender: UserGender;
  avatarColor: string;
  rating: number;
  reviewCount: number;
  trustBadges: string[];
  verified: boolean;
  reliabilityScore: number;
  walletBalance: number;
};

export type Vehicle = {
  id: string;
  ownerId: string;
  type: VehicleType;
  make: string;
  model: string;
  year: number;
  color: string;
  plate: string;
  seats: number;
  amenities: string[];
};

export type RoutePoint = {
  label: string;
  city: string;
  coordinate: Coordinate;
};

export type Ride = {
  id: string;
  driverId: string;
  vehicleId: string;
  scope: RideScope;
  origin: RoutePoint;
  destination: RoutePoint;
  stops: RoutePoint[];
  route: Coordinate[];
  date: string;
  time: string;
  durationMin: number;
  distanceKm: number;
  seats: SeatState[];
  pricePerSeat: number;
  ladiesOnly: boolean;
  preferences: string[];
  status: RideStatus;
  requests: string[];
};

export type Booking = {
  id: string;
  rideId: string;
  passengerId: string;
  selectedSeats: number[];
  status: RideStatus;
  paid: boolean;
};

export type ChatMessage = {
  id: string;
  senderId: string;
  text: string;
  sentAt: string;
};

export type Conversation = {
  id: string;
  rideId: string;
  participantIds: string[];
  messages: ChatMessage[];
  online: boolean;
  privacyLocked: boolean;
};

export type TripDraft = {
  origin: string;
  destination: string;
  stops: string[];
  scope: RideScope;
  date: string;
  time: string;
  seats: number;
  vehicleId: string;
  price: string;
  preferences: string[];
  ladiesOnly: boolean;
};

export type SafetyState = {
  etaMin: number;
  progress: number;
  carPosition: Coordinate;
  routeDeviation: boolean;
  sharedWith: string[];
};

export type RideSearch = {
  origin: string;
  destination: string;
  scope: RideScope;
  date: string;
  seats: number;
  filters: string[];
  vehicleTypes: VehicleType[];
};

export type AuthSessionInput = {
  fullName: string;
  city: string;
  phone?: string;
  email?: string;
};
