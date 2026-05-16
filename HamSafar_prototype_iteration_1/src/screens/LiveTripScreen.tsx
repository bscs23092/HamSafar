import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MessageCircle, Phone, Send } from "lucide-react-native";
import { AnimatedRegion } from "react-native-maps";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { MapCard } from "../components/MapCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

export function LiveTripScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { activeRideId, getRide, getUser, getVehicle, safety, toggleRouteDeviation } = useHamSafar();
  const ride = activeRideId ? getRide(activeRideId) : undefined;
  const driver = ride ? getUser(ride.driverId) : undefined;
  const vehicle = ride ? getVehicle(ride.vehicleId) : undefined;
  const [sosActive, setSosActive] = useState(false);
  const livePosition = useRef(
    new AnimatedRegion({
      latitude: safety.carPosition.latitude,
      longitude: safety.carPosition.longitude,
      latitudeDelta: 0,
      longitudeDelta: 0,
    }),
  ).current;
  const [routeStep, setRouteStep] = useState(0);

  const liveEta = useMemo(() => {
    if (!ride) {
      return safety.etaMin;
    }
    const progressFactor = ride.route.length > 1 ? routeStep / (ride.route.length - 1) : 0;
    const eta = Math.max(2, Math.round(safety.etaMin * (1 - progressFactor * 0.82)));
    return safety.routeDeviation ? eta + 8 : eta;
  }, [ride, routeStep, safety.etaMin, safety.routeDeviation]);

  const liveProgress = useMemo(() => {
    if (!ride || ride.route.length < 2) {
      return safety.progress;
    }
    const base = routeStep / (ride.route.length - 1);
    return Math.max(0.12, Math.min(1, base));
  }, [ride, routeStep, safety.progress]);

  useEffect(() => {
    if (!ride) {
      return;
    }
    const timer = setInterval(() => {
      setRouteStep((current) => (current + 1) % Math.max(ride.route.length, 2));
    }, 1800);
    return () => clearInterval(timer);
  }, [ride]);

  useEffect(() => {
    if (!ride || ride.route.length === 0) {
      return;
    }
    const current = ride.route[routeStep] ?? ride.route[ride.route.length - 1];
    const next = ride.route[Math.min(routeStep + 1, ride.route.length - 1)] ?? current;
    const targetLatitude = current.latitude + (next.latitude - current.latitude) * 0.45;
    const targetLongitude = current.longitude + (next.longitude - current.longitude) * 0.45;

    livePosition
      .timing({
        latitude: targetLatitude,
        longitude: targetLongitude,
        latitudeDelta: 0,
        longitudeDelta: 0,
        duration: 1700,
        useNativeDriver: false,
      } as any)
      .start();
  }, [livePosition, ride, routeStep]);

  if (!ride || !driver) {
    return (
      <AppScreen>
        <SectionHeader title="No live ride" subtitle="Book a ride first to open live tracking." />
      </AppScreen>
    );
  }

  function triggerSos() {
    setSosActive(true);
    Alert.alert(
      "Emergency alert sent",
      "Trusted contacts, the assigned driver, and HamSafar safety support were notified in this demo flow.",
      [{ text: "OK" }],
    );
  }

  return (
    <AppScreen scroll={false}>
      <View style={styles.map}>
        <MapCard route={ride.route} height={520} currentPosition={livePosition} vehicleType={vehicle?.type} />
        <View style={[styles.eta, { backgroundColor: theme.colors.surface, borderColor: theme.colors.primary }]}>
          <Text style={[styles.etaText, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
            ETA {liveEta} min
          </Text>
        </View>
        <Pressable
          onPress={triggerSos}
          style={[styles.sos, { backgroundColor: theme.colors.danger }]}
        >
          <Text style={[styles.sosText, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
            {sosActive ? "ALERTED" : "SOS"}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.sheet, { backgroundColor: theme.colors.surface }]}>
        <SectionHeader
          title={driver.name}
          subtitle={
            sosActive
              ? "Emergency mode active | support notified"
              : safety.routeDeviation
                ? "Route changed | family notified"
                : "En route | live sharing active"
          }
        />
        <View
          style={[
            styles.sosBanner,
            {
              borderColor: sosActive ? theme.colors.danger : theme.colors.charcoal,
              backgroundColor: sosActive ? "rgba(231,76,60,0.14)" : theme.colors.surfaceRaised,
            },
          ]}
        >
          <Text style={[styles.sosBannerText, { color: theme.colors.white, fontFamily: theme.fonts.body }]}>
            {sosActive
              ? "Driver, rider circle, and support were alerted. Route monitoring stays locked until the ride ends."
              : "Tap SOS any time to simulate an emergency alert to family, driver, and support."}
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.charcoal }]}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(liveProgress * 100)}%`,
                backgroundColor: safety.routeDeviation ? theme.colors.danger : theme.colors.primary,
              },
            ]}
          />
        </View>
        <View style={styles.actionRow}>
          <IconButton onPress={() => navigation.navigate("DemoCall", { contactName: driver.name, contextLabel: "Live ride support" })}>
            <Phone size={20} color={theme.colors.primary} />
          </IconButton>
          <IconButton onPress={() => navigation.navigate("MainTabs", { screen: "Chat" })}>
            <MessageCircle size={20} color={theme.colors.primary} />
          </IconButton>
          <IconButton onPress={() => navigation.navigate("MainTabs", { screen: "Chat" })}>
            <Send size={20} color={theme.colors.primary} />
          </IconButton>
        </View>
        <PrimaryButton label="Finish ride" onPress={() => navigation.navigate("PostRideRating")} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  map: {
    height: "65%",
    marginHorizontal: -16,
    marginTop: -12,
    position: "relative",
  },
  eta: {
    position: "absolute",
    left: 16,
    top: 48,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  etaText: {
    fontSize: 13,
  },
  sos: {
    position: "absolute",
    right: 16,
    top: 46,
    height: 42,
    borderRadius: 21,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  sosText: {
    fontSize: 13,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    gap: 18,
    marginHorizontal: -16,
  },
  sosBanner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  sosBannerText: {
    fontSize: 12,
    lineHeight: 18,
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: 7,
    borderRadius: 4,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
});
