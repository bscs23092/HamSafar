import { useNavigation } from "@react-navigation/native";
import { Phone, ShieldCheck } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { RatingStars } from "../components/RatingStars";
import { SectionHeader } from "../components/SectionHeader";
import { VehicleIcon } from "../components/VehicleIcon";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

export function DriverProfileScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { activeRideId, getRide, getUser, getVehicle } = useHamSafar();
  const ride = activeRideId ? getRide(activeRideId) : undefined;
  const driver = ride ? getUser(ride.driverId) : undefined;
  const vehicle = ride ? getVehicle(ride.vehicleId) : undefined;

  if (!driver || !vehicle || !ride) {
    return (
      <AppScreen>
        <SectionHeader title="Driver profile" subtitle="Select a ride to view driver details." />
      </AppScreen>
    );
  }

  return (
    <AppScreen
      header={
        <SectionHeader
          title={driver.name}
          subtitle={`${driver.reviewCount} reviews | ${driver.reliabilityScore} reliability`}
          right={
            <View style={[styles.avatar, { backgroundColor: driver.avatarColor, borderColor: theme.colors.primary }]}> 
              <Text style={[styles.initials, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}> 
                {driver.initials}
              </Text>
            </View>
          }
        />
      }
    >
      <InfoCard>
        <View style={styles.ratingRow}>
          <RatingStars rating={driver.rating} size={20} />
          <Text style={[styles.rating, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}> 
            {driver.rating.toFixed(1)}
          </Text>
          <IconButton onPress={() => navigation.navigate("DemoCall", { contactName: driver.name, contextLabel: "Driver profile" })}>
            <Phone size={18} color={theme.colors.primary} />
          </IconButton>
        </View>
        <View style={styles.badges}>
          {driver.trustBadges.map((badge) => (
            <Pill key={badge} label={badge} icon={<ShieldCheck size={14} color={theme.colors.primary} />} />
          ))}
        </View>
      </InfoCard>

      <InfoCard>
        <SectionHeader title="Vehicle" />
        <View style={styles.vehicle}>
          <VehicleIcon type={vehicle.type} size={96} />
          <View style={styles.vehicleCopy}>
            <Text style={[styles.vehicleName, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}> 
              {vehicle.make} {vehicle.model}
            </Text>
            <Text style={[styles.vehicleSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}> 
              {vehicle.year} | {vehicle.color} | {vehicle.plate}
            </Text>
          </View>
        </View>
        <View style={styles.badges}>
          {vehicle.amenities.map((amenity) => (
            <Pill key={amenity} label={amenity} />
          ))}
        </View>
      </InfoCard>

      <InfoCard accent>
        <Text style={[styles.review, { color: theme.colors.white, fontFamily: theme.fonts.body }]}> 
          "Very punctual and kept the route shared the whole time. The car was clean and the pickup was easy."
        </Text>
        <Text style={[styles.reviewBy, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}> 
          Rania K.
        </Text>
      </InfoCard>

      <PrimaryButton
        label="Book this ride"
        onPress={() => {
          navigation.navigate("BookingDetail");
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 18,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rating: {
    flex: 1,
    fontSize: 22,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  vehicle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  vehicleCopy: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 18,
  },
  vehicleSub: {
    fontSize: 12,
  },
  review: {
    fontSize: 14,
    lineHeight: 22,
  },
  reviewBy: {
    fontSize: 12,
  },
});
