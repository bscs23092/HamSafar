import { useRef, useState } from "react";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { Animated, StyleSheet, Text, TextInput, View } from "react-native";
import { Check } from "lucide-react-native";

import { AppScreen } from "../components/AppScreen";
import { InfoCard } from "../components/InfoCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { RatingStars } from "../components/RatingStars";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

const tags = ["Punctual", "Clean car", "Friendly", "Safe driver"];

export function PostRideRatingScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { completeActiveRide } = useHamSafar();
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(["Safe driver"]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;

  function selectRating(value: number) {
    setRating(value);
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.12, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
  }

  function toggleTag(tag: string) {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    );
  }

  async function submit() {
    setLoading(true);
    await completeActiveRide();
    setLoading(false);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: "MainTabs",
            state: {
              index: 0,
              routes: [{ name: "Home" }],
            },
          },
        ],
      }),
    );
  }

  return (
    <AppScreen>
      <View style={styles.success}>
        <View style={[styles.check, { borderColor: theme.colors.primary }]}>
          <Check size={42} color={theme.colors.primary} />
        </View>
        <Text style={[styles.title, { color: theme.colors.white, fontFamily: theme.fonts.heading }]}>
          Ride complete
        </Text>
      </View>

      <InfoCard>
        <Animated.View style={{ transform: [{ scale }] }}>
          <RatingStars interactive selected={rating} onSelect={selectRating} size={34} />
        </Animated.View>
        <View style={styles.tags}>
          {tags.map((tag) => (
            <Pill key={tag} label={tag} active={selectedTags.includes(tag)} onPress={() => toggleTag(tag)} />
          ))}
        </View>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder="Optional comment"
          placeholderTextColor={theme.colors.muted}
          multiline
          style={[
            styles.comment,
            {
              color: theme.colors.white,
              borderColor: theme.colors.charcoal,
              fontFamily: theme.fonts.body,
            },
          ]}
        />
        <PrimaryButton label="Submit rating" onPress={submit} loading={loading} />
      </InfoCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  success: {
    alignItems: "center",
    gap: 12,
    paddingTop: 36,
  },
  check: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  comment: {
    minHeight: 96,
    textAlignVertical: "top",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
  },
});
