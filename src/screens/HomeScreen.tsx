import { useEffect, useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Calendar, Clock, Filter, MapPin, ShieldCheck } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { MapCard } from "../components/MapCard";
import { Pill } from "../components/Pill";
import { RideCard } from "../components/RideCard";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { canViewRide, filterRidesForUser } from "../utils/rideFilters";
import { filterPassengerBrowseRides, isOwnRide } from "../utils/rideRules";

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { currentUser, rideResults, rides, activeSearch, getUser, getVehicle, setActiveRideId } = useHamSafar();
  const [activeDate, setActiveDate] = useState<"Today" | "Tomorrow">("Today");
  const [activeTime, setActiveTime] = useState<string | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [ladiesOnly, setLadiesOnly] = useState(false);

  const isFemale = currentUser.gender === "female";
  const browseableRides = useMemo(
    () =>
      filterPassengerBrowseRides(
        filterRidesForUser(
          rides.filter((ride) => !isOwnRide(ride, currentUser)),
          currentUser,
        ),
        currentUser,
      ),
    [rides, currentUser],
  );
  const homeRides = activeSearch ? rideResults : browseableRides;

  useEffect(() => {
    if (activeSearch?.date === "Today" || activeSearch?.date === "Tomorrow") {
      setActiveDate(activeSearch.date);
      setActiveTime(null);
    }
  }, [activeSearch]);

  const timeOptions = useMemo(() => {
    const unique = Array.from(new Set(homeRides.map((ride) => ride.time)));
    return unique.slice(0, 4);
  }, [homeRides]);

  const filteredRides = useMemo(() => {
    return homeRides.filter((ride) => {
      const availableSeats = ride.seats.filter((seat) => seat === "available").length;
      if (availableSeats === 0) {
        return false;
      }

      const driver = getUser(ride.driverId);
      const ladiesMatch = ladiesOnly ? ride.ladiesOnly : true;
      const verifiedMatch = verifiedOnly ? !!driver?.verified : true;
      const genderMatch = canViewRide(ride, currentUser);

      if (activeSearch) {
        return ladiesMatch && verifiedMatch && genderMatch;
      }

      const dateMatch = ride.date === activeDate;
      const timeMatch = activeTime ? ride.time === activeTime : true;
      return dateMatch && timeMatch && ladiesMatch && verifiedMatch && genderMatch;
    });
  }, [activeDate, activeTime, activeSearch, currentUser, getUser, homeRides, ladiesOnly, verifiedOnly]);

  const visibleRide = filteredRides[0] ?? homeRides[0] ?? rides[0];
  const visibleRoute = visibleRide?.route ?? [];

  const bookLabel = activeSearch
    ? `${activeSearch.origin} → ${activeSearch.destination} · ${activeSearch.vehicleTypes.map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(", ")}`
    : "Choose route, date, and vehicle type";

  return (
    <AppScreen>
      <View style={[styles.identityBar, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
        <View style={styles.identityCopy}>
          <Text style={[styles.userName, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
            {currentUser.name}
          </Text>
          <View style={[styles.passengerBadge, { backgroundColor: theme.colors.primary }]}>
            <Text style={[styles.passengerBadgeText, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
              PASSENGER
            </Text>
          </View>
        </View>
        <IconButton onPress={() => navigation.navigate("SearchSheet")}>
          <Filter size={20} color={theme.colors.primary} />
        </IconButton>
      </View>

      <View style={styles.mapWrap}>
        <MapCard route={visibleRoute} height={260} dashed vehicleType={visibleRide ? getVehicle(visibleRide.vehicleId)?.type : undefined} />
        <Pressable
          onPress={() => navigation.navigate("SearchSheet")}
          style={[styles.searchPill, { backgroundColor: theme.colors.surface, borderColor: theme.colors.primary }]}
        >
          <MapPin size={19} color={theme.colors.primary} />
          <View style={styles.searchCopy}>
            <Text style={[styles.searchTitle, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
              Book a ride
            </Text>
            <Text style={[styles.searchSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]} numberOfLines={2}>
              {bookLabel}
            </Text>
          </View>
        </Pressable>
      </View>

      <View style={[styles.sheet, { backgroundColor: theme.colors.background }]}>
        {activeSearch ? (
          <Text style={[styles.searchHint, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            {filteredRides.length} ride{filteredRides.length === 1 ? "" : "s"} for {activeSearch.origin} →{" "}
            {activeSearch.destination} ({activeSearch.vehicleTypes.join(", ") || "any vehicle"}) · {activeSearch.date}
          </Text>
        ) : null}

        {!activeSearch ? (
          <View style={styles.chips}>
            <Pill
              label="Today"
              active={activeDate === "Today"}
              onPress={() => setActiveDate("Today")}
              icon={<Calendar size={14} color={activeDate === "Today" ? theme.colors.white : theme.colors.primary} />}
            />
            <Pill
              label="Tomorrow"
              active={activeDate === "Tomorrow"}
              onPress={() => setActiveDate("Tomorrow")}
              icon={<Calendar size={14} color={activeDate === "Tomorrow" ? theme.colors.white : theme.colors.primary} />}
            />
            {timeOptions.map((time) => (
              <Pill
                key={time}
                label={time}
                active={activeTime === time}
                onPress={() => setActiveTime((current) => (current === time ? null : time))}
                icon={<Clock size={14} color={activeTime === time ? theme.colors.white : theme.colors.primary} />}
              />
            ))}
            <Pill
              label="Verified"
              active={verifiedOnly}
              onPress={() => setVerifiedOnly((current) => !current)}
              icon={<ShieldCheck size={14} color={verifiedOnly ? theme.colors.white : theme.colors.primary} />}
            />
            {isFemale ? (
              <Pill label="Ladies only" active={ladiesOnly} onPress={() => setLadiesOnly((current) => !current)} />
            ) : null}
          </View>
        ) : (
          <View style={styles.chips}>
            <Pill
              label="Verified"
              active={verifiedOnly}
              onPress={() => setVerifiedOnly((current) => !current)}
              icon={<ShieldCheck size={14} color={verifiedOnly ? theme.colors.white : theme.colors.primary} />}
            />
            {isFemale ? (
              <Pill label="Ladies only" active={ladiesOnly} onPress={() => setLadiesOnly((current) => !current)} />
            ) : null}
          </View>
        )}

        <SectionHeader
          title={activeSearch ? "Matching rides" : "Available rides"}
          subtitle={activeSearch ? "From drivers on your exact route and vehicle." : "Search to filter by route and vehicle type."}
        />
        <View style={styles.cards}>
          {filteredRides.map((ride) => {
            const driver = getUser(ride.driverId);
            const vehicle = getVehicle(ride.vehicleId);
            if (!driver || !vehicle) {
              return null;
            }
            return (
              <RideCard
                key={ride.id}
                ride={ride}
                driver={driver}
                vehicle={vehicle}
                onPress={() => {
                  if (isOwnRide(ride, currentUser)) {
                    return;
                  }
                  setActiveRideId(ride.id);
                  navigation.navigate("BookingDetail");
                }}
              />
            );
          })}
          {filteredRides.length === 0 ? (
            <View style={[styles.emptyCard, { borderColor: theme.colors.charcoal, backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.emptyTitle, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>No matching rides</Text>
              <Text style={[styles.emptySub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                {activeSearch
                  ? "No driver has posted this route with that vehicle on the selected day. Try SUV, another date, or Book a ride again."
                  : "Tap Book a ride to search DHA Phase 6 → ITU Lahore (Sedan or SUV)."}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  identityBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: -16,
    marginTop: -12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  identityCopy: {
    flex: 1,
    gap: 8,
  },
  userName: {
    fontSize: 20,
    lineHeight: 26,
  },
  passengerBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  passengerBadgeText: {
    fontSize: 11,
    letterSpacing: 1.2,
  },
  mapWrap: {
    height: 260,
    marginHorizontal: -16,
    position: "relative",
  },
  searchPill: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    minHeight: 58,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  searchCopy: {
    flex: 1,
    gap: 3,
  },
  searchTitle: {
    fontSize: 16,
  },
  searchSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  sheet: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
  },
  searchHint: {
    fontSize: 12,
    lineHeight: 18,
  },
  chips: {
    flexDirection: "row",
    gap: 9,
    flexWrap: "wrap",
  },
  cards: {
    gap: 12,
    paddingBottom: 92,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
  },
  emptySub: {
    fontSize: 12,
    lineHeight: 18,
  },
});
