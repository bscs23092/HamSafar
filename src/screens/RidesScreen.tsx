import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Download, RotateCcw } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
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
  const { currentUser, rides, currentBookings, getRide, setActiveRideId } = useHamSafar();
  const [mode, setMode] = useState<"passenger" | "driver">("passenger");
  const [selectedRideId, setSelectedRideId] = useState<string | null>(currentBookings[0]?.rideId ?? null);
  const [savingReceipt, setSavingReceipt] = useState(false);
  const hosted = rides.filter((ride) => ride.driverId === currentUser.id);
  const selected = selectedRideId ? getRide(selectedRideId) : undefined;
  const selectedBooking = currentBookings.find((b) => b.rideId === selectedRideId);

  async function downloadReceipt() {
    if (!selected) {
      return;
    }
    setSavingReceipt(true);
    try {
      const path = await saveReceiptToDevice(selected, currentUser, selectedBooking);
      if (path) {
        Alert.alert(
          "Receipt saved",
          `Saved to your device:\n${path}\n\nYou can open it from Files or your downloads folder.`,
        );
      }
    } catch {
      Alert.alert("Could not save receipt", "Please try again.");
    } finally {
      setSavingReceipt(false);
    }
  }

  return (
    <AppScreen header={<SectionHeader title="My rides" subtitle="Switch between trips you booked vs trips you drive." />}>
      <View style={styles.toggle}>
        <Pill label="Passenger" active={mode === "passenger"} onPress={() => setMode("passenger")} />
        <Pill label="Driver" active={mode === "driver"} onPress={() => setMode("driver")} />
      </View>

      <View style={styles.rows}>
        {mode === "passenger"
          ? currentBookings.map((booking) => {
              const ride = getRide(booking.rideId);
              if (!ride) {
                return null;
              }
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
                  <Pill label="Passenger" active={ride.status === "upcoming" || ride.status === "live"} />
                  <View style={styles.rowCopy}>
                    <Text style={[styles.rowTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                      {ride.origin.label} → {ride.destination.label}
                    </Text>
                    <Text style={[styles.rowSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                      {ride.time} · Rs {ride.pricePerSeat} · {ride.status}
                    </Text>
                  </View>
                </Pressable>
              );
            })
          : hosted.map((ride) => (
            <Pressable
              key={ride.id}
              onPress={() => setSelectedRideId(ride.id)}
              style={[
                styles.row,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: selectedRideId === ride.id ? theme.colors.primary : theme.colors.charcoal,
                },
              ]}
            >
              <Pill label="Driver" active={ride.status === "upcoming" || ride.status === "live"} />
              <View style={styles.rowCopy}>
                <Text style={[styles.rowTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                  {ride.origin.label} → {ride.destination.label}
                </Text>
                <Text style={[styles.rowSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  {ride.time} · Rs {ride.pricePerSeat} · {ride.seats.filter((s) => s === "available").length} seats open
                </Text>
              </View>
            </Pressable>
          ))}
      </View>

      {selected ? (
        <InfoCard>
          <RouteTimeline
            origin={selected.origin.label}
            destination={selected.destination.label}
            distanceLabel={`${selected.distanceKm} km · ${selected.durationMin} min`}
          />
          <MapCard route={selected.route} height={92} />
          <View style={styles.actions}>
            {mode === "passenger" ? (
              <PrimaryButton
                label="Re-book"
                onPress={() => {
                  setActiveRideId(selected.id);
                  navigation.navigate("BookingDetail");
                }}
                icon={<RotateCcw size={17} color={theme.colors.white} />}
              />
            ) : null}
            <PrimaryButton
              label={savingReceipt ? "Saving…" : "Download receipt"}
              variant="ghost"
              onPress={downloadReceipt}
              loading={savingReceipt}
              icon={<Download size={17} color={theme.colors.white} />}
            />
          </View>
        </InfoCard>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: "row",
    gap: 10,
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
  },
  rowTitle: {
    fontSize: 14,
  },
  rowSub: {
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
});
