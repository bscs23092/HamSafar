import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = {
  origin: string;
  destination: string;
  distanceLabel?: string;
};

export function RouteTimeline({ origin, destination, distanceLabel }: Props) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dotFilled, { backgroundColor: theme.colors.primary }]} />
        <View style={[styles.line, { backgroundColor: theme.colors.primary }]} />
        <View style={[styles.dotHollow, { borderColor: theme.colors.primary }]} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.place, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>{origin}</Text>
        <Text style={[styles.km, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>{distanceLabel}</Text>
        <Text style={[styles.place, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>{destination}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
  },
  rail: {
    width: 18,
    alignItems: "center",
    paddingVertical: 3,
  },
  dotFilled: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  line: {
    width: 2,
    height: 38,
    marginVertical: 4,
  },
  dotHollow: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  copy: {
    flex: 1,
    gap: 8,
  },
  place: {
    fontSize: 14,
  },
  km: {
    fontSize: 12,
  },
});
