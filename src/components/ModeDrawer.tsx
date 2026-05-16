import { MoonStar, SunMedium, UserRound, CarFront, X } from "lucide-react-native";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { PrimaryButton } from "./PrimaryButton";

export function ModeDrawer() {
  const theme = useTheme();
  const { currentUser, userMode, sidebarOpen, closeSidebar, setUserMode } = useHamSafar();

  return (
    <Modal visible={sidebarOpen} animationType="fade" transparent onRequestClose={closeSidebar}>
      <View style={styles.root}>
        <View style={[styles.panel, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
          <View style={styles.header}>
            <View style={[styles.avatar, { backgroundColor: currentUser.avatarColor, borderColor: theme.colors.primary }]}>
              <Text style={[styles.initials, { color: "#ffffff", fontFamily: theme.fonts.heading }]}>
                {currentUser.initials}
              </Text>
            </View>
            <View style={styles.copy}>
              <Text style={[styles.name, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
                {currentUser.name}
              </Text>
              <Text style={[styles.sub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                {currentUser.city} | {userMode === "driver" ? "Driver mode" : "Passenger mode"}
              </Text>
            </View>
            <Pressable onPress={closeSidebar} style={[styles.close, { borderColor: theme.colors.charcoal }]}>
              <X size={18} color={theme.colors.white} />
            </Pressable>
          </View>

          <View style={styles.modeStack}>
            <ModeOption
              icon={<UserRound size={18} color={userMode === "passenger" ? theme.colors.white : theme.colors.primary} />}
              title="Passenger"
              subtitle="Search, book, track, and rate rides."
              active={userMode === "passenger"}
              onPress={() => {
                setUserMode("passenger");
                closeSidebar();
              }}
            />
            <ModeOption
              icon={<CarFront size={18} color={userMode === "driver" ? theme.colors.white : theme.colors.primary} />}
              title="Driver"
              subtitle="Post trips, manage riders, and monitor earnings."
              active={userMode === "driver"}
              onPress={() => {
                setUserMode("driver");
                closeSidebar();
              }}
            />
          </View>

          <View style={[styles.themeCard, { borderColor: theme.colors.charcoal, backgroundColor: theme.colors.surfaceRaised }]}>
            <View style={styles.themeCopy}>
              <Text style={[styles.themeTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                Theme
              </Text>
              <Text style={[styles.themeSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                Switch between the current dark look and a light daytime view.
              </Text>
            </View>
            <PrimaryButton
              label={theme.mode === "dark" ? "Light mode" : "Dark mode"}
              variant="ghost"
              onPress={theme.toggleMode}
              icon={theme.mode === "dark" ? <SunMedium size={17} color={theme.colors.white} /> : <MoonStar size={17} color={theme.colors.white} />}
            />
          </View>
        </View>
        <Pressable style={[styles.scrim, { backgroundColor: theme.colors.overlay }]} onPress={closeSidebar} />
      </View>
    </Modal>
  );
}

function ModeOption({
  icon,
  title,
  subtitle,
  active,
  onPress,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.option,
        {
          borderColor: active ? theme.colors.primary : theme.colors.charcoal,
          backgroundColor: active ? theme.colors.primary : theme.colors.surfaceRaised,
        },
      ]}
    >
      <View style={styles.optionIcon}>{icon}</View>
      <View style={styles.optionCopy}>
        <Text style={[styles.optionTitle, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>{title}</Text>
        <Text style={[styles.optionSub, { color: active ? "rgba(255,255,255,0.82)" : theme.colors.muted, fontFamily: theme.fonts.body }]}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: "row",
    alignItems: "stretch",
  },
  scrim: {
    flex: 1,
  },
  panel: {
    width: "84%",
    maxWidth: 360,
    borderRightWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 54,
    gap: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 16,
  },
  copy: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 18,
  },
  sub: {
    fontSize: 12,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  modeStack: {
    gap: 12,
  },
  option: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    gap: 12,
  },
  optionIcon: {
    paddingTop: 2,
  },
  optionCopy: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    fontSize: 16,
  },
  optionSub: {
    fontSize: 12,
    lineHeight: 18,
  },
  themeCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 14,
  },
  themeCopy: {
    gap: 4,
  },
  themeTitle: {
    fontSize: 15,
  },
  themeSub: {
    fontSize: 12,
    lineHeight: 18,
  },
});
