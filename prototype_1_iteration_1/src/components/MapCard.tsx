import { Platform, StyleSheet, View } from "react-native";
import MapView, { AnimatedRegion, Marker, MarkerAnimated, Polyline } from "react-native-maps";

import { Coordinate, VehicleType } from "../types";
import { VehicleIcon } from "./VehicleIcon";
import { useTheme } from "../theme/ThemeProvider";

type Props = {
  route: Coordinate[];
  height?: number;
  currentPosition?: Coordinate | AnimatedRegion;
  dashed?: boolean;
  vehicleType?: VehicleType;
};

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#0a1818" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca7a7" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0a1818" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#008080" }, { lightness: -35 }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", stylers: [{ color: "#061111" }] },
];

export function MapCard({ route, height = 220, currentPosition, dashed = false, vehicleType = "sedan" }: Props) {
  const theme = useTheme();
  const initial = route[0] ?? { latitude: 31.5204, longitude: 74.3587 };

  if (Platform.OS === "web") {
    return (
      <View style={[styles.fallback, { height, backgroundColor: theme.colors.mapBackground }]}>
        <View style={[styles.fakeRoad, styles.fakeRoadOne, { backgroundColor: theme.colors.primary }]} />
        <View style={[styles.fakeRoad, styles.fakeRoadTwo, { backgroundColor: theme.colors.primary }]} />
        <View style={[styles.pin, styles.pinOne, { borderColor: theme.colors.primary }]} />
        <View style={[styles.pin, styles.pinTwo, { borderColor: theme.colors.white }]} />
        <View style={styles.webVehicle}>
          <VehicleIcon type={vehicleType} size={40} />
        </View>
        <View style={[styles.pulse, { borderColor: theme.colors.primary }]} />
      </View>
    );
  }

  return (
    <View style={[styles.frame, { height }]}>
      <MapView
        style={styles.map}
        customMapStyle={darkMapStyle}
        initialRegion={{
          latitude: initial.latitude,
          longitude: initial.longitude,
          latitudeDelta: 0.11,
          longitudeDelta: 0.11,
        }}
      >
        <Polyline
          coordinates={route}
          strokeColor={theme.colors.primary}
          strokeWidth={4}
          lineDashPattern={dashed ? [10, 8] : undefined}
        />
        {route[0] ? <Marker coordinate={route[0]} pinColor={theme.colors.primary} /> : null}
        {route[route.length - 1] ? <Marker coordinate={route[route.length - 1]} pinColor={theme.colors.white} /> : null}
        {currentPosition ? (
          <MarkerAnimated coordinate={currentPosition} anchor={{ x: 0.5, y: 0.5 }}>
            <View style={[styles.vehicleMarker, { backgroundColor: theme.colors.background, borderColor: theme.colors.primary }]}>
              <VehicleIcon type={vehicleType} size={32} />
            </View>
          </MarkerAnimated>
        ) : null}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: "hidden",
    borderRadius: 18,
  },
  map: {
    flex: 1,
  },
  fallback: {
    overflow: "hidden",
    position: "relative",
    borderRadius: 18,
  },
  fakeRoad: {
    position: "absolute",
    height: 3,
    opacity: 0.65,
    borderRadius: 4,
  },
  fakeRoadOne: {
    width: "95%",
    top: "45%",
    left: "-8%",
    transform: [{ rotate: "-18deg" }],
  },
  fakeRoadTwo: {
    width: "80%",
    top: "58%",
    right: "-16%",
    transform: [{ rotate: "25deg" }],
  },
  pin: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    backgroundColor: "#0a1818",
  },
  pinOne: {
    left: "22%",
    top: "42%",
  },
  pinTwo: {
    right: "20%",
    bottom: "28%",
  },
  pulse: {
    position: "absolute",
    left: "18%",
    top: "37%",
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    opacity: 0.45,
  },
  webVehicle: {
    position: "absolute",
    left: "42%",
    top: "46%",
    transform: [{ rotate: "10deg" }],
  },
  vehicleMarker: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
