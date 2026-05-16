import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Calendar, Car, Clock, Menu, Users } from "lucide-react-native";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { api } from "../services/backend";
import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { InputField } from "../components/InputField";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { RoutePicker } from "../components/RoutePicker";
import { SectionHeader } from "../components/SectionHeader";
import { ToggleRow } from "../components/ToggleRow";
import { VehicleIcon } from "../components/VehicleIcon";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { calculateSuggestedPrice } from "../utils/pricing";
import { RideScope } from "../types";

const dates = ["Fri 15", "Sat 16", "Sun 17", "Mon 18", "Tue 19"];
const times = ["07:30", "08:00", "08:30", "09:00", "17:30"];
const prefs = ["AC", "Music", "Luggage", "Charging"];

export function AddTripScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { vehicles, postRide, currentUser, openSidebar } = useHamSafar();
  const [draft, setDraft] = useState(api.defaultDraft);
  const [loading, setLoading] = useState(false);

  const suggestedPrice = calculateSuggestedPrice(
    draft.origin,
    draft.destination,
    draft.seats,
    draft.stops,
  );

  useEffect(() => {
    setDraft((current) => ({
      ...current,
      price: String(suggestedPrice),
    }));
  }, [suggestedPrice, draft.origin, draft.destination, draft.seats, draft.stops.join("|")]);

  function togglePref(pref: string) {
    setDraft((current) => ({
      ...current,
      preferences: current.preferences.includes(pref)
        ? current.preferences.filter((item) => item !== pref)
        : [...current.preferences, pref],
    }));
  }

  async function submit() {
    setLoading(true);
    try {
      await postRide(draft);
      navigation.navigate("DriverDashboard");
    } catch (error) {
      Alert.alert("Could not post ride", error instanceof Error ? error.message : "Please check your trip details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen
      header={
        <View style={styles.headerRow}>
          <IconButton onPress={openSidebar}>
            <Menu size={20} color={theme.colors.primary} />
          </IconButton>
          <SectionHeader title="Post a ride" subtitle="Set your route, seats, and vehicle for passengers to book." />
        </View>
      }
    >
      <InfoCard>
        <SectionHeader title="Trip type" />
        <View style={styles.strip}>
          {(["campus", "city", "intercity"] as RideScope[]).map((scope) => (
            <Pill
              key={scope}
              label={scope === "campus" ? "Campus" : scope === "city" ? "City" : "Intercity"}
              active={draft.scope === scope}
              onPress={() => setDraft({ ...draft, scope })}
            />
          ))}
        </View>
      </InfoCard>

      <InfoCard>
        <SectionHeader title="Route" subtitle="Map opens by default. Tap From or To to pick a location." />
        <RoutePicker
          mapHeight={220}
          value={{ origin: draft.origin, destination: draft.destination, stops: draft.stops }}
          onChange={({ origin, destination, stops }) =>
            setDraft({ ...draft, origin, destination, stops })
          }
        />
      </InfoCard>

      <InfoCard>
        <SectionHeader title="Schedule" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
          {dates.map((date) => (
            <Pill key={date} label={date} active={draft.date === date} onPress={() => setDraft({ ...draft, date })} icon={<Calendar size={14} color={draft.date === date ? theme.colors.white : theme.colors.primary} />} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
          {times.map((time) => (
            <Pill key={time} label={time} active={draft.time === time} onPress={() => setDraft({ ...draft, time })} icon={<Clock size={14} color={draft.time === time ? theme.colors.white : theme.colors.primary} />} />
          ))}
        </ScrollView>
      </InfoCard>

      <InfoCard>
        <SectionHeader
          title="Seats and price"
          subtitle={`Suggested: Rs ${suggestedPrice} per seat (updates with route & seats)`}
        />
        <View style={styles.stepper}>
          <Users size={20} color={theme.colors.primary} />
          {[1, 2, 3, 4, 5].map((count) => (
            <Pill key={count} label={`${count}`} active={draft.seats === count} onPress={() => setDraft({ ...draft, seats: count })} />
          ))}
        </View>
        <InputField
          value={draft.price}
          onChangeText={(price) => setDraft({ ...draft, price })}
          keyboardType="number-pad"
          icon={<Text style={[styles.rs, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>Rs</Text>}
        />
      </InfoCard>

      <InfoCard>
        <SectionHeader title="Vehicle" />
        {vehicles.map((vehicle) => {
          const vanLayout = vehicle.type === "van";
          const selected = draft.vehicleId === vehicle.id;
          return (
            <Pressable
              key={vehicle.id}
              onPress={() => setDraft({ ...draft, vehicleId: vehicle.id })}
              style={[
                vanLayout ? styles.vanRow : styles.vehicleRow,
                {
                  borderColor: selected ? theme.colors.primary : theme.colors.charcoal,
                  backgroundColor: selected ? "rgba(0,128,128,0.16)" : theme.colors.surfaceRaised,
                },
              ]}
            >
              <View style={vanLayout ? styles.vanIconWrap : undefined}>
                <VehicleIcon type={vehicle.type} size={vanLayout ? 48 : 52} />
              </View>
              <View style={[styles.vehicleCopy, vanLayout && styles.vanCopy]}>
                <Text style={[styles.vehicleTitle, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
                  {vehicle.make} {vehicle.model}
                </Text>
                <Text style={[styles.vehicleSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  {vehicle.color} | {vehicle.plate}
                </Text>
                {vanLayout ? (
                  <Text style={[styles.vanMeta, { color: theme.colors.primary, fontFamily: theme.fonts.body }]}>
                    {vehicle.seats} seats | Shared commute van
                  </Text>
                ) : (
                  <Text style={[styles.vehicleSub, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                    {vehicle.seats} seats
                  </Text>
                )}
              </View>
              {selected ? <Car size={18} color={theme.colors.primary} /> : null}
            </Pressable>
          );
        })}
      </InfoCard>

      <InfoCard>
        <SectionHeader title="Preferences" />
        <View style={styles.strip}>
          {prefs.map((pref) => (
            <Pill key={pref} label={pref} active={draft.preferences.includes(pref)} onPress={() => togglePref(pref)} />
          ))}
        </View>
        {currentUser.gender === "female" ? (
          <ToggleRow
            title="Ladies only"
            subtitle="Only female passengers can request seats for this ride."
            value={draft.ladiesOnly}
            onChange={() => setDraft({ ...draft, ladiesOnly: !draft.ladiesOnly })}
          />
        ) : null}
        <PrimaryButton label="Post ride as driver" onPress={submit} loading={loading} />
      </InfoCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  strip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rs: {
    fontSize: 15,
  },
  vehicleRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  vanRow: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginBottom: 12,
  },
  vanIconWrap: {
    paddingTop: 4,
  },
  vehicleCopy: {
    flex: 1,
    gap: 4,
  },
  vanCopy: {
    gap: 6,
  },
  vehicleTitle: {
    fontSize: 15,
  },
  vehicleSub: {
    fontSize: 12,
  },
  vanMeta: {
    fontSize: 12,
    marginTop: 2,
  },
});
