import { ReactNode } from "react";
import { Keyboard, StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  icon?: ReactNode;
  keyboardType?: "default" | "number-pad" | "phone-pad" | "email-address";
};

export function InputField({ value, onChangeText, placeholder, icon, keyboardType = "default" }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.field, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
      {icon}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={Keyboard.dismiss}
        blurOnSubmit
        placeholder={placeholder}
        placeholderTextColor={theme.colors.muted}
        keyboardType={keyboardType}
        returnKeyType="done"
        style={[styles.input, { color: theme.colors.white, fontFamily: theme.fonts.body }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 14,
  },
});
