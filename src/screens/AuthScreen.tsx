import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import { Fingerprint, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react-native";

import { InputField } from "../components/InputField";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { VehicleIcon } from "../components/VehicleIcon";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

export function AuthScreen() {
  const theme = useTheme();
  const { startSession } = useHamSafar();
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [fullName, setFullName] = useState("Ahmed Raza");
  const [city, setCity] = useState("Lahore");
  const [phone, setPhone] = useState("+92 300 1112233");
  const [email, setEmail] = useState("ahmed@itu.edu.pk");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (fullName.trim().length < 2 || city.trim().length < 2) {
      return;
    }
    setLoading(true);
    await startSession({
      fullName,
      city,
      phone: method === "phone" ? phone : undefined,
      email: method === "email" ? email : undefined,
    });
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <VehicleIcon size={78} />
        <Text style={[styles.title, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
          HamSafar
        </Text>
        <Text style={[styles.copy, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
          Sign in to request verified carpools or post your own daily route.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
        <View style={styles.methodRow}>
          <Pill label="Phone" active={method === "phone"} icon={<Phone size={15} color={theme.colors.white} />} onPress={() => setMethod("phone")} />
          <Pill label="Email" active={method === "email"} icon={<Mail size={15} color={theme.colors.white} />} onPress={() => setMethod("email")} />
        </View>
        <InputField
          value={fullName}
          onChangeText={setFullName}
          keyboardType="default"
          placeholder="Full name"
          icon={<User size={18} color={theme.colors.primary} />}
        />
        <InputField
          value={city}
          onChangeText={setCity}
          keyboardType="default"
          placeholder="City"
          icon={<MapPin size={18} color={theme.colors.primary} />}
        />
        <InputField
          value={method === "phone" ? phone : email}
          onChangeText={method === "phone" ? setPhone : setEmail}
          keyboardType={method === "phone" ? "phone-pad" : "email-address"}
          placeholder={method === "phone" ? "+92 3XX XXXXXXX" : "you@example.com"}
          icon={method === "phone" ? <Phone size={18} color={theme.colors.primary} /> : <Mail size={18} color={theme.colors.primary} />}
        />
        <View style={styles.authRows}>
          <View style={styles.authRow}>
            <Fingerprint size={18} color={theme.colors.primary} />
            <Text style={[styles.authText, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
              Credentials are saved locally on this device for the current prototype session.
            </Text>
          </View>
          <View style={styles.authRow}>
            <ShieldCheck size={18} color={theme.colors.primary} />
            <Text style={[styles.authText, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
              Verification unlocks ride booking, posting, chat, and safety tracking.
            </Text>
          </View>
        </View>
        <PrimaryButton label="Send OTP" onPress={submit} loading={loading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    gap: 30,
  },
  header: {
    alignItems: "center",
    gap: 10,
  },
  title: {
    fontSize: 32,
  },
  copy: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  methodRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  authRows: {
    gap: 10,
  },
  authRow: {
    flexDirection: "row",
    gap: 9,
    alignItems: "flex-start",
  },
  authText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
