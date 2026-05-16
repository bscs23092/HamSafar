import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Camera, Fingerprint, IdCard, ShieldCheck } from "lucide-react-native";

import { AppScreen } from "../components/AppScreen";
import { InfoCard } from "../components/InfoCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { UserGender } from "../types";

const genderOptions: Array<{ label: string; value: UserGender }> = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Prefer not", value: "prefer_not_to_say" },
];

export function VerificationScreen() {
  const theme = useTheme();
  const { verifyIdentity } = useHamSafar();
  const [gender, setGender] = useState<UserGender>("male");
  const [frontUploaded, setFrontUploaded] = useState(false);
  const [backUploaded, setBackUploaded] = useState(false);
  const [loading, setLoading] = useState(false);

  async function complete() {
    setLoading(true);
    await verifyIdentity(gender);
    setLoading(false);
  }

  return (
    <AppScreen
      header={
        <SectionHeader
          title="Verify identity"
          subtitle="Prototype verification is connected to the local backend state and unlocks the app."
        />
      }
    >
      <InfoCard>
        <View style={styles.progress}>
          {[true, frontUploaded, backUploaded].map((done, index) => (
            <View
              key={index}
              style={[
                styles.progressItem,
                { backgroundColor: done ? theme.colors.primary : theme.colors.charcoal },
              ]}
            />
          ))}
        </View>
        <View style={styles.otpRow}>
          {Array.from({ length: 6 }).map((_, index) => (
            <View key={index} style={[styles.otpBox, { borderColor: theme.colors.charcoal }]}>
              <Text style={[styles.otp, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
                {index < 4 ? String(index + 2) : ""}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.helperRow}>
          <Fingerprint size={18} color={theme.colors.primary} />
          <Text style={[styles.helper, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            OTP accepted for prototype testing. CNIC upload buttons simulate OCR slots.
          </Text>
        </View>
      </InfoCard>

      <InfoCard>
        <SectionHeader title="CNIC upload" subtitle="Front and back images are required before publishing or booking." />
        <UploadBox label="Front side" active={frontUploaded} onPress={() => setFrontUploaded(true)} />
        <UploadBox label="Back side" active={backUploaded} onPress={() => setBackUploaded(true)} />
      </InfoCard>

      <InfoCard>
        <SectionHeader title="Safety profile" subtitle="Gender is used for women-only and preference matching." />
        <View style={styles.pills}>
          {genderOptions.map((option) => (
            <Pill
              key={option.value}
              label={option.label}
              active={gender === option.value}
              onPress={() => setGender(option.value)}
            />
          ))}
        </View>
        <PrimaryButton
          label="Activate profile"
          onPress={complete}
          loading={loading}
          disabled={!frontUploaded || !backUploaded}
          icon={<ShieldCheck size={18} color={theme.colors.white} />}
        />
      </InfoCard>
    </AppScreen>
  );
}

function UploadBox({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.upload,
        {
          borderColor: active ? theme.colors.primary : theme.colors.charcoal,
          backgroundColor: active ? "rgba(0,128,128,0.18)" : theme.colors.surfaceRaised,
        },
      ]}
    >
      {active ? <IdCard size={24} color={theme.colors.primary} /> : <Camera size={24} color={theme.colors.primary} />}
      <Text style={[styles.uploadText, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
        {active ? `${label} uploaded` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: "row",
    gap: 8,
  },
  progressItem: {
    flex: 1,
    height: 5,
    borderRadius: 3,
  },
  otpRow: {
    flexDirection: "row",
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 52,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  otp: {
    fontSize: 18,
  },
  helperRow: {
    flexDirection: "row",
    gap: 9,
    alignItems: "flex-start",
  },
  helper: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  upload: {
    minHeight: 88,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  uploadText: {
    fontSize: 14,
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
});
