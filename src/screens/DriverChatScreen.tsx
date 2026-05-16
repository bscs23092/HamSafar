import { useEffect, useMemo, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { CarFront, Menu, Phone, Send, Smile } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen } from "../components/AppScreen";
import { IconButton } from "../components/IconButton";
import { InfoCard } from "../components/InfoCard";
import { Pill } from "../components/Pill";
import { PrimaryButton } from "../components/PrimaryButton";
import { SectionHeader } from "../components/SectionHeader";
import { useHamSafar } from "../store/HamSafarContext";
import { useTheme } from "../theme/ThemeProvider";

const quickReplies = ["Pickup is confirmed", "Please keep the app chat active", "Trip starts in 10 minutes"];

export function DriverChatScreen() {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const { currentUser, currentConversations, rides, sendMessage, getUser, getRide, openSidebar } = useHamSafar();
  const [activeId, setActiveId] = useState<string>("");
  const [draft, setDraft] = useState("");

  const hostedRideIds = useMemo(
    () => new Set(rides.filter((ride) => ride.driverId === currentUser.id).map((ride) => ride.id)),
    [currentUser.id, rides],
  );
  const conversations = useMemo(
    () => currentConversations.filter((conversation) => hostedRideIds.has(conversation.rideId)),
    [currentConversations, hostedRideIds],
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
  const passengerId = active?.participantIds.find((id) => id !== currentUser.id);
  const passenger = passengerId ? getUser(passengerId) : undefined;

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
            title="Driver chats"
            subtitle="Talk to confirmed riders without leaving HamSafar."
            right={
              active ? (
                <IconButton
                  onPress={() =>
                    navigation.navigate("DemoCall", {
                      contactName: passenger?.name ?? "Passenger contact",
                      contextLabel: ride ? `${ride.origin.label} to ${ride.destination.label}` : "Hosted trip chat",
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
            title="No rider chats yet"
            subtitle="Once a passenger books one of your rides, their conversation will show here with pickup coordination and call simulation."
          />
          <PrimaryButton label="Review hosted trips" onPress={() => navigation.navigate("MainTabs", { screen: "MyRides" })} />
        </InfoCard>
      ) : (
        <>
          <View style={styles.conversations}>
            {conversations.map((conversation) => {
              const conversationRide = getRide(conversation.rideId);
              const riderId = conversation.participantIds.find((id) => id !== currentUser.id);
              const rider = riderId ? getUser(riderId) : undefined;
              return (
                <Pill
                  key={conversation.id}
                  label={
                    rider && conversationRide
                      ? `${rider.name.split(" ")[0]} | ${conversationRide.time}`
                      : "Rider chat"
                  }
                  active={conversation.id === active?.id}
                  onPress={() => setActiveId(conversation.id)}
                />
              );
            })}
          </View>

          {ride ? (
            <View style={[styles.context, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
              <CarFront size={16} color={theme.colors.primary} />
              <Text style={[styles.contextText, { color: theme.colors.white, fontFamily: theme.fonts.body }]}>
                {ride.origin.label} to {ride.destination.label} | {ride.date} | {ride.time}
              </Text>
            </View>
          ) : null}

          <View style={[styles.privacy, { backgroundColor: theme.colors.surface, borderColor: theme.colors.charcoal }]}>
            <Text style={[styles.privacyText, { color: theme.colors.muted, fontFamily: theme.fonts.body }]}>
              Passenger contact stays protected inside the trip flow. Use this thread for pickup, timing, and safety updates only.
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
              placeholder="Message rider"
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
