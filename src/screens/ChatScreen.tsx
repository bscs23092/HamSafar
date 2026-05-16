import { useEffect, useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { Menu, Phone, Send, Smile, UserRound } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

const quickReplies = ["I am at the pickup point", "Running 5 minutes late", "Please keep live tracking on"];

export function ChatScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { currentUser, currentBookings, currentConversations, sendMessage, getUser, getRide, openSidebar } = useHamSafar();
  const [activeId, setActiveId] = useState<string>("");
  const [draft, setDraft] = useState("");

  const bookedRideIds = useMemo(() => new Set(currentBookings.map((booking) => booking.rideId)), [currentBookings]);
  const conversations = useMemo(
    () => currentConversations.filter((conversation) => bookedRideIds.has(conversation.rideId)),
    [bookedRideIds, currentConversations],
  );

  useEffect(() => {
    if (conversations.length === 0) {
      setActiveId("");
      return;
    }
    if (!activeId || !conversations.some((conversation) => conversation.id === activeId)) {
      setActiveId(conversations[0].id);
    }
  }, [activeId, conversations]);

  const active = conversations.find((conversation) => conversation.id === activeId) ?? conversations[0];
  const ride = active ? getRide(active.rideId) : undefined;
  const otherId = active?.participantIds.find((id) => id !== currentUser.id);
  const otherUser = otherId ? getUser(otherId) : undefined;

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
        <View style={styles.headerRow}>
          <IconButton onPress={openSidebar}>
            <Menu size={20} color={theme.colors.primary} />
          </IconButton>
          <SectionHeader
            title="Passenger chats"
            subtitle="Coordinate pickup and ride details without sharing personal contact info."
            right={
              active ? (
                <IconButton
                  onPress={() =>
                    navigation.navigate("DemoCall", {
                      contactName: otherUser?.name ?? "Driver contact",
                      contextLabel: ride ? `${ride.origin.label} to ${ride.destination.label}` : "Ride chat",
                    })
                  }
                >
                  <Phone size={19} color={theme.colors.primary} />
                </IconButton>
              ) : undefined
            }
          />
        </View>
      }
    >
      {conversations.length === 0 ? (
        <InfoCard accent>
          <SectionHeader
            title="No ride chats yet"
            subtitle="Once you book a ride, the driver conversation will appear here with quick replies and call simulation."
          />
          <PrimaryButton label="Find a ride" onPress={() => navigation.navigate("SearchSheet")} />
        </InfoCard>
      ) : (
        <>
          <View style={styles.conversations}>
            {conversations.map((conversation) => {
              const conversationRide = getRide(conversation.rideId);
              const contactId = conversation.participantIds.find((id) => id !== currentUser.id);
              const contact = contactId ? getUser(contactId) : undefined;
              return (
                <Pill
                  key={conversation.id}
                  label={
                    contact && conversationRide
                      ? `${contact.name.split(" ")[0]} | ${conversationRide.time}`
                      : "Ride chat"
                  }
                  active={conversation.id === active?.id}
                  onPress={() => setActiveId(conversation.id)}
                />
              );
            })}
          </View>

          {ride ? (
            <View style={[styles.context, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
              <UserRound size={16} color={theme.colors.primary} />
              <Text style={[styles.contextText, { color: theme.colors.white, fontFamily: theme.fonts.body }]}>
                {ride.origin.label} to {ride.destination.label} | {ride.date} | {ride.time}
              </Text>
            </View>
          ) : null}

          <View style={[styles.privacy, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
            <Text style={[styles.privacyText, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
              HamSafar keeps calls and chat inside the app until the ride is complete. Live tracking stays visible to trusted contacts during the trip.
            </Text>
          </View>

          <View style={styles.messages}>
            {active?.messages.map((message) => {
              const mine = message.senderId === currentUser.id;
              return (
                <View key={message.id} style={[styles.messageWrap, { alignSelf: mine ? "flex-end" : "flex-start" }]}>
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
              placeholder="Message driver"
              placeholderTextColor={theme.colors.muted}
              style={[styles.input, { color: theme.colors.white, fontFamily: theme.fonts.body }]}
            />
            <Pressable onPress={() => submit()} style={[styles.send, { backgroundColor: theme.colors.primary }]}>
              <Send size={18} color={theme.colors.white} />
            </Pressable>
          </View>
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  conversations: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  context: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
  },
  contextText: {
    flex: 1,
    fontSize: 12,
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
    gap: 10,
  },
  messageWrap: {
    maxWidth: "84%",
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
