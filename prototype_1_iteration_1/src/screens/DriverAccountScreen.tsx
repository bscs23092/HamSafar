import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Bell, ChevronRight, LogOut, Menu, MoonStar, ShieldCheck, SunMedium, Wallet } from "lucide-react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { SectionHeader } from "../components/SectionHeader";
import { VehicleIcon } from "../components/VehicleIcon";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

export function DriverAccountScreen() {
  const theme = useTheme();
  const { currentUser, vehicles, logout, openSidebar } = useHamSafar();
  const ownedVehicle = vehicles.find((vehicle) => vehicle.ownerId === currentUser.id);

  const rows = [
    { section: "Driver", label: "Availability", value: "Online", icon: Bell, action: () => Alert.alert("Availability", "Driver availability is active for demo mode.") },
    { section: "Safety", label: "Trust status", value: "Strict", icon: ShieldCheck, action: () => Alert.alert("Safety", "Women preference and live route monitoring stay enabled.") },
    { section: "Payments", label: "Payout wallet", value: `Rs ${currentUser.walletBalance}`, icon: Wallet, action: () => Alert.alert("Wallet", "Mock payout summary opened.") },
    { section: "Theme", label: "Appearance", value: theme.mode === "dark" ? "Dark" : "Light", icon: theme.mode === "dark" ? MoonStar : SunMedium, action: theme.toggleMode },
  ];

  return (
    <AppScreen
      header={
        <View style={styles.headerStack}>
          <View style={styles.headerTop}>
            <IconButton onPress={openSidebar}>
              <Menu size={20} color={theme.colors.primary} />
            </IconButton>
            <View style={[styles.avatarShell, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.charcoal }]}>
              <View style={[styles.avatar, { backgroundColor: currentUser.avatarColor, borderColor: theme.colors.primary }]}>
                <Text style={[styles.initials, { color: "#ffffff", fontFamily: theme.fonts.heading }]}>
                  {currentUser.initials}
                </Text>
              </View>
            </View>
          </View>
          <SectionHeader title={currentUser.name} subtitle="Driver account" />
        </View>
      }
    >
      <InfoCard>
        <SectionHeader title="Driver trust" subtitle="Verification, reliability, and active trip safety status." />
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.charcoal }]}>
          <View style={[styles.progressFill, { width: "97%", backgroundColor: theme.colors.primary }]} />
        </View>
        <View style={styles.badges}>
          {currentUser.trustBadges.map((badge) => (
            <Pill key={badge} label={badge} active />
          ))}
        </View>
      </InfoCard>

      {ownedVehicle ? (
        <InfoCard accent>
          <SectionHeader title="Primary vehicle" subtitle={`${ownedVehicle.make} ${ownedVehicle.model} | ${ownedVehicle.plate}`} />
          <View style={styles.vehicleRow}>
            <View style={[styles.vehicleIconShell, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.charcoal }]}>
              <VehicleIcon type={ownedVehicle.type} size={58} />
            </View>
            <View style={styles.vehicleCopy}>
              <Text style={[styles.vehicleName, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
                {ownedVehicle.color} {ownedVehicle.make} {ownedVehicle.model}
              </Text>
              <Text style={[styles.vehicleMeta, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                {ownedVehicle.year} | {ownedVehicle.seats} seats | {ownedVehicle.amenities.join(", ")}
              </Text>
            </View>
          </View>
        </InfoCard>
      ) : null}

      <InfoCard>
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <Pressable key={`${row.section}-${row.label}`} onPress={row.action} style={styles.menuRow}>
              <Icon size={20} color={theme.colors.primary} />
              <View style={styles.menuCopy}>
                <Text style={[styles.menuLabel, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>{row.label}</Text>
                <Text style={[styles.menuSection, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{row.section}</Text>
              </View>
              <Text style={[styles.value, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{row.value}</Text>
              <ChevronRight size={18} color={theme.colors.charcoal} />
            </Pressable>
          );
        })}
      </InfoCard>

      <PrimaryButton label="Logout" variant="danger" onPress={logout} icon={<LogOut size={18} color={theme.colors.white} />} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  headerStack: {
    gap: 12,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  avatarShell: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 18,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  vehicleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  vehicleIconShell: {
    width: 82,
    height: 82,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  vehicleCopy: {
    flex: 1,
    gap: 4,
  },
  vehicleName: {
    fontSize: 16,
  },
  vehicleMeta: {
    fontSize: 12,
    lineHeight: 18,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 7,
  },
  menuCopy: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 14,
  },
  menuSection: {
    fontSize: 11,
  },
  value: {
    fontSize: 12,
  },
});
