import { useEffect, useRef, useState } from "react";
import { Dimensions, Animated, Easing, StyleSheet, Text, View } from "react-native";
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
  const hamX = useRef(new Animated.Value(-84)).current;
  const safarX = useRef(new Animated.Value(84)).current;
  const brandOpacity = useRef(new Animated.Value(0)).current;
  const panelIntroY = useRef(new Animated.Value(22)).current;
  const panelOpacity = useRef(new Animated.Value(0)).current;
  const slideOpacity = useRef(new Animated.Value(1)).current;
  const slideY = useRef(new Animated.Value(0)).current;
  const transitioning = useRef(false);
  const slide = slides[index];
  const Icon = slide.icon;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(hamX, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(safarX, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(brandOpacity, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(panelIntroY, {
          toValue: 0,
          duration: 560,
          delay: 120,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(panelOpacity, {
          toValue: 1,
          duration: 520,
          delay: 120,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [brandOpacity, hamX, panelIntroY, panelOpacity, safarX]);

  useEffect(() => {
    if (index >= slides.length - 1) {
      return;
    }
    const timer = setTimeout(() => {
      transitionTo(index + 1);
    }, 2600);
    return () => clearTimeout(timer);
  }, [index]);

  function transitionTo(nextIndex: number) {
    if (transitioning.current || nextIndex === index || nextIndex < 0 || nextIndex >= slides.length) {
      return;
    }
    transitioning.current = true;
    Animated.parallel([
      Animated.timing(slideOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(slideY, {
        toValue: 10,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIndex(nextIndex);
      slideY.setValue(-10);
      Animated.parallel([
        Animated.timing(slideOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideY, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {
        transitioning.current = false;
      });
    });
  }

  function next() {
    if (index < slides.length - 1) {
      transitionTo(index + 1);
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

      <Animated.View style={[styles.brand, { opacity: brandOpacity }]}>
        <VehicleIcon size={82} />
        <View style={styles.wordmarkRow}>
          <Animated.Text
            style={[
              styles.wordmark,
              {
                color: theme.colors.white,
                fontFamily: theme.fonts.heading,
                transform: [{ translateX: hamX }],
              },
            ]}
          >
            Ham
          </Animated.Text>
          <Animated.Text
            style={[
              styles.wordmark,
              {
                color: theme.colors.white,
                fontFamily: theme.fonts.heading,
                transform: [{ translateX: safarX }],
              },
            ]}
          >
            Safar
          </Animated.Text>
        </View>
        <Text style={[styles.urdu, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>
          Fellow traveller
        </Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.panel,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.charcoal,
            opacity: panelOpacity,
            transform: [{ translateY: panelIntroY }],
          },
        ]}
      >
        <Animated.View
          style={{
            opacity: slideOpacity,
            transform: [{ translateY: slideY }],
            gap: 12,
          }}
        >
          <Icon size={30} color={theme.colors.primary} />
          <Text style={[styles.slideTitle, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
            {slide.title}
          </Text>
          <Text style={[styles.slideCopy, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            {slide.copy}
          </Text>
        </Animated.View>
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
      </Animated.View>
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
  wordmarkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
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
