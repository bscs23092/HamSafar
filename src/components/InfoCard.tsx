import { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = PropsWithChildren<{
  accent?: boolean;
}>;

export function InfoCard({ children, accent = false }: Props) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: accent ? theme.colors.primary : theme.colors.charcoal,
          borderLeftWidth: accent ? 3 : 1,
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
});
