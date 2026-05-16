import { useMemo, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Fingerprint, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react-native";

import { InputField } from "../components/InputField";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { VehicleIcon } from "../components/VehicleIcon";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

function makeDemoOtp() {
  return String(100000 + Math.floor(Math.random() * 900000));
}

export function AuthScreen() {
  const theme = useTheme();
  const { startSession } = useHamSafar();
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [fullName, setFullName] = useState("Ahmed Raza");
  const [city, setCity] = useState("Lahore");
  const [phone, setPhone] = useState("+92 300 1112233");
  const [email, setEmail] = useState("ahmed@itu.edu.pk");
  const [otp, setOtp] = useState("");
  const [sentOtp, setSentOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const identifier = method === "phone" ? phone : email;
  const identifierLabel = useMemo(
    () => (method === "phone" ? `Demo OTP sent to ${phone}` : `Demo OTP sent to ${email}`),
    [email, method, phone],
  );

  function sendOtp() {
    if (fullName.trim().length < 2 || city.trim().length < 2 || identifier.trim().length < 5) {
      return;
    }
    const nextOtp = makeDemoOtp();
    setSentOtp(nextOtp);
    setOtp("");
    setOtpSent(true);
  }

  async function verifyOtp() {
    if (otp.trim() !== sentOtp) {
      return;
    }
    setVerifying(true);
    await startSession({
      fullName,
      city,
      phone: method === "phone" ? phone : undefined,
      email: method === "email" ? email : undefined,
    });
    setVerifying(false);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.root, { backgroundColor: theme.colors.background }]}
    >
      <Pressable onPress={Keyboard.dismiss} accessible={false} style={styles.screen}>
        <View style={styles.hero}>
          <VehicleIcon size={84} />
          <Text style={[styles.title, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>HamSafar</Text>
          <Text style={[styles.copy, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            Continue with your phone or email, receive a demo OTP, then unlock the verified carpool flow.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
          <View style={styles.methodRow}>
            <Pill
              label="Phone"
              active={method === "phone"}
              icon={<Phone size={15} color={method === "phone" ? theme.colors.white : theme.colors.primary} />}
              onPress={() => setMethod("phone")}
            />
            <Pill
              label="Email"
              active={method === "email"}
              icon={<Mail size={15} color={method === "email" ? theme.colors.white : theme.colors.primary} />}
              onPress={() => setMethod("email")}
            />
          </View>

          <InputField value={fullName} onChangeText={setFullName} placeholder="Full name" icon={<User size={18} color={theme.colors.primary} />} />
          <InputField value={city} onChangeText={setCity} placeholder="City" icon={<MapPin size={18} color={theme.colors.primary} />} />
          <InputField
            value={identifier}
            onChangeText={method === "phone" ? setPhone : setEmail}
            keyboardType={method === "phone" ? "phone-pad" : "email-address"}
            placeholder={method === "phone" ? "+92 3XX XXXXXXX" : "you@example.com"}
            icon={method === "phone" ? <Phone size={18} color={theme.colors.primary} /> : <Mail size={18} color={theme.colors.primary} />}
          />

          {!otpSent ? (
            <PrimaryButton label="Send demo OTP" onPress={sendOtp} loading={loading} />
          ) : (
            <View style={styles.otpBlock}>
              <View style={[styles.otpBanner, { borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceRaised }]}>
                <Fingerprint size={18} color={theme.colors.primary} />
                <View style={styles.otpBannerCopy}>
                  <Text style={[styles.otpLabel, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                    {identifierLabel}
                  </Text>
                  <Text style={[styles.otpValue, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
                    OTP: {sentOtp}
                  </Text>
                </View>
              </View>

              <InputField
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                placeholder="Enter 6-digit OTP"
                icon={<ShieldCheck size={18} color={theme.colors.primary} />}
              />

              <View style={styles.otpActions}>
                <Pressable onPress={sendOtp}>
                  <Text style={[styles.link, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>Resend OTP</Text>
                </Pressable>
                <Text style={[styles.helper, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  Demo flow: enter the code shown above.
                </Text>
              </View>

              <PrimaryButton
                label="Verify and continue"
                onPress={verifyOtp}
                loading={verifying}
                disabled={otp.trim().length !== 6 || otp.trim() !== sentOtp}
              />
            </View>
          )}
        </View>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 28,
    justifyContent: "center",
    gap: 28,
  },
  hero: {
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
    maxWidth: 340,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    gap: 16,
  },
  methodRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  otpBlock: {
    gap: 14,
  },
  otpBanner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    gap: 10,
  },
  otpBannerCopy: {
    flex: 1,
    gap: 2,
  },
  otpLabel: {
    fontSize: 13,
  },
  otpValue: {
    fontSize: 20,
  },
  otpActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  link: {
    fontSize: 13,
  },
  helper: {
    flex: 1,
    textAlign: "right",
    fontSize: 11,
    lineHeight: 16,
  },
});
