import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";
import { VehicleType } from "../types";

type Props = {
  type?: VehicleType;
  size?: number;
  color?: string;
};

export function VehicleIcon({ type = "sedan", size = 56, color }: Props) {
  const theme = useTheme();
  const stroke = color ?? theme.colors.primary;

  const iconName =
    type === "bike"
      ? "bike"
      : type === "rickshaw"
        ? "rickshaw"
        : type === "van"
          ? "van-passenger"
          : type === "suv"
            ? "car-side"
            : type === "hatchback"
              ? "car-hatchback"
              : "car-estate";

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <MaterialCommunityIcons name={iconName as any} size={size} color={stroke} />
    </View>
  );
}
