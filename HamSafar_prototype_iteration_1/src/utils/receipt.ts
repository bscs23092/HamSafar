import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Alert, Platform } from "react-native";

import { Booking, Ride, User } from "../types";

function buildReceiptText(ride: Ride, booking: Booking | undefined, user: User) {
  const lines = [
    "HAMSAFAR - TRIP RECEIPT",
    "========================",
    `${booking ? "Passenger" : "Profile"}: ${user.name}`,
    `Route: ${ride.origin.label} to ${ride.destination.label}`,
    ride.stops.length > 0 && ride.stops[0]?.label !== "No stop"
      ? `Stops: ${ride.stops.map((s) => s.label).join(", ")}`
      : null,
    `Date: ${ride.date}`,
    `Time: ${ride.time}`,
    `Distance: ${ride.distanceKm} km | ${ride.durationMin} min`,
    `Fare per seat: Rs ${ride.pricePerSeat}`,
    booking ? `Seats booked: ${booking.selectedSeats.length}` : null,
    booking ? `Total: Rs ${ride.pricePerSeat * booking.selectedSeats.length}` : null,
    `Status: ${ride.status}`,
    `Receipt ID: ${booking?.id ?? ride.id}`,
    `Generated: ${new Date().toLocaleString()}`,
    "",
    "This is a mock receipt for prototype purposes.",
  ];
  return lines.filter(Boolean).join("\n");
}

export async function saveReceiptToDevice(ride: Ride, user: User, booking?: Booking) {
  const content = buildReceiptText(ride, booking, user);
  const fileName = `hamsafar-receipt-${ride.id}-${Date.now()}.txt`;
  const directory = FileSystem.documentDirectory ?? FileSystem.cacheDirectory;

  if (!directory) {
    Alert.alert("Could not save receipt", "File storage is not available on this device.");
    return null;
  }

  const fileUri = `${directory}${fileName}`;
  await FileSystem.writeAsStringAsync(fileUri, content, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  if (Platform.OS !== "web" && (await Sharing.isAvailableAsync())) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "text/plain",
      dialogTitle: "Save HamSafar receipt",
      UTI: "public.plain-text",
    });
  }

  return fileUri;
}
