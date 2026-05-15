import { PropsWithChildren, createContext, useContext, useMemo } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFonts } from "expo-font";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
} from "@expo-google-fonts/poppins";

import { colors, radius, spacing, typography } from "./tokens";

type Theme = {
  colors: typeof colors;
  radius: typeof radius;
  spacing: typeof spacing;
  typography: typeof typography;
  fonts: {
    body: string;
    label: string;
    heading: string;
  };
};

const theme: Theme = {
  colors,
  radius,
  spacing,
  typography,
  fonts: {
    body: "Poppins_400Regular",
    label: "Poppins_500Medium",
    heading: "Poppins_600SemiBold",
  },
};

const ThemeContext = createContext(theme);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [loaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });

  const value = useMemo(() => theme, []);

  if (!loaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>HamSafar</Text>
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
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  loadingText: {
    color: colors.white,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 22,
  },
});
