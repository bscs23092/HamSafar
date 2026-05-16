import { ChevronRight, Heart, Lock, LogOut, Menu, MoonStar, ShieldCheck, SunMedium, User } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

export function ProfileScreen() {
  const theme = useTheme();
  const { currentUser, logout, openSidebar } = useHamSafar();

  const rows = [
    { section: "Account", label: "Profile details", value: "92%", icon: User, action: () => Alert.alert("Profile", "Passenger profile editor opened.") },
    { section: "Preferences", label: "Women safety", value: "On", icon: Heart, action: () => Alert.alert("Women safety", "Women-safe matching stays enabled in demo mode.") },
    { section: "Safety", label: "Trusted contacts", value: "2", icon: ShieldCheck, action: () => Alert.alert("Trusted contacts", "Demo contacts: Amna and Father.") },
    { section: "Theme", label: "Appearance", value: theme.mode === "dark" ? "Dark" : "Light", icon: theme.mode === "dark" ? MoonStar : SunMedium, action: theme.toggleMode },
    { section: "About", label: "Privacy", value: "Strict", icon: Lock, action: () => Alert.alert("Privacy", "Strict privacy mode is enabled.") },
  ];

  return (
    <AppScreen
      header={
        <View style={styles.headerStack}>
          <View style={styles.headerTop}>
            <IconButton onPress={openSidebar}>
              <Menu size={20} color={theme.colors.primary} />
            </IconButton>
            <View style={[styles.avatarShell, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.charcoal }]}>
              <View style={[styles.avatar, { backgroundColor: currentUser.avatarColor, borderColor: theme.colors.primary }]}>
                <Text style={[styles.initials, { color: "#ffffff", fontFamily: theme.fonts.heading }]}>
                  {currentUser.initials}
                </Text>
              </View>
            </View>
          </View>
          <SectionHeader title={currentUser.name} subtitle="Passenger profile" />
        </View>
      }
    >
      <InfoCard>
        <SectionHeader title="Profile completion" subtitle="Verification, safety preferences, and trusted contact setup." />
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.charcoal }]}>
          <View style={[styles.progressFill, { width: "92%", backgroundColor: theme.colors.primary }]} />
        </View>
      </InfoCard>

      <InfoCard>
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <Pressable key={`${row.section}-${row.label}`} onPress={row.action} style={styles.menuRow}>
              <Icon size={20} color={theme.colors.primary} />
              <View style={styles.menuCopy}>
                <Text style={[styles.menuLabel, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>{row.label}</Text>
                <Text style={[styles.menuSection, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{row.section}</Text>
              </View>
              <Text style={[styles.value, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{row.value}</Text>
              <ChevronRight size={18} color={theme.colors.charcoal} />
            </Pressable>
          );
        })}
      </InfoCard>

      <PrimaryButton label="Logout" variant="danger" onPress={logout} icon={<LogOut size={18} color={theme.colors.white} />} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  headerStack: {
    gap: 12,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  avatarShell: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 18,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 7,
  },
  menuCopy: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 14,
  },
  menuSection: {
    fontSize: 11,
  },
  value: {
    fontSize: 12,
  },
});
