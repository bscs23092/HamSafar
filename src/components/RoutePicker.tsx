import { useMemo, useState } from "react";
import { ArrowUpDown, MapPin, Plus, X } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { MapCard } from "./MapCard";
import { InputField } from "./InputField";
import { useTheme } from "../theme/ThemeProvider";
import { Coordinate } from "../types";
import { estimateRouteDistanceKm } from "../utils/pricing";

import { CANONICAL_LOCATIONS, normalizeLocationLabel } from "../utils/routeMatching";

const MOCK_LOCATIONS = [...CANONICAL_LOCATIONS];

const LOCATION_COORDS: Record<string, Coordinate> = {
  "DHA Phase 6": { latitude: 31.4671, longitude: 74.3857 },
  "ITU Lahore": { latitude: 31.5203, longitude: 74.2954 },
  "Johar Town": { latitude: 31.4699, longitude: 74.2728 },
  "Gulberg Main Blvd": { latitude: 31.5157, longitude: 74.3431 },
  "Model Town": { latitude: 31.4714, longitude: 74.3152 },
};

export type RouteSelection = {
  origin: string;
  destination: string;
  stops: string[];
};

type Props = {
  value: RouteSelection;
  onChange: (next: RouteSelection) => void;
  mapHeight?: number;
  /** When false, only show location fields (map handled elsewhere). */
  showEmbeddedMap?: boolean;
};

type ActiveField = "origin" | "destination" | { stop: number };

export function RoutePicker({ value, onChange, mapHeight = 200, showEmbeddedMap = true }: Props) {
  const theme = useTheme();
  const [mapOpen, setMapOpen] = useState(showEmbeddedMap);
  const [activeField, setActiveField] = useState<ActiveField>("origin");

  const route = useMemo(() => {
    const points = [
      value.origin,
      ...value.stops.filter((s) => s.trim()),
      value.destination,
    ].filter((p) => p.trim().length > 0);
    const coords = points
      .map((label) => LOCATION_COORDS[label] ?? LOCATION_COORDS["DHA Phase 6"])
      .filter(Boolean) as Coordinate[];
    if (coords.length < 2) {
      return [LOCATION_COORDS["DHA Phase 6"], LOCATION_COORDS["ITU Lahore"]];
    }
    return coords;
  }, [value]);

  function openMapFor(field: ActiveField) {
    setActiveField(field);
    setMapOpen(true);
    Alert.alert("Pick on map (mock)", "Choose a location:", [
      ...MOCK_LOCATIONS.map((label) => ({
        text: label,
        onPress: () => applyLocation(field, label),
      })),
      { text: "Cancel", style: "cancel" as const },
    ]);
  }

  function applyLocation(field: ActiveField, label: string) {
    const canonical = normalizeLocationLabel(label);
    if (field === "origin") {
      onChange({ ...value, origin: canonical });
      return;
    }
    if (field === "destination") {
      onChange({ ...value, destination: canonical });
      return;
    }
    const stops = [...value.stops];
    stops[field.stop] = canonical;
    onChange({ ...value, stops });
  }

  function addStop() {
    if (value.stops.length >= 2) {
      return;
    }
    onChange({ ...value, stops: [...value.stops, ""] });
  }

  function removeStop(index: number) {
    onChange({ ...value, stops: value.stops.filter((_, i) => i !== index) });
  }

  function swapEnds() {
    onChange({
      origin: value.destination,
      destination: value.origin,
      stops: [...value.stops].reverse(),
    });
  }

  const distanceKm = estimateRouteDistanceKm(value.origin, value.destination, value.stops);

  return (
    <View style={styles.root}>
      {showEmbeddedMap ? (
      <Pressable
        onPress={() => setMapOpen((open) => !open)}
        style={[styles.mapToggle, { borderColor: theme.colors.charcoal, backgroundColor: theme.colors.surfaceRaised }]}
      >
        <MapPin size={16} color={theme.colors.primary} />
        <Text style={[styles.mapToggleText, { color: theme.colors.white, fontFamily: theme.fonts.label }]}>
          {mapOpen ? "Map open — tap a field to pick location" : "Show map"}
        </Text>
      </Pressable>
      ) : (
        <Text style={[styles.mapToggleText, { color: theme.colors.muted, fontFamily: theme.fonts.body, paddingHorizontal: 4 }]}>
          Tap From or To to pick on map (mock)
        </Text>
      )}

      {showEmbeddedMap && mapOpen ? (
        <View style={styles.mapWrap}>
          <MapCard route={route} height={mapHeight} dashed />
          <Text style={[styles.distanceHint, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
            ~{distanceKm} km route preview
          </Text>
        </View>
      ) : null}

      <View style={styles.fields}>
        <Pressable onPress={() => openMapFor("origin")}>
          <View pointerEvents="none">
            <InputField
              value={value.origin}
              onChangeText={(origin) => onChange({ ...value, origin })}
              placeholder="From"
              icon={<Text style={[styles.fieldTag, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>From</Text>}
            />
          </View>
        </Pressable>

        <Pressable
          onPress={swapEnds}
          style={[styles.swap, { backgroundColor: theme.colors.primary }]}
        >
          <ArrowUpDown size={18} color={theme.colors.white} />
        </Pressable>

        <Pressable onPress={() => openMapFor("destination")}>
          <View pointerEvents="none">
            <InputField
              value={value.destination}
              onChangeText={(destination) => onChange({ ...value, destination })}
              placeholder="To"
              icon={<Text style={[styles.fieldTag, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>To</Text>}
            />
          </View>
        </Pressable>

        {value.stops.map((stop, index) => (
          <View key={`stop-${index}`} style={styles.stopRow}>
            <Pressable style={styles.stopField} onPress={() => openMapFor({ stop: index })}>
              <View pointerEvents="none">
                <InputField
                  value={stop}
                  onChangeText={(text) => {
                    const stops = [...value.stops];
                    stops[index] = text;
                    onChange({ ...value, stops });
                  }}
                  placeholder={`Stop ${index + 1}`}
                  icon={
                    <Text style={[styles.fieldTag, { color: theme.colors.muted, fontFamily: theme.fonts.label }]}>
                      +{index + 1}
                    </Text>
                  }
                />
              </View>
            </Pressable>
            <Pressable onPress={() => removeStop(index)} style={[styles.removeStop, { borderColor: theme.colors.charcoal }]}>
              <X size={16} color={theme.colors.muted} />
            </Pressable>
          </View>
        ))}

        {value.stops.length < 2 ? (
          <Pressable onPress={addStop} style={[styles.addStop, { borderColor: theme.colors.primary }]}>
            <Plus size={16} color={theme.colors.primary} />
            <Text style={[styles.addStopText, { color: theme.colors.primary, fontFamily: theme.fonts.label }]}>
              Add destination ({2 - value.stops.length} left)
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 12,
  },
  mapToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  mapToggleText: {
    fontSize: 12,
    flex: 1,
  },
  mapWrap: {
    gap: 6,
    borderRadius: 12,
    overflow: "hidden",
  },
  distanceHint: {
    fontSize: 11,
    paddingHorizontal: 4,
  },
  fields: {
    gap: 10,
    position: "relative",
  },
  fieldTag: {
    fontSize: 11,
    minWidth: 32,
  },
  swap: {
    position: "absolute",
    right: 8,
    top: 44,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  stopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stopField: {
    flex: 1,
  },
  removeStop: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  addStop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  addStopText: {
    fontSize: 13,
  },
});
