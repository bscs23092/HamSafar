import { useNavigation } from "@react-navigation/native";
import { BatteryCharging, Briefcase, MessageCircle, Music, Phone, Snowflake } from "lucide-react-native";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { MapCard } from "../components/MapCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { RatingStars } from "../components/RatingStars";
import { RouteTimeline } from "../components/RouteTimeline";
import { SeatSelector } from "../components/SeatSelector";
import { SectionHeader } from "../components/SectionHeader";
import { VehicleIcon } from "../components/VehicleIcon";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { isOwnRide, validatePassengerCanBook } from "../utils/rideRules";
import { rideMatchesSearch } from "../utils/routeMatching";

const amenityIcons = {
  AC: Snowflake,
  Music,
  Charging: BatteryCharging,
  Luggage: Briefcase,
};

export function BookingDetailScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const {
    activeRideId,
    selectedSeatIndexes,
    toggleSeat,
    getRide,
    getUser,
    getVehicle,
    bookActiveRide,
    activeSearch,
    currentUser,
    currentBookings,
  } = useHamSafar();
  const ride = activeRideId ? getRide(activeRideId) : undefined;
  const driver = ride ? getUser(ride.driverId) : undefined;
  const vehicle = ride ? getVehicle(ride.vehicleId) : undefined;

  if (!ride || !driver || !vehicle) {
    return (
      <AppScreen>
        <InfoCard>
          <SectionHeader title="Ride unavailable" subtitle="Go back and choose another route." />
        </InfoCard>
      </AppScreen>
    );
  }

  const selectedRide = ride;
  const ownRide = isOwnRide(selectedRide, currentUser);
  const bookingCheck = validatePassengerCanBook(
    currentUser,
    selectedRide,
    selectedSeatIndexes,
    activeSearch,
    currentBookings,
  );
  const searchMismatch = activeSearch ? !rideMatchesSearch(selectedRide, activeSearch) : false;
  const searchLockedSeats =
    !!activeSearch &&
    !searchMismatch &&
    selectedSeatIndexes.length > 0 &&
    selectedSeatIndexes.length === activeSearch.seats;
  const cannotBook = ownRide || !bookingCheck.ok || searchMismatch;

  async function confirm() {
    if (ownRide) {
      Alert.alert("Cannot book", "This is your own posted ride. You cannot book it as a passenger.");
      return;
    }
    if (!bookingCheck.ok) {
      Alert.alert("Cannot book", bookingCheck.reason);
      return;
    }
    if (activeSearch && !rideMatchesSearch(selectedRide, activeSearch)) {
      Alert.alert(
        "Ride does not match your search",
        `This trip is ${selectedRide.origin.label} to ${selectedRide.destination.label}. Your search was ${activeSearch.origin} to ${activeSearch.destination} (${activeSearch.vehicleTypes.join(", ")}).`,
      );
      return;
    }
    try {
      await bookActiveRide();
      navigation.navigate("LiveTrip");
    } catch (error) {
      Alert.alert("Booking failed", error instanceof Error ? error.message : "Could not confirm booking.");
    }
  }

  return (
    <AppScreen>
      <View style={styles.mapHeader}>
        <MapCard route={ride.route} height={180} vehicleType={vehicle.type} />
        <View style={styles.carOnMap}>
          <VehicleIcon type={vehicle.type} size={96} />
        </View>
      </View>

      <InfoCard>
        <View style={styles.driverRow}>
          <View style={[styles.avatar, { borderColor: theme.colors.primary, backgroundColor: driver.avatarColor }]}>
            <Text style={[styles.initials, { color: "#ffffff", fontFamily: theme.fonts.heading }]}>
              {driver.initials}
            </Text>
          </View>
          <View style={styles.driverCopy}>
            <Text style={[styles.name, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
              {driver.name}
            </Text>
            <View style={styles.ratingRow}>
              <RatingStars rating={driver.rating} />
              <Text style={[styles.meta, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                {driver.rating.toFixed(1)} | shield verified
              </Text>
            </View>
          </View>
          <IconButton onPress={() => navigation.navigate("DriverProfile")}>
            <MessageCircle size={19} color={theme.colors.primary} />
          </IconButton>
        </View>
      </InfoCard>

      <InfoCard>
        <RouteTimeline
          origin={ride.origin.label}
          destination={ride.destination.label}
          distanceLabel={`${ride.distanceKm} km | ${ride.durationMin} min`}
        />
      </InfoCard>

      <View style={styles.amenities}>
        {vehicle.amenities.map((amenity) => {
          const Icon = amenityIcons[amenity as keyof typeof amenityIcons] ?? Snowflake;
          return <Pill key={amenity} label={amenity} icon={<Icon size={14} color={theme.colors.primary} />} />;
        })}
      </View>

      {cannotBook ? (
        <View style={[styles.warn, { borderColor: theme.colors.charcoal, backgroundColor: theme.colors.surfaceRaised }]}>
          <Text style={[styles.warnText, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            {ownRide
              ? "You posted this ride as the driver. Choose another driver's trip to book as passenger."
              : !bookingCheck.ok
                ? bookingCheck.reason
                : "This ride does not match your current search. Go back and pick a ride from your search results."}
          </Text>
        </View>
      ) : null}

      <InfoCard>
        <SectionHeader
          title={searchLockedSeats ? "Seats reserved from search" : "Choose seats"}
          subtitle={
            searchLockedSeats
              ? `HamSafar pre-selected ${selectedSeatIndexes.length} seat${selectedSeatIndexes.length > 1 ? "s" : ""} from your search.`
              : "Select one or more open seats."
          }
        />
        <SeatSelector
          seats={ride.seats}
          selected={selectedSeatIndexes}
          onToggle={toggleSeat}
          disabled={searchLockedSeats}
        />
        <Text style={[styles.selectionHint, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
          {searchLockedSeats
            ? `${selectedSeatIndexes.length} seat${selectedSeatIndexes.length > 1 ? "s are" : " is"} locked in from your search. Confirm booking to continue.`
            : selectedSeatIndexes.length > 0
              ? `${selectedSeatIndexes.length} seat${selectedSeatIndexes.length > 1 ? "s" : ""} selected`
              : "Tap any outlined seat to confirm your selection."}
        </Text>
      </InfoCard>

      <InfoCard>
        <View style={styles.priceRow}>
          <Text style={[styles.priceLabel, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
            Price per seat
          </Text>
          <Text style={[styles.price, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
            Rs {ride.pricePerSeat}
          </Text>
        </View>
        <PrimaryButton
          label="Confirm booking"
          disabled={selectedSeatIndexes.length === 0 || cannotBook}
          onPress={confirm}
        />
        <View style={styles.actions}>
          <PrimaryButton
            label="Message"
            variant="ghost"
            onPress={() => navigation.navigate("MainTabs", { screen: "Chat" })}
            icon={<MessageCircle size={17} color={theme.colors.white} />}
          />
          <PrimaryButton
            label="Call"
            variant="ghost"
            onPress={() => navigation.navigate("DemoCall", { contactName: driver.name, contextLabel: `Ride ${ride.time}` })}
            icon={<Phone size={17} color={theme.colors.white} />}
          />
        </View>
      </InfoCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  mapHeader: {
    marginHorizontal: -16,
    marginTop: -12,
    position: "relative",
  },
  carOnMap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 66,
    alignItems: "center",
  },
  driverRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 16,
  },
  driverCopy: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 18,
  },
  ratingRow: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
  },
  meta: {
    fontSize: 12,
  },
  amenities: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: {
    fontSize: 15,
  },
  price: {
    fontSize: 22,
  },
  selectionHint: {
    fontSize: 12,
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  warn: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  warnText: {
    fontSize: 12,
    lineHeight: 18,
  },
});
