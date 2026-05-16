import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";

import { AppNavigator } from "./src/navigation/AppNavigator";
import { HamSafarProvider } from "./src/store/HamSafarContext";
import { ThemeProvider, useTheme } from "./src/theme/ThemeProvider";

function RootApp() {
  const theme = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <HamSafarProvider>
        <StatusBar style={theme.mode === "dark" ? "light" : "dark"} />
        <AppNavigator />
      </HamSafarProvider>
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootApp />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
