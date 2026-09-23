import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Repeat, Star, Sparkles, ArrowRight } from "lucide-react-native";
import { colors, radii } from "../../src/theme/colors";
import { useAuthStore } from "../../src/store/auth";
import { useSwapListings } from "../../src/lib/queries";
import { VehicleCard } from "../../src/components/VehicleCard";

export default function HomeScreen() {
  const profile = useAuthStore((s) => s.profile);
  const { data: listings, isLoading } = useSwapListings();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={styles.greeting}>
          Welcome back{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}
        </Text>
        <Text style={styles.subGreeting}>Here's what's moving in your network today.</Text>

        <View style={styles.quickActions}>
          <Pressable style={styles.actionCard} onPress={() => router.push("/(tabs)/browse")}>
            <Repeat color={colors.accent} size={20} />
            <Text style={styles.actionTitle}>Exchange Swaps</Text>
            <Text style={styles.actionSub}>Browse & get matched</Text>
          </Pressable>
          <Pressable style={styles.actionCard} onPress={() => router.push("/(tabs)/marketplace")}>
            <Star color={colors.accent} size={20} />
            <Text style={styles.actionTitle}>Marketplace</Text>
            <Text style={styles.actionSub}>Buy & sell direct</Text>
          </Pressable>
        </View>

        {!profile?.membership_status || profile.membership_status === "none" ? (
          <Pressable style={styles.trialCard} onPress={() => router.push("/pricing")}>
            <Sparkles color={colors.primaryText} size={18} />
            <View style={{ flex: 1 }}>
              <Text style={styles.trialTitle}>Start your 14-day free trial</Text>
              <Text style={styles.trialSub}>Unlock listings, matching & escrow</Text>
            </View>
            <ArrowRight color={colors.primaryText} size={18} />
          </Pressable>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Latest Swap Matches</Text>
          <Pressable onPress={() => router.push("/(tabs)/browse")}>
            <Text style={styles.sectionLink}>See all</Text>
          </Pressable>
        </View>

        {isLoading && <Text style={styles.muted}>Loading listings…</Text>}
        {!isLoading && (listings?.length ?? 0) === 0 && (
          <Text style={styles.muted}>No active listings yet — be the first to list a vehicle.</Text>
        )}
        {listings?.slice(0, 5).map((v) => (
          <VehicleCard key={v.id} vehicle={v} mode="swap" />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  greeting: { color: colors.textPrimary, fontSize: 22, fontWeight: "800" },
  subGreeting: { color: colors.textSecondary, fontSize: 13, marginTop: 4, marginBottom: 20 },
  quickActions: { flexDirection: "row", gap: 12, marginBottom: 20 },
  actionCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: 16,
    gap: 6,
  },
  actionTitle: { color: colors.textPrimary, fontWeight: "700", fontSize: 13, marginTop: 4 },
  actionSub: { color: colors.textSecondary, fontSize: 11 },
  trialCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    padding: 14,
    marginBottom: 24,
  },
  trialTitle: { color: colors.primaryText, fontWeight: "800", fontSize: 13 },
  trialSub: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: "600" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { color: colors.textPrimary, fontWeight: "800", fontSize: 15 },
  sectionLink: { color: colors.accent, fontWeight: "700", fontSize: 12 },
  muted: { color: colors.textMuted, fontSize: 12, marginBottom: 12 },
});
