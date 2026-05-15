import { useMemo, useState } from "react";
import { Bell, ChevronRight, Heart, Lock, LogOut, ShieldCheck, User } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { InfoCard } from "../components/InfoCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

const rows = [
  { section: "Account", label: "Profile", value: "92%", icon: User },
  { section: "Preferences", label: "Women safety", value: "On", icon: Heart },
  { section: "Safety", label: "Trusted contacts", value: "2", icon: ShieldCheck },
  { section: "About", label: "Notifications", value: "Enabled", icon: Bell },
  { section: "About", label: "Privacy", value: "Strict", icon: Lock },
];

export function ProfileScreen() {
  const theme = useTheme();
  const { currentUser, logout } = useHamSafar();
  const [womenSafety, setWomenSafety] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [privacyStrict, setPrivacyStrict] = useState(true);

  const actions = useMemo(
    () => ({
      Profile: () => Alert.alert("Profile", "Mock profile editor opened. Use verification and driver screens for full editing flows."),
      "Women safety": () => setWomenSafety((current) => !current),
      "Trusted contacts": () => Alert.alert("Trusted contacts", "Demo contacts: Amna, Father."),
      Notifications: () => setNotifications((current) => !current),
      Privacy: () => setPrivacyStrict((current) => !current),
    }),
    [],
  );

  return (
    <AppScreen
      header={
        <SectionHeader
          title={currentUser.name}
          subtitle={`${currentUser.city} | ${currentUser.reliabilityScore} reliability`}
          right={
            <View style={[styles.avatar, { backgroundColor: currentUser.avatarColor, borderColor: theme.colors.primary }]}>
              <Text style={[styles.initials, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
                {currentUser.initials}
              </Text>
            </View>
          }
        />
      }
    >
      <InfoCard>
        <SectionHeader title="Profile completion" subtitle="Complete verification, safety, and vehicle details." />
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.charcoal }]}>
          <View style={[styles.progressFill, { width: "92%", backgroundColor: theme.colors.primary }]} />
        </View>
      </InfoCard>

      <InfoCard>
        {rows.map((row) => {
          const Icon = row.icon;
          const value =
            row.label === "Women safety"
              ? womenSafety
                ? "On"
                : "Off"
              : row.label === "Notifications"
                ? notifications
                  ? "Enabled"
                  : "Muted"
                : row.label === "Privacy"
                  ? privacyStrict
                    ? "Strict"
                    : "Standard"
                  : row.value;
          return (
            <Pressable key={`${row.section}-${row.label}`} onPress={actions[row.label as keyof typeof actions]} style={styles.menuRow}>
              <Icon size={20} color={theme.colors.primary} />
              <View style={styles.menuCopy}>
                <Text style={[styles.menuLabel, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                  {row.label}
                </Text>
                <Text style={[styles.menuSection, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  {row.section}
                </Text>
              </View>
              <Text style={[styles.value, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{value}</Text>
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
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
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
