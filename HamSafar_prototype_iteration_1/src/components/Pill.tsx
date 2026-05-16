import { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = {
  label: string;
  active?: boolean;
  icon?: ReactNode;
  onPress?: () => void;
};

export function Pill({ label, active = false, icon, onPress }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          opacity: pressed ? 0.76 : 1,
          backgroundColor: active ? theme.colors.primary : theme.colors.surface,
          borderColor: active ? theme.colors.primary : theme.colors.charcoal,
        },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.text,
          {
            color: active ? theme.colors.white : theme.colors.muted,
            fontFamily: theme.fonts.label,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 36,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  text: {
    fontSize: 13,
  },
});
