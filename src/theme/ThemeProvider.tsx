import { PropsWithChildren, createContext, useContext, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFonts } from "expo-font";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
} from "@expo-google-fonts/poppins";

import { darkColors, lightColors, radius, spacing, typography } from "./tokens";
import { ThemeMode } from "../types";

type Theme = {
  mode: ThemeMode;
  colors: typeof darkColors;
  radius: typeof radius;
  spacing: typeof spacing;
  typography: typeof typography;
  fonts: {
    body: string;
    label: string;
    heading: string;
  };
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<Theme>({
  mode: "dark",
  colors: darkColors,
  radius,
  spacing,
  typography,
  fonts: {
    body: "Poppins_400Regular",
    label: "Poppins_500Medium",
    heading: "Poppins_600SemiBold",
  },
  toggleMode: () => undefined,
  setMode: () => undefined,
});

export function ThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [loaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });

  const value = useMemo<Theme>(
    () => ({
      mode,
      colors: mode === "dark" ? darkColors : lightColors,
      radius,
      spacing,
      typography,
      fonts: {
        body: "Poppins_400Regular",
        label: "Poppins_500Medium",
        heading: "Poppins_600SemiBold",
      },
      toggleMode: () => setMode((current) => (current === "dark" ? "light" : "dark")),
      setMode,
    }),
    [mode],
  );

  if (!loaded) {
    return (
      <View style={[styles.loading, { backgroundColor: value.colors.background }]}>
        <ActivityIndicator size="large" color={value.colors.primary} />
        <Text style={[styles.loadingText, { color: value.colors.white }]}>HamSafar</Text>
      </View>
    );
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  loadingText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 22,
  },
});
