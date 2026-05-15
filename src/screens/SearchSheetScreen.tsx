import { useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Users } from "lucide-react-native";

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
import { VehicleType } from "../types";

const dates = ["Today", "Tomorrow"] as const;
const filters = ["Verified", "Ladies only", "AC", "Low price"];

const vehicleOptions: { label: string; type: VehicleType }[] = [
  { label: "Sedan", type: "sedan" },
  { label: "SUV", type: "suv" },
  { label: "Hatchback", type: "hatchback" },
  { label: "Van", type: "van" },
  { label: "Rickshaw", type: "rickshaw" },
];

export function SearchSheetScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { searchRides, currentUser } = useHamSafar();
  const [route, setRoute] = useState({
    origin: "DHA Phase 6",
    destination: "ITU Lahore",
    stops: [] as string[],
  });
  const [date, setDate] = useState<(typeof dates)[number]>("Today");
  const [seats, setSeats] = useState(1);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>(["sedan"]);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const isFemale = currentUser.gender === "female";

  const mapRoute = useMemo(() => {
    const coords: { latitude: number; longitude: number }[] = [
      { latitude: 31.4671, longitude: 74.3857 },
      { latitude: 31.5203, longitude: 74.2954 },
    ];
    return coords;
  }, [route]);

  const distanceKm = estimateRouteDistanceKm(route.origin, route.destination, route.stops);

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

    const origin = normalizeLocationLabel(route.origin);
    const destination = normalizeLocationLabel(route.destination);
    const catalogMatch = bookableRoutes.find(
      (entry) =>
        entry.origin === origin &&
        entry.destination === destination &&
        vehicleTypes.every((type) => (entry.vehicleTypes as readonly VehicleType[]).includes(type)),
    );

    if (!catalogMatch) {
      Alert.alert(
        "No posted rides for this combo",
        "Try DHA Phase 6 → ITU Lahore (Sedan or SUV), or Gulberg Main Blvd → Johar Town (Rickshaw).",
      );
      return;
    }

    const usableFilters = activeFilters.filter((f) => f !== "Ladies only" || isFemale);
    await searchRides({
      origin,
      destination,
      date,
      seats,
      filters: usableFilters,
      vehicleTypes,
    });
    navigation.navigate("MainTabs", { screen: "Home" });
  }

  function toggleFilter(filter: string) {
    if (filter === "Ladies only" && !isFemale) {
      return;
    }
    setActiveFilters((current) =>
      current.includes(filter) ? current.filter((item) => item !== filter) : [...current, filter],
    );
  }

  const visibleFilters = filters.filter((f) => f !== "Ladies only" || isFemale);

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <MapCard route={mapRoute} height={180} dashed />
      <View style={[styles.sheet, { backgroundColor: theme.colors.surface }]}>
        <View style={[styles.handle, { backgroundColor: theme.colors.primary }]} />
        <SectionHeader title="Book a ride" subtitle={`Route ~${distanceKm} km — must match a driver's posted trip`} />

        <RoutePicker value={route} onChange={setRoute} showEmbeddedMap={false} />

        <Text style={[styles.label, { color: theme.colors.muted, fontFamily: theme.fonts.label }]}>Vehicle type</Text>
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
                styles.dateCircle,
                {
                  backgroundColor: date === item ? theme.colors.primary : theme.colors.surfaceRaised,
                  borderColor: date === item ? theme.colors.primary : theme.colors.charcoal,
                },
              ]}
            >
              <Text style={[styles.dateText, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.seatRow}>
          <Users size={20} color={theme.colors.primary} />
          {[1, 2, 3, 4].map((count) => (
            <Pill key={count} label={`${count}`} active={seats === count} onPress={() => setSeats(count)} />
          ))}
        </View>

        <View style={styles.filterRow}>
          {visibleFilters.map((filter) => (
            <Pill
              key={filter}
              label={filter}
              active={activeFilters.includes(filter)}
              onPress={() => toggleFilter(filter)}
            />
          ))}
        </View>

        <PrimaryButton label="Find matching rides" onPress={find} />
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
    minHeight: "74%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    gap: 14,
  },
  handle: {
    width: 48,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
  },
  label: {
    fontSize: 12,
    marginTop: 4,
  },
  dateStrip: {
    gap: 10,
  },
  dateCircle: {
    width: 72,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  dateText: {
    fontSize: 13,
  },
  seatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
});
