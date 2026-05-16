import { useEffect, useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Calendar, Download, Menu, Navigation, RotateCcw } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { MapCard } from "../components/MapCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { RouteTimeline } from "../components/RouteTimeline";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { saveReceiptToDevice } from "../utils/receipt";

export function RidesScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { currentUser, currentBookings, getRide, getUser, getVehicle, setActiveRideId, openSidebar } = useHamSafar();
  const [selectedRideId, setSelectedRideId] = useState<string | null>(null);
  const [savingReceipt, setSavingReceipt] = useState(false);

  const rows = useMemo(
    () =>
      currentBookings
        .map((booking) => {
          const ride = getRide(booking.rideId);
          if (!ride) {
            return null;
          }
          return { booking, ride };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry != null),
    [currentBookings, getRide],
  );

  useEffect(() => {
    if (rows.length === 0) {
      setSelectedRideId(null);
      return;
    }
    if (!selectedRideId || !rows.some((entry) => entry.ride.id === selectedRideId)) {
      setSelectedRideId(rows[0].ride.id);
    }
  }, [rows, selectedRideId]);

  const selectedEntry = rows.find((entry) => entry.ride.id === selectedRideId) ?? rows[0];
  const selected = selectedEntry?.ride;
  const selectedBooking = selectedEntry?.booking;
  const selectedDriver = selected ? getUser(selected.driverId) : undefined;
  const selectedVehicle = selected ? getVehicle(selected.vehicleId) : undefined;

  async function downloadReceipt() {
    if (!selected) {
      return;
    }
    setSavingReceipt(true);
    try {
      const path = await saveReceiptToDevice(selected, currentUser, selectedBooking);
      if (path) {
        Alert.alert("Receipt saved", `Saved to your device at:\n${path}`);
      }
    } catch {
      Alert.alert("Could not save receipt", "Please try again.");
    } finally {
      setSavingReceipt(false);
    }
  }

  return (
    <AppScreen
      header={
        <View style={styles.headerRow}>
          <IconButton onPress={openSidebar}>
            <Menu size={20} color={theme.colors.primary} />
          </IconButton>
          <SectionHeader title="My rides" subtitle="Your confirmed and upcoming passenger bookings." />
        </View>
      }
    >
      {rows.length === 0 ? (
        <InfoCard accent>
          <SectionHeader
            title="No bookings yet"
            subtitle="Search a route first, then your booked rides, receipts, and live tracking will appear here."
          />
          <PrimaryButton label="Find a ride" onPress={() => navigation.navigate("SearchSheet")} />
        </InfoCard>
      ) : (
        <>
          <InfoCard>
            <View style={styles.summaryRow}>
              <View style={styles.summaryBlock}>
                <Text style={[styles.summaryValue, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
                  {rows.length}
                </Text>
                <Text style={[styles.summaryLabel, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  Active bookings
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryBlock}>
                <Text style={[styles.summaryValue, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
                  {selected?.time ?? "--"}
                </Text>
                <Text style={[styles.summaryLabel, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  Next departure
                </Text>
              </View>
            </View>
          </InfoCard>

          <View style={styles.rows}>
            {rows.map(({ booking, ride }) => {
              const driver = getUser(ride.driverId);
              return (
                <Pressable
                  key={booking.id}
                  onPress={() => setSelectedRideId(ride.id)}
                  style={[
                    styles.row,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: selectedRideId === ride.id ? theme.colors.primary : theme.colors.charcoal,
                    },
                  ]}
                >
                  <Pill
                    label={booking.status === "completed" ? "Completed" : booking.status === "cancelled" ? "Cancelled" : "Upcoming"}
                    active={booking.status !== "completed" && booking.status !== "cancelled"}
                  />
                  <View style={styles.rowCopy}>
                    <Text style={[styles.rowTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                      {ride.origin.label} to {ride.destination.label}
                    </Text>
                    <Text style={[styles.rowSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                      {driver?.name ?? "Driver"} | {ride.date} | {ride.time}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {selected ? (
            <InfoCard accent>
              <SectionHeader
                title={selectedDriver?.name ?? "Ride detail"}
                subtitle={selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model} | Rs ${selected.pricePerSeat} per seat` : `Rs ${selected.pricePerSeat} per seat`}
              />
              <RouteTimeline
                origin={selected.origin.label}
                destination={selected.destination.label}
                distanceLabel={`${selected.distanceKm} km | ${selected.durationMin} min`}
              />
              <MapCard route={selected.route} height={116} vehicleType={selectedVehicle?.type} />
              <View style={styles.metaRow}>
                <Pill label={selected.date} icon={<Calendar size={14} color={theme.colors.primary} />} />
                <Pill label={`${selectedBooking?.selectedSeats.length ?? 0} seat booked`} />
              </View>
              <View style={styles.actions}>
                <PrimaryButton
                  label="Track ride"
                  onPress={() => {
                    setActiveRideId(selected.id);
                    navigation.navigate("LiveTrip");
                  }}
                  icon={<Navigation size={17} color={theme.colors.white} />}
                />
                <PrimaryButton
                  label="Receipt"
                  variant="ghost"
                  onPress={downloadReceipt}
                  loading={savingReceipt}
                  icon={<Download size={17} color={theme.colors.white} />}
                />
              </View>
              <PrimaryButton
                label="Re-book route"
                variant="ghost"
                onPress={() => {
                  setActiveRideId(selected.id);
                  navigation.navigate("BookingDetail");
                }}
                icon={<RotateCcw size={17} color={theme.colors.white} />}
              />
            </InfoCard>
          ) : null}
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  summaryBlock: {
    flex: 1,
    gap: 4,
  },
  summaryDivider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: "rgba(74,74,74,0.7)",
  },
  summaryValue: {
    fontSize: 24,
  },
  summaryLabel: {
    fontSize: 12,
  },
  rows: {
    gap: 10,
  },
  row: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowCopy: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontSize: 14,
  },
  rowSub: {
    fontSize: 12,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
});
