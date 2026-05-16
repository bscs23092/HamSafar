import { useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import { Calendar, Clock, MapPin, Menu, Search, ShieldCheck, SlidersHorizontal } from "lucide-react-native";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { MapCard } from "../components/MapCard";
import { Pill } from "../components/Pill";
import { RideCard } from "../components/RideCard";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { RideScope } from "../types";

const scopes: RideScope[] = ["campus", "city", "intercity"];
const fallbackRoute = [
  { latitude: 31.4671, longitude: 74.3857 },
  { latitude: 31.4898, longitude: 74.332 },
  { latitude: 31.5203, longitude: 74.2954 },
];

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { currentUser, activeSearch, rideResults, searchingRides, getUser, getVehicle, prepareRideBooking, openSidebar } = useHamSafar();
  const featuredRide = rideResults[0];
  const visibleRoute = featuredRide?.route ?? fallbackRoute;
  const vehicleSummary = activeSearch?.vehicleTypes.length ? activeSearch.vehicleTypes.join(", ") : "Any vehicle";
  const searchPulse = useRef(new Animated.Value(0.4)).current;
  const cardAnimations = useRef<Animated.Value[]>([]);

  useEffect(() => {
    if (!searchingRides) {
      searchPulse.stopAnimation();
      searchPulse.setValue(0.4);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(searchPulse, {
          toValue: 1,
          duration: 780,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(searchPulse, {
          toValue: 0.4,
          duration: 780,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [searchPulse, searchingRides]);

  useEffect(() => {
    if (searchingRides || rideResults.length === 0) {
      return;
    }
    cardAnimations.current = rideResults.map(
      (_, index) => cardAnimations.current[index] ?? new Animated.Value(0),
    );
    cardAnimations.current.forEach((value) => value.setValue(0));
    Animated.stagger(
      90,
      cardAnimations.current.map((value) =>
        Animated.timing(value, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [rideResults, searchingRides]);

  return (
    <AppScreen>
      <View style={styles.topRow}>
        <IconButton onPress={openSidebar}>
          <Menu size={20} color={theme.colors.primary} />
        </IconButton>
        <View style={styles.topCopy}>
          <Text style={[styles.eyebrow, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>Passenger mode</Text>
          <Text style={[styles.topTitle, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
            {currentUser.city}
          </Text>
        </View>
        <IconButton onPress={() => navigation.navigate("SearchSheet")}>
          <SlidersHorizontal size={20} color={theme.colors.primary} />
        </IconButton>
      </View>

      <View style={styles.mapShell}>
        <MapCard
          route={visibleRoute}
          height={226}
          dashed={!!featuredRide}
          vehicleType={featuredRide ? getVehicle(featuredRide.vehicleId)?.type : "sedan"}
        />
        <Pressable
          onPress={() => navigation.navigate("SearchSheet")}
          style={[styles.searchPill, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}
        >
          <MapPin size={18} color={theme.colors.primary} />
          <View style={styles.searchCopy}>
            <Text style={[styles.searchTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
              {activeSearch ? `${activeSearch.origin} to ${activeSearch.destination}` : "Where to?"}
            </Text>
            <Text style={[styles.searchSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
              {activeSearch ? `${activeSearch.scope} | ${vehicleSummary}` : "Search campus, city, or intercity carpools"}
            </Text>
          </View>
          <Search size={18} color={theme.colors.primary} />
        </Pressable>
      </View>

      <View style={styles.scopeRow}>
        {scopes.map((scope) => (
          <Pill
            key={scope}
            label={scope === "campus" ? "Campus" : scope === "city" ? "City" : "Intercity"}
            active={activeSearch?.scope === scope}
            onPress={() => navigation.navigate("SearchSheet", { preselectScope: scope })}
          />
        ))}
      </View>

      <View style={styles.metaRow}>
        <Pill
          label={activeSearch?.date ?? "Pick date"}
          icon={<Calendar size={14} color={theme.colors.primary} />}
          onPress={() => navigation.navigate("SearchSheet")}
        />
        <Pill
          label={activeSearch ? `${activeSearch.seats} seat${activeSearch.seats > 1 ? "s" : ""}` : "Seats"}
          icon={<Clock size={14} color={theme.colors.primary} />}
          onPress={() => navigation.navigate("SearchSheet")}
        />
        <Pill
          label={activeSearch?.filters.includes("Verified") ? "Verified only" : "Open to all"}
          active={!!activeSearch?.filters.includes("Verified")}
          icon={<ShieldCheck size={14} color={theme.colors.primary} />}
          onPress={() => navigation.navigate("SearchSheet")}
        />
      </View>

      {activeSearch ? (
        searchingRides ? (
          <InfoCard accent>
            <SectionHeader
              title="Searching for rides"
              subtitle="Checking verified drivers, seat availability, and your route preferences."
            />
            <View style={styles.searchingStack}>
              {[0, 1, 2].map((item) => (
                <Animated.View
                  key={item}
                  style={[
                    styles.searchingCard,
                    {
                      backgroundColor: theme.colors.surfaceRaised,
                      borderColor: theme.colors.charcoal,
                      opacity: searchPulse.interpolate({
                        inputRange: [0.4, 1],
                        outputRange: [0.45 + item * 0.08, 1],
                      }),
                      transform: [
                        {
                          translateY: searchPulse.interpolate({
                            inputRange: [0.4, 1],
                            outputRange: [6 + item * 2, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              ))}
            </View>
          </InfoCard>
        ) : (
          <>
            <SectionHeader
              title="Matching rides"
              subtitle={`${rideResults.length} results for ${activeSearch.scope} travel on ${activeSearch.date}.`}
            />
            {rideResults.length > 0 ? (
              <View style={styles.cards}>
                {rideResults.map((ride, index) => {
                  const driver = getUser(ride.driverId);
                  const vehicle = getVehicle(ride.vehicleId);
                  if (!driver || !vehicle) {
                    return null;
                  }
                  const animation = cardAnimations.current[index] ?? new Animated.Value(1);
                  return (
                    <Animated.View
                      key={ride.id}
                      style={{
                        opacity: animation,
                        transform: [
                          {
                            translateY: animation.interpolate({
                              inputRange: [0, 1],
                              outputRange: [16, 0],
                            }),
                          },
                        ],
                      }}
                    >
                      <RideCard
                        ride={ride}
                        driver={driver}
                        vehicle={vehicle}
                        onPress={() => {
                          prepareRideBooking(ride.id);
                          navigation.navigate("BookingDetail");
                        }}
                      />
                    </Animated.View>
                  );
                })}
              </View>
            ) : (
              <InfoCard accent>
                <SectionHeader
                  title="No matching rides"
                  subtitle="Try another vehicle type, switch the date, or widen the route from campus to city or intercity."
                />
              </InfoCard>
            )}
          </>
        )
      ) : (
        <InfoCard accent>
          <SectionHeader
            title="Start with the route"
            subtitle="Pick your route, trip type, and seat count first. HamSafar will only show rides that actually match."
          />
          <Pressable
            onPress={() => navigation.navigate("SearchSheet")}
            style={[styles.planRow, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.charcoal }]}
          >
            <Text style={[styles.planTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>Open booking planner</Text>
            <Text style={[styles.planSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
              Filter by route, date, safety, seats, and vehicle type.
            </Text>
          </Pressable>
        </InfoCard>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  topCopy: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 12,
  },
  topTitle: {
    fontSize: 24,
  },
  mapShell: {
    position: "relative",
  },
  searchPill: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 14,
    minHeight: 58,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchCopy: {
    flex: 1,
    gap: 3,
  },
  searchTitle: {
    fontSize: 15,
  },
  searchSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  scopeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  cards: {
    gap: 12,
    paddingBottom: 92,
  },
  searchingStack: {
    gap: 10,
  },
  searchingCard: {
    height: 88,
    borderWidth: 1,
    borderRadius: 16,
  },
  planRow: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  planTitle: {
    fontSize: 14,
  },
  planSub: {
    fontSize: 12,
    lineHeight: 18,
  },
});
