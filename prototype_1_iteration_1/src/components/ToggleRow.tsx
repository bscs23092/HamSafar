import { StyleSheet, Switch, Text, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = {
  title: string;
  subtitle?: string;
  value: boolean;
  onChange: () => void;
};

export function ToggleRow({ title, subtitle, value, onChange }: Props) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: theme.colors.charcoal, true: theme.colors.primary }}
        thumbColor={theme.colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  copy: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 14,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
  },
});
