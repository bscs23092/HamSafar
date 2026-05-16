import { PropsWithChildren, ReactNode } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../theme/ThemeProvider";

type Props = PropsWithChildren<{
  scroll?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
}>;

export function AppScreen({ children, header, footer, scroll = true }: Props) {
  const theme = useTheme();
  const content = (
    <Pressable onPress={Keyboard.dismiss} accessible={false} style={styles.content}>
      {header}
      {children}
    </Pressable>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.safe}
      >
        <SafeAreaView edges={["top"]} style={styles.safe}>
          {scroll ? (
            <ScrollView
              contentContainerStyle={styles.scroll}
              keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
              keyboardShouldPersistTaps="handled"
            >
              {content}
            </ScrollView>
          ) : (
            content
          )}
        </SafeAreaView>
      </KeyboardAvoidingView>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    paddingBottom: 118,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 16,
  },
});
