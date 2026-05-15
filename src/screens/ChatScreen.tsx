import { useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Car, Phone, Send, Smile, UserRound } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { Pill } from "../components/Pill";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";
import { UserMode } from "../types";

const passengerQuickReplies = ["On my way to pickup", "Reached pickup point", "Running 5 min late"];
const driverQuickReplies = ["On my way", "Reached pickup", "Trip started"];

export function ChatScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { currentUser, currentConversations, sendMessage, getUser, getRide } = useHamSafar();
  const [activeId, setActiveId] = useState(currentConversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const active = currentConversations.find((conversation) => conversation.id === activeId) ?? currentConversations[0];
  const activeRide = active ? getRide(active.rideId) : undefined;

  const chatRole = useMemo((): UserMode => {
    if (!activeRide) {
      return "passenger";
    }
    return activeRide.driverId === currentUser.id ? "driver" : "passenger";
  }, [activeRide, currentUser.id]);

  const otherUser = useMemo(() => {
    const otherId = active?.participantIds.find((id) => id !== currentUser.id);
    return otherId ? getUser(otherId) : undefined;
  }, [active, currentUser.id, getUser]);

  const otherRole: UserMode = chatRole === "driver" ? "passenger" : "driver";
  const quickReplies = chatRole === "driver" ? driverQuickReplies : passengerQuickReplies;

  async function submit(text = draft) {
    if (!active) {
      return;
    }
    await sendMessage(active.id, text);
    setDraft("");
  }

  return (
    <AppScreen
      header={
        <SectionHeader
          title={otherUser?.name ?? "Chat"}
          subtitle={
            activeRide
              ? `You: ${chatRole === "driver" ? "Driver" : "Passenger"} · Them: ${otherRole === "driver" ? "Driver" : "Passenger"}`
              : "Ride chat"
          }
          right={
            <IconButton
              onPress={() =>
                navigation.navigate("DemoCall", {
                  contactName: otherUser?.name ?? (otherRole === "driver" ? "Driver" : "Passenger"),
                  contextLabel: activeRide
                    ? `${activeRide.origin.label} → ${activeRide.destination.label}`
                    : "Ride chat",
                })
              }
            >
              <Phone size={19} color={theme.colors.primary} />
            </IconButton>
          }
        />
      }
    >
      <View style={styles.conversations}>
        {currentConversations.map((conversation) => {
          const ride = getRide(conversation.rideId);
          const otherId = conversation.participantIds.find((id) => id !== currentUser.id);
          const user = otherId ? getUser(otherId) : undefined;
          const roleOnRide = ride?.driverId === currentUser.id ? "Driver" : "Passenger";
          return (
            <Pill
              key={conversation.id}
              label={
                ride
                  ? `${roleOnRide}: ${ride.origin.label.split(" ")[0]} → ${ride.destination.label.split(" ")[0]}`
                  : user?.name.split(" ")[0] ?? "Ride"
              }
              active={conversation.id === active?.id}
              onPress={() => setActiveId(conversation.id)}
            />
          );
        })}
      </View>

      {activeRide ? (
        <View style={[styles.rideContext, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
          {chatRole === "driver" ? (
            <Car size={16} color={theme.colors.primary} />
          ) : (
            <UserRound size={16} color="#6495ED" />
          )}
          <Text style={[styles.rideContextText, { color: theme.colors.white, fontFamily: theme.fonts.body }]}>
            {activeRide.origin.label} → {activeRide.destination.label} · {activeRide.time}
          </Text>
        </View>
      ) : null}

      <View style={[styles.privacy, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
        <Text style={[styles.privacyText, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
          Messages are between you ({chatRole}) and {otherUser?.name ?? otherRole} ({otherRole}). Contact details stay inside HamSafar.
        </Text>
      </View>

      <View style={styles.messages}>
        {active?.messages.map((message) => {
          const mine = message.senderId === currentUser.id;
          const sender = getUser(message.senderId);
          const senderRole =
            message.senderId === activeRide?.driverId ? "Driver" : "Passenger";
          return (
            <View key={message.id} style={[styles.messageWrap, { alignSelf: mine ? "flex-end" : "flex-start" }]}>
              {!mine ? (
                <Text style={[styles.senderLabel, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
                  {senderRole} · {sender?.name.split(" ")[0] ?? "Contact"}
                </Text>
              ) : (
                <Text style={[styles.senderLabel, { color: theme.colors.primary, fontFamily: theme.fonts.body, textAlign: "right" }]}>
                  You · {chatRole === "driver" ? "Driver" : "Passenger"}
                </Text>
              )}
              <View
                style={[
                  styles.bubble,
                  {
                    backgroundColor: mine ? theme.colors.primary : theme.colors.surface,
                    borderColor: mine ? theme.colors.primary : theme.colors.charcoal,
                  },
                ]}
              >
                <Text style={[styles.bubbleText, { color: theme.colors.white, fontFamily: theme.fonts.body }]}>
                  {message.text}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.quick}>
        {quickReplies.map((reply) => (
          <Pill key={reply} label={reply} onPress={() => submit(reply)} />
        ))}
      </View>

      <View style={[styles.composer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
        <Smile size={20} color={theme.colors.primary} />
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={`Message as ${chatRole}…`}
          placeholderTextColor={theme.colors.muted}
          style={[styles.input, { color: theme.colors.white, fontFamily: theme.fonts.body }]}
        />
        <Pressable onPress={() => submit()} style={[styles.send, { backgroundColor: theme.colors.primary }]}>
          <Send size={18} color={theme.colors.white} />
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  conversations: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  rideContext: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
  },
  rideContextText: {
    fontSize: 12,
    flex: 1,
  },
  privacy: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  privacyText: {
    fontSize: 12,
    lineHeight: 18,
  },
  messages: {
    minHeight: 260,
    gap: 12,
  },
  messageWrap: {
    maxWidth: "86%",
    gap: 4,
  },
  senderLabel: {
    fontSize: 10,
    paddingHorizontal: 4,
  },
  bubble: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  quick: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  composer: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 26,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
  },
  send: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
});
