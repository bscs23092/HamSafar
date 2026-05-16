import { X } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";
import { SeatState } from "../types";

type Props = {
  seats: SeatState[];
  selected: number[];
  onToggle: (index: number) => void;
  compact?: boolean;
  disabled?: boolean;
};

export function SeatSelector({ seats, selected, onToggle, compact = false, disabled = false }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.grid, compact && styles.compactGrid]}>
      {seats.map((seat, index) => {
        const unavailable = seat === "taken";
        const isSelected = selected.includes(index) || seat === "selected";
        return (
          <Pressable
            key={`${seat}-${index}`}
            disabled={unavailable || disabled}
            onPress={() => onToggle(index)}
            style={[
              styles.seat,
              compact && styles.compactSeat,
              {
                backgroundColor: unavailable
                  ? theme.colors.surfaceRaised
                  : isSelected
                    ? theme.colors.primary
                    : theme.colors.surfaceRaised,
                borderColor: unavailable ? theme.colors.charcoal : theme.colors.primary,
                opacity: unavailable ? 0.7 : disabled && !isSelected ? 0.85 : 1,
              },
            ]}
          >
            {unavailable ? <X size={compact ? 12 : 16} color={theme.colors.charcoal} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  compactGrid: {
    gap: 6,
  },
  seat: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  compactSeat: {
    width: 22,
    height: 22,
    borderRadius: 7,
  },
});
