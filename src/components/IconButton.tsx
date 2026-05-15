import { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = {
  children: ReactNode;
  onPress: () => void;
  danger?: boolean;
};

export function IconButton({ children, onPress, danger = false }: Props) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          opacity: pressed ? 0.75 : 1,
          backgroundColor: danger ? theme.colors.danger : theme.colors.surface,
          borderColor: danger ? theme.colors.danger : theme.colors.charcoal,
        },
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
