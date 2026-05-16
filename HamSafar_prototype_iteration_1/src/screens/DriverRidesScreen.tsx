import { useEffect, useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Download, Menu, MessageCircle, Navigation } from "lucide-react-native";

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

export function DriverRidesScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { bookings, conversations, currentUser, rides, getUser, getVehicle, setActiveRideId, openSidebar } = useHamSafar();
  const [selectedRideId, setSelectedRideId] = useState<string | null>(null);
  const [savingSummary, setSavingSummary] = useState(false);

  const hostedRides = useMemo(() => rides.filter((ride) => ride.driverId === currentUser.id), [currentUser.id, rides]);

  useEffect(() => {
    if (hostedRides.length === 0) {
      setSelectedRideId(null);
      return;
    }
    if (!selectedRideId || !hostedRides.some((ride) => ride.id === selectedRideId)) {
      setSelectedRideId(hostedRides[0].id);
    }
  }, [hostedRides, selectedRideId]);

  const selectedRide = hostedRides.find((ride) => ride.id === selectedRideId) ?? hostedRides[0];
  const selectedVehicle = selectedRide ? getVehicle(selectedRide.vehicleId) : undefined;
  const selectedBookings = selectedRide ? bookings.filter((booking) => booking.rideId === selectedRide.id) : [];
  const selectedConversations = selectedRide ? conversations.filter((conversation) => conversation.rideId === selectedRide.id) : [];

  async function downloadSummary() {
    if (!selectedRide) {
      return;
    }
    setSavingSummary(true);
    try {
      const path = await saveReceiptToDevice(selectedRide, currentUser);
      if (path) {
        Alert.alert("Trip summary saved", `Saved to your device at:\n${path}`);
      }
    } catch {
      Alert.alert("Could not save summary", "Please try again.");
    } finally {
      setSavingSummary(false);
    }
  }

  return (
    <AppScreen
      header={
        <View style={styles.headerRow}>
          <IconButton onPress={openSidebar}>
            <Menu size={20} color={theme.colors.primary} />
          </IconButton>
          <SectionHeader title="Hosted trips" subtitle="Trips you posted and the riders currently attached to them." />
        </View>
      }
    >
      {hostedRides.length === 0 ? (
        <InfoCard accent>
          <SectionHeader
            title="No posted trips yet"
            subtitle="Once you post a ride, your hosted trip list, rider requests, and driver-side actions will appear here."
          />
          <PrimaryButton label="Post a trip" onPress={() => navigation.navigate("MainTabs", { screen: "Action" })} />
        </InfoCard>
      ) : (
        <>
          <InfoCard>
            <View style={styles.summaryRow}>
              <SummaryBlock label="Hosted" value={String(hostedRides.length)} />
              <SummaryBlock
                label="Booked seats"
                value={String(
                  hostedRides.reduce((count, ride) => count + ride.seats.filter((seat) => seat === "taken").length, 0),
                )}
              />
              <SummaryBlock label="Pending asks" value={String(hostedRides.reduce((count, ride) => count + ride.requests.length, 0))} />
            </View>
          </InfoCard>

          <View style={styles.rows}>
            {hostedRides.map((ride) => (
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
                <Pill label={ride.status === "live" ? "Live" : ride.status === "completed" ? "Completed" : "Upcoming"} active={ride.status !== "completed"} />
                <View style={styles.rowCopy}>
                  <Text style={[styles.rowTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                    {ride.origin.label} to {ride.destination.label}
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                    {ride.date} | {ride.time} | {ride.seats.filter((seat) => seat === "available").length} seats open
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          {selectedRide ? (
            <InfoCard accent>
              <SectionHeader
                title={selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model}` : "Trip detail"}
                subtitle={`${selectedRide.scope} ride | Rs ${selectedRide.pricePerSeat} per seat`}
              />
              <RouteTimeline
                origin={selectedRide.origin.label}
                destination={selectedRide.destination.label}
                distanceLabel={`${selectedRide.distanceKm} km | ${selectedRide.durationMin} min`}
              />
              <MapCard route={selectedRide.route} height={116} vehicleType={selectedVehicle?.type} />
              <View style={styles.metaRow}>
                <Pill label={`${selectedBookings.length} rider${selectedBookings.length === 1 ? "" : "s"}`} />
                <Pill label={`${selectedConversations.length} active chat${selectedConversations.length === 1 ? "" : "s"}`} />
                <Pill label={`${selectedRide.requests.length} pending request${selectedRide.requests.length === 1 ? "" : "s"}`} />
              </View>
              {selectedBookings.length > 0 ? (
                <View style={styles.riderList}>
                  {selectedBookings.map((booking) => {
                    const rider = getUser(booking.passengerId);
                    return (
                      <View key={booking.id} style={[styles.riderRow, { borderColor: theme.colors.charcoal }]}>
                        <Text style={[styles.riderName, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                          {rider?.name ?? "Passenger"}
                        </Text>
                        <Text style={[styles.riderMeta, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                          {booking.selectedSeats.length} seat booked
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={[styles.emptyNote, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  No confirmed riders yet. HamSafar will surface chats and live trip controls here once a booking lands.
                </Text>
              )}
              <View style={styles.actions}>
                <PrimaryButton
                  label="Open trip"
                  onPress={() => {
                    setActiveRideId(selectedRide.id);
                    navigation.navigate("LiveTrip");
                  }}
                  icon={<Navigation size={17} color={theme.colors.white} />}
                />
                <PrimaryButton
                  label="Rider chat"
                  variant="ghost"
                  onPress={() => navigation.navigate("MainTabs", { screen: "Chat" })}
                  icon={<MessageCircle size={17} color={theme.colors.white} />}
                />
              </View>
              <PrimaryButton
                label="Download summary"
                variant="ghost"
                onPress={downloadSummary}
                loading={savingSummary}
                icon={<Download size={17} color={theme.colors.white} />}
              />
            </InfoCard>
          ) : null}
        </>
      )}
    </AppScreen>
  );
}

function SummaryBlock({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.summaryBlock}>
      <Text style={[styles.summaryValue, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>{value}</Text>
      <Text style={[styles.summaryLabel, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{label}</Text>
    </View>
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
    gap: 12,
  },
  summaryBlock: {
    flex: 1,
    gap: 4,
  },
  summaryValue: {
    fontSize: 22,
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
  riderList: {
    gap: 10,
  },
  riderRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 2,
  },
  riderName: {
    fontSize: 14,
  },
  riderMeta: {
    fontSize: 12,
  },
  emptyNote: {
    fontSize: 12,
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
});
