import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Mic, MicOff, PhoneOff, Speaker } from "lucide-react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { PrimaryButton } from "../components/PrimaryButton";
import { useTheme } from "../theme/ThemeProvider";

type CallParams = {
  contactName?: string;
  contextLabel?: string;
};

export function DemoCallScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const theme = useTheme();
  const params = (route.params ?? {}) as CallParams;
  const pulse = useRef(new Animated.Value(0)).current;
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ]),
    ).start();
  }, [pulse]);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] });

  return (
    <AppScreen>
      <View style={styles.center}>
        <Animated.View style={[styles.avatar, { transform: [{ scale }], borderColor: theme.colors.primary }]}>
          <Text style={[styles.avatarText, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>HC</Text>
        </Animated.View>
        <Text style={[styles.title, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}> 
          {params.contactName ?? "Demo call"}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}> 
          {params.contextLabel ?? "Mock call simulation"}
        </Text>
        <Text style={[styles.timer, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}> 
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
        </Text>
      </View>

      <View style={styles.actions}>
        <IconButton onPress={() => setMuted((current) => !current)}>
          {muted ? <MicOff size={19} color={theme.colors.primary} /> : <Mic size={19} color={theme.colors.primary} />}
        </IconButton>
        <IconButton onPress={() => undefined}>
          <Speaker size={19} color={theme.colors.primary} />
        </IconButton>
        <IconButton danger onPress={() => navigation.goBack()}>
          <PhoneOff size={19} color={theme.colors.white} />
        </IconButton>
      </View>

      <PrimaryButton label="End demo call" variant="danger" onPress={() => navigation.goBack()} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingTop: 24,
    paddingBottom: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,128,128,0.15)",
  },
  avatarText: {
    fontSize: 30,
  },
  title: {
    fontSize: 26,
  },
  subtitle: {
    fontSize: 13,
  },
  timer: {
    fontSize: 18,
    letterSpacing: 1.6,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    gap: 12,
    marginBottom: 16,
  },
});