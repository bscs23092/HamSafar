import { ShieldCheck, Users } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";
import { Ride, User, Vehicle } from "../types";
import { Pill } from "./Pill";
import { RatingStars } from "./RatingStars";
import { RouteTimeline } from "./RouteTimeline";
import { SeatSelector } from "./SeatSelector";
import { VehicleIcon } from "./VehicleIcon";

type Props = {
  ride: Ride;
  driver: User;
  vehicle: Vehicle;
  onPress: () => void;
};

export function RideCard({ ride, driver, vehicle, onPress }: Props) {
  const theme = useTheme();
  const isVan = vehicle.type === "van";
  const availableCount = ride.seats.filter((seat) => seat === "available").length;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        isVan && styles.vanCard,
        {
          opacity: pressed ? 0.8 : 1,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.charcoal,
          borderLeftColor: theme.colors.primary,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { borderColor: theme.colors.primary, backgroundColor: driver.avatarColor }]}>
          <Text style={[styles.initials, { color: "#ffffff", fontFamily: theme.fonts.heading }]}>
            {driver.initials}
          </Text>
        </View>
        <View style={styles.driverCopy}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
              {driver.name}
            </Text>
            <ShieldCheck size={16} color={theme.colors.primary} />
          </View>
          <View style={styles.ratingRow}>
            <RatingStars rating={driver.rating} />
            <Text style={[styles.ratingText, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
              {driver.rating.toFixed(1)} ({driver.reviewCount})
            </Text>
          </View>
        </View>
        <Text style={[styles.price, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
          Rs {ride.pricePerSeat}
        </Text>
      </View>

      <View style={[styles.vehicleRow, isVan && styles.vanVehicleRow]}>
        <View style={isVan ? styles.vanIconBox : undefined}>
          <VehicleIcon type={vehicle.type} size={isVan ? 44 : 52} />
        </View>
        <View style={[styles.vehicleCopy, isVan && styles.vanVehicleCopy]}>
          <Text style={[styles.vehicleName, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
            {vehicle.make} {vehicle.model}
          </Text>
          <Text style={[styles.vehicleMeta, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            {vehicle.color} | {vehicle.plate}
          </Text>
          {isVan ? (
            <View style={styles.vanBadgeRow}>
              <Users size={14} color={theme.colors.primary} />
              <Text style={[styles.vanSeats, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>
                {vehicle.seats} seats | {availableCount} available
              </Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.statusTag, { borderColor: theme.colors.charcoal, backgroundColor: theme.colors.surfaceRaised }]}>
          <Text style={[styles.statusTagText, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>
            {availableCount} open
          </Text>
        </View>
      </View>

      <RouteTimeline
        origin={ride.origin.label}
        destination={ride.destination.label}
        distanceLabel={`${ride.distanceKm} km | ${ride.durationMin} min`}
      />

      <View style={[styles.bottomRow, isVan && styles.vanBottomRow]}>
        {isVan ? (
          <Text style={[styles.vanSeatSummary, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            {availableCount} of {ride.seats.length} seats open
          </Text>
        ) : (
          <SeatSelector seats={ride.seats} selected={[]} onToggle={() => undefined} compact />
        )}
        {ride.ladiesOnly ? <Pill label="Ladies only" active /> : <Pill label="Open pool" />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderLeftWidth: 3,
    padding: 14,
    gap: 13,
  },
  vanCard: {
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 15,
  },
  driverCopy: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    fontSize: 16,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ratingText: {
    fontSize: 12,
  },
  price: {
    fontSize: 18,
  },
  vehicleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  vanVehicleRow: {
    alignItems: "flex-start",
    paddingVertical: 4,
    gap: 14,
  },
  vanIconBox: {
    paddingTop: 2,
  },
  vehicleCopy: {
    flex: 1,
    gap: 3,
  },
  vanVehicleCopy: {
    gap: 5,
  },
  vehicleName: {
    fontSize: 14,
  },
  vehicleMeta: {
    fontSize: 12,
  },
  vanBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  vanSeats: {
    fontSize: 12,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  vanBottomRow: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 8,
  },
  statusTag: {
    minWidth: 68,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  statusTagText: {
    fontSize: 12,
  },
  vanSeatSummary: {
    fontSize: 12,
  },
});
