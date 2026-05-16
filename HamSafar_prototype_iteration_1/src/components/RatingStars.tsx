import { Star } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = {
  rating?: number;
  size?: number;
  interactive?: boolean;
  selected?: number;
  onSelect?: (value: number) => void;
};

export function RatingStars({ rating = 5, size = 15, interactive = false, selected = 0, onSelect }: Props) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          color={theme.colors.amber}
          fill={value <= (interactive ? selected : Math.round(rating)) ? theme.colors.amber : "transparent"}
          onPress={interactive ? () => onSelect?.(value) : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 2,
    alignItems: "center",
  },
});
