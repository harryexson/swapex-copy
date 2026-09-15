import { View, Text, FlatList, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MessageSquare } from "lucide-react-native";
import { colors, radii } from "../../src/theme/colors";
import { useAuthStore } from "../../src/store/auth";
import { useConversations } from "../../src/lib/queries";

export default function MessagesScreen() {
  const profile = useAuthStore((s) => s.profile);
  const { data: messages, isLoading } = useConversations(profile?.email);

  // Group flat message rows into per-counterpart conversation previews.
  const conversations = Object.values(
    (messages ?? []).reduce((acc: Record<string, any>, m: any) => {
      const other = m.sender_email === profile?.email ? m.recipient_email : m.sender_email;
      if (!acc[other] || new Date(m.created_date) > new Date(acc[other].created_date)) {
        acc[other] = m;
      }
      return acc;
    }, {})
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>Messages</Text>
      <FlatList
        data={conversations as any[]}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingTop: 4 }}
        renderItem={({ item }) => {
          const other = item.sender_email === profile?.email ? item.recipient_email : item.sender_email;
          return (
            <Pressable style={styles.row}>
              <View style={styles.avatar}>
                <MessageSquare size={16} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{other}</Text>
                <Text style={styles.preview} numberOfLines={1}>
                  {item.content}
                </Text>
              </View>
              {!item.read && <View style={styles.unreadDot} />}
            </Pressable>
          );
        }}
        ListEmptyComponent={
          !isLoading ? (
            <Text style={styles.muted}>No conversations yet. Message a seller from a listing to start one.</Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: "800", paddingHorizontal: 20, paddingTop: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: 14,
    marginBottom: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { color: colors.textPrimary, fontWeight: "700", fontSize: 13 },
  preview: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  muted: { color: colors.textMuted, fontSize: 12, textAlign: "center", marginTop: 40 },
});
