import { useState } from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { ShieldCheck, Users, Wallet } from "lucide-react-native";

import { MapCard } from "../components/MapCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { VehicleIcon } from "../components/VehicleIcon";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

const slides = [
  {
    title: "Verified carpools",
    copy: "CNIC, phone, and email checks before anyone can host or request a seat.",
    icon: ShieldCheck,
  },
  {
    title: "Safety-first rides",
    copy: "Live tracking, route deviation alerts, and women-focused matching controls.",
    icon: Users,
  },
  {
    title: "Fair daily costs",
    copy: "Transparent seat pricing and recurring commute setup for Pakistani routes.",
    icon: Wallet,
  },
];

const onboardingRoute = [
  { latitude: 31.4671, longitude: 74.3857 },
  { latitude: 31.4898, longitude: 74.332 },
  { latitude: 31.5203, longitude: 74.2954 },
];

export function OnboardingScreen() {
  const theme = useTheme();
  const { setAuthStage } = useHamSafar();
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const Icon = slide.icon;

  function next() {
    if (index < slides.length - 1) {
      setIndex(index + 1);
      return;
    }
    setAuthStage("auth");
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <View style={styles.mapBg}>
        <MapCard route={onboardingRoute} height={Dimensions.get("window").height} dashed />
        <View style={[styles.mapOverlay, { backgroundColor: "rgba(0,0,0,0.62)" }]} />
      </View>

      <View style={styles.brand}>
        <VehicleIcon size={82} />
        <Text style={[styles.wordmark, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
          HamSafar
        </Text>
        <Text style={[styles.urdu, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>
          Fellow traveller
        </Text>
      </View>

      <View style={[styles.panel, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
        <Icon size={30} color={theme.colors.primary} />
        <Text style={[styles.slideTitle, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
          {slide.title}
        </Text>
        <Text style={[styles.slideCopy, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
          {slide.copy}
        </Text>
        <View style={styles.dots}>
          {slides.map((item, dotIndex) => (
            <View
              key={item.title}
              style={[
                styles.dot,
                {
                  width: dotIndex === index ? 22 : 8,
                  backgroundColor: dotIndex === index ? theme.colors.primary : theme.colors.charcoal,
                },
              ]}
            />
          ))}
        </View>
        <PrimaryButton label={index === slides.length - 1 ? "Get Started" : "Next"} onPress={next} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "space-between",
    padding: 20,
  },
  mapBg: {
    ...StyleSheet.absoluteFillObject,
  },
  mapOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  brand: {
    marginTop: 96,
    alignItems: "center",
    gap: 8,
  },
  wordmark: {
    fontSize: 32,
    lineHeight: 38,
  },
  urdu: {
    fontSize: 15,
  },
  panel: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    gap: 12,
    marginBottom: 16,
  },
  slideTitle: {
    fontSize: 22,
  },
  slideCopy: {
    fontSize: 14,
    lineHeight: 21,
  },
  dots: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 4,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
});
