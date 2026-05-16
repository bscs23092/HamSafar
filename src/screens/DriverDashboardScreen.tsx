import { Bell, Menu } from "lucide-react-native";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { MapCard } from "../components/MapCard";
import { Pill } from "../components/Pill";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

const bars = [34, 52, 44, 75, 61, 88, 70];

export function DriverDashboardScreen() {
  const theme = useTheme();
  const { currentUser, rides, openSidebar } = useHamSafar();
  const hosted = rides.filter((ride) => ride.driverId === currentUser.id);
  const route = hosted[0]?.route ?? rides[0]?.route ?? [];

  return (
    <AppScreen
      header={
        <View style={styles.headerStack}>
          <View style={styles.headerTop}>
            <IconButton onPress={openSidebar}>
              <Menu size={20} color={theme.colors.primary} />
            </IconButton>
            <View style={styles.headerActions}>
              <Pill label="Online" active />
              <IconButton onPress={() => Alert.alert("Notifications", "Demo driver alerts are all caught up.")}>
                <Bell size={19} color={theme.colors.primary} />
              </IconButton>
            </View>
          </View>
          <SectionHeader
            title={`Salaam, ${currentUser.name.split(" ")[0]}`}
            subtitle="Trips, riders, and earnings at a glance."
          />
        </View>
      }
    >
      <InfoCard>
        <SectionHeader title="Earnings" subtitle="Last 7 days" />
        <View style={styles.chart}>
          {bars.map((bar, index) => (
            <View key={index} style={styles.barSlot}>
              <View style={[styles.bar, { height: bar, backgroundColor: theme.colors.primary }]} />
            </View>
          ))}
        </View>
        <Text style={[styles.earnings, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
          Rs 8,420
        </Text>
      </InfoCard>

      <View style={styles.grid}>
        <Stat label="Trips" value="24" />
        <Stat label="Rating" value={currentUser.rating.toFixed(1)} />
        <Stat label="Pax" value="67" />
        <Stat label="Hours" value="31" />
      </View>

      <InfoCard>
        <SectionHeader title="Upcoming trips" />
        {hosted.map((ride) => (
          <View key={ride.id} style={[styles.tripRow, { borderColor: theme.colors.charcoal }]}>
            <Pill label={ride.time} active />
            <View style={styles.tripCopy}>
              <Text style={[styles.tripTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                {ride.origin.label} to {ride.destination.label}
              </Text>
              <Text style={[styles.tripSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                {ride.scope} | {ride.seats.filter((seat) => seat === "available").length} seats open
              </Text>
            </View>
          </View>
        ))}
      </InfoCard>

      <MapCard route={route} height={88} />
    </AppScreen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
      <Text style={[styles.statValue, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{label}</Text>
    </View>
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
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chart: {
    height: 96,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  barSlot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  bar: {
    borderRadius: 4,
  },
  earnings: {
    fontSize: 26,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  stat: {
    width: "48%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  statValue: {
    fontSize: 22,
  },
  statLabel: {
    fontSize: 12,
  },
  tripRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tripCopy: {
    flex: 1,
  },
  tripTitle: {
    fontSize: 14,
  },
  tripSub: {
    fontSize: 12,
  },
});
