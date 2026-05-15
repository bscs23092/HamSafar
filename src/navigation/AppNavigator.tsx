import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Car, Home, MessageCircle, Plus, Route, User } from "lucide-react-native";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { AddTripScreen } from "../screens/AddTripScreen";
import { AuthScreen } from "../screens/AuthScreen";
import { BookingDetailScreen } from "../screens/BookingDetailScreen";
import { DemoCallScreen } from "../screens/DemoCallScreen";
import { ChatScreen } from "../screens/ChatScreen";
import { DriverDashboardScreen } from "../screens/DriverDashboardScreen";
import { DriverProfileScreen } from "../screens/DriverProfileScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { LiveTripScreen } from "../screens/LiveTripScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { PostRideRatingScreen } from "../screens/PostRideRatingScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { RidesScreen } from "../screens/RidesScreen";
import { SearchSheetScreen } from "../screens/SearchSheetScreen";
import { VerificationScreen } from "../screens/VerificationScreen";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          left: 14,
          right: 14,
          bottom: 14,
          height: 72,
          borderRadius: 36,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.primary,
          borderWidth: 1,
          paddingHorizontal: 12,
        },
        tabBarIcon: ({ focused }) => {
          const color = focused ? theme.colors.primary : theme.colors.charcoal;
          const iconProps = { size: focused ? 23 : 22, color, strokeWidth: 1.8 };
          const icon =
            route.name === "Home" ? (
              <Home {...iconProps} />
            ) : route.name === "MyRides" ? (
              <Route {...iconProps} />
            ) : route.name === "AddTrip" ? (
              <View style={[styles.addCircle, { backgroundColor: theme.colors.primary }]}>
                <Plus size={28} color={theme.colors.white} strokeWidth={2.4} />
              </View>
            ) : route.name === "Chat" ? (
              <MessageCircle {...iconProps} />
            ) : (
              <User {...iconProps} />
            );

          return (
            <View style={styles.tabItem}>
              {icon}
              {focused && route.name !== "AddTrip" ? (
                <Text style={[styles.tabLabel, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>
                  {route.name === "MyRides"
                    ? "Rides"
                    : route.name === "Home"
                      ? "Find"
                      : route.name === "Chat"
                        ? "Chat"
                        : route.name}
                </Text>
              ) : route.name === "AddTrip" && focused ? (
                <Text style={[styles.tabLabel, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>
                  Drive
                </Text>
              ) : null}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="MyRides" component={RidesScreen} />
      <Tab.Screen name="AddTrip" component={AddTripScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const theme = useTheme();
  const { authStage, loading } = useHamSafar();

  if (loading) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.colors.background }]}>
        <Car size={42} color={theme.colors.primary} />
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer
      theme={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.colors.background,
          card: theme.colors.background,
          text: theme.colors.white,
          border: theme.colors.charcoal,
          primary: theme.colors.primary,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {authStage === "onboarding" ? <Stack.Screen name="Onboarding" component={OnboardingScreen} /> : null}
        {authStage === "auth" ? <Stack.Screen name="Auth" component={AuthScreen} /> : null}
        {authStage === "verify" ? <Stack.Screen name="Verification" component={VerificationScreen} /> : null}
        {authStage === "app" ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="SearchSheet" component={SearchSheetScreen} />
            <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
            <Stack.Screen name="LiveTrip" component={LiveTripScreen} />
            <Stack.Screen name="DemoCall" component={DemoCallScreen} />
            <Stack.Screen name="PostRideRating" component={PostRideRatingScreen} />
            <Stack.Screen name="DriverDashboard" component={DriverDashboardScreen} />
            <Stack.Screen name="DriverProfile" component={DriverProfileScreen} />
          </>
        ) : null}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 44,
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    lineHeight: 13,
  },
  addCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -20,
  },
});
