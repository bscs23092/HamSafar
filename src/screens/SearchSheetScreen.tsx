import { useEffect, useMemo, useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ArrowRightLeft, Users } from "lucide-react-native";

import { bookableRoutes } from "../data/mockData";
import { MapCard } from "../components/MapCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { RoutePicker } from "../components/RoutePicker";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { estimateRouteDistanceKm } from "../utils/pricing";
import { normalizeLocationLabel } from "../utils/routeMatching";
import { RideScope, VehicleType } from "../types";

const dates = ["Today", "Tomorrow"] as const;
const filters = ["Verified", "Ladies only", "AC", "Low price"];
const scopes: RideScope[] = ["campus", "city", "intercity"];

const vehicleOptions: { label: string; type: VehicleType }[] = [
  { label: "Sedan", type: "sedan" },
  { label: "SUV", type: "suv" },
  { label: "Hatchback", type: "hatchback" },
  { label: "Van", type: "van" },
  { label: "Rickshaw", type: "rickshaw" },
];

export function SearchSheetScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const theme = useTheme();
  const { searchRides, currentUser } = useHamSafar();
  const [tripScope, setTripScope] = useState<RideScope>("campus");
  const [tripRoute, setTripRoute] = useState({
    origin: "DHA Phase 6",
    destination: "ITU Lahore",
    stops: [] as string[],
  });
  const [date, setDate] = useState<(typeof dates)[number]>("Today");
  const [seats, setSeats] = useState(1);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>(["sedan"]);
  const [activeFilters, setActiveFilters] = useState<string[]>(["Verified"]);
  const isFemale = currentUser.gender === "female";

  useEffect(() => {
    const scope = route.params?.preselectScope as RideScope | undefined;
    if (scope) {
      setTripScope(scope);
    }
  }, [route.params]);

  const mapRoute = useMemo(() => {
    return [
      { latitude: 31.4671, longitude: 74.3857 },
      { latitude: 31.5203, longitude: 74.2954 },
    ];
  }, []);

  const distanceKm = estimateRouteDistanceKm(tripRoute.origin, tripRoute.destination, tripRoute.stops);

  function toggleVehicle(type: VehicleType) {
    setVehicleTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    );
  }

  async function find() {
    if (vehicleTypes.length === 0) {
      Alert.alert("Select a vehicle", "Pick at least one vehicle type to match posted rides.");
      return;
    }

    const origin = normalizeLocationLabel(tripRoute.origin);
    const destination = normalizeLocationLabel(tripRoute.destination);
    const catalogMatch = bookableRoutes.find(
      (entry) =>
        entry.origin === origin &&
        entry.destination === destination &&
        vehicleTypes.every((type) => (entry.vehicleTypes as readonly VehicleType[]).includes(type)),
    );

    if (!catalogMatch && tripScope !== "intercity") {
      Alert.alert(
        "No posted rides for this combination",
        "Try DHA Phase 6 to ITU Lahore for Sedan or SUV, or Gulberg Main Blvd to Johar Town for Rickshaw.",
      );
      return;
    }

    const usableFilters = activeFilters.filter((item) => item !== "Ladies only" || isFemale);
    navigation.navigate("MainTabs", { screen: "Home" });
    await searchRides({
      origin,
      destination,
      scope: tripScope,
      date,
      seats,
      filters: usableFilters,
      vehicleTypes,
    });
  }

  function toggleFilter(filter: string) {
    if (filter === "Ladies only" && !isFemale) {
      return;
    }
    setActiveFilters((current) =>
      current.includes(filter) ? current.filter((item) => item !== filter) : [...current, filter],
    );
  }

  const visibleFilters = filters.filter((item) => item !== "Ladies only" || isFemale);

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <MapCard route={mapRoute} height={156} dashed />
      <View style={[styles.sheet, { backgroundColor: theme.colors.surface }]}>
        <SectionHeader
          title="Search rides"
          subtitle={`Booking planner | ~${distanceKm} km`}
          right={<ArrowRightLeft size={18} color={theme.colors.primary} />}
        />

        <View style={styles.scopeRow}>
          {scopes.map((scope) => (
            <Pill
              key={scope}
              label={scope === "campus" ? "Campus" : scope === "city" ? "City" : "Intercity"}
              active={tripScope === scope}
              onPress={() => setTripScope(scope)}
            />
          ))}
        </View>

        <RoutePicker value={tripRoute} onChange={setTripRoute} showEmbeddedMap={false} />

        <Text style={[styles.label, { color: theme.colors.muted, fontFamily: theme.fonts.label }]}>Vehicle types</Text>
        <View style={styles.filterRow}>
          {vehicleOptions.map((option) => (
            <Pill
              key={option.type}
              label={option.label}
              active={vehicleTypes.includes(option.type)}
              onPress={() => toggleVehicle(option.type)}
            />
          ))}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateStrip}>
          {dates.map((item) => (
            <Pressable
              key={item}
              onPress={() => setDate(item)}
              style={[
                styles.dateChip,
                {
                  backgroundColor: date === item ? theme.colors.primary : theme.colors.surfaceRaised,
                  borderColor: date === item ? theme.colors.primary : theme.colors.charcoal,
                },
              ]}
            >
              <Text style={[styles.dateText, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>{item}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.seatRow}>
          <Users size={18} color={theme.colors.primary} />
          {[1, 2, 3, 4].map((count) => (
            <Pill key={count} label={`${count} seat${count > 1 ? "s" : ""}`} active={seats === count} onPress={() => setSeats(count)} />
          ))}
        </View>

        <View style={styles.filterRow}>
          {visibleFilters.map((filter) => (
            <Pill key={filter} label={filter} active={activeFilters.includes(filter)} onPress={() => toggleFilter(filter)} />
          ))}
        </View>

        <PrimaryButton label="Search matching rides" onPress={find} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    flex: 1,
    padding: 16,
    gap: 14,
  },
  scopeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  label: {
    fontSize: 12,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  dateStrip: {
    gap: 10,
  },
  dateChip: {
    minWidth: 86,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dateText: {
    fontSize: 13,
  },
  seatRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
});
