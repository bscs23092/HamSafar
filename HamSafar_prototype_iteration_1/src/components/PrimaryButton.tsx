import { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  variant?: "filled" | "ghost" | "danger";
};

export function PrimaryButton({
  label,
  onPress,
  icon,
  loading = false,
  disabled = false,
  variant = "filled",
}: Props) {
  const theme = useTheme();
  const isFilled = variant === "filled";
  const isDanger = variant === "danger";
  const foreground = isFilled || isDanger ? "#ffffff" : theme.colors.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          opacity: disabled ? 0.5 : pressed ? 0.78 : 1,
          backgroundColor: isDanger
            ? theme.colors.danger
            : isFilled
              ? theme.colors.primary
              : "transparent",
          borderColor: isFilled || isDanger ? "transparent" : theme.colors.primary,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, { color: foreground, fontFamily: theme.fonts.label }]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 15,
  },
});
