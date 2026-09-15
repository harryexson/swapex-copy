import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { CreditCard, Car, Bell, LogOut, ChevronRight } from "lucide-react-native";
import { colors, radii } from "../../src/theme/colors";
import { useAuthStore } from "../../src/store/auth";

function Row({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress?: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={styles.rowLabel}>{label}</Text>
      <ChevronRight size={16} color={colors.textMuted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          {profile?.profile_photo ? (
            <Image source={{ uri: profile.profile_photo }} style={styles.avatarImg} />
          ) : (
            <Text style={styles.avatarInitial}>{profile?.full_name?.[0] ?? "S"}</Text>
          )}
        </View>
        <Text style={styles.name}>{profile?.full_name ?? "Your Profile"}</Text>
        <Text style={styles.email}>{profile?.email}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {profile?.membership_status && profile.membership_status !== "none"
              ? `${profile.membership_plan ?? "Active"} Member`
              : "No active plan"}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Row icon={<Car size={16} color={colors.accent} />} label="My Vehicles" />
        <Row icon={<CreditCard size={16} color={colors.accent} />} label="Plans & Billing" onPress={() => router.push("/pricing")} />
        <Row icon={<Bell size={16} color={colors.accent} />} label="Notification Settings" />
      </View>

      <Pressable style={styles.signOut} onPress={signOut}>
        <LogOut size={16} color={colors.danger} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  header: { alignItems: "center", marginTop: 12, marginBottom: 28 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    overflow: "hidden",
  },
  avatarImg: { width: "100%", height: "100%" },
  avatarInitial: { color: colors.accent, fontSize: 26, fontWeight: "800" },
  name: { color: colors.textPrimary, fontSize: 18, fontWeight: "800" },
  email: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  badge: {
    marginTop: 10,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  badgeText: { color: colors.accent, fontSize: 11, fontWeight: "700" },
  section: { gap: 10, marginBottom: 24 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: 14,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { flex: 1, color: colors.textPrimary, fontWeight: "600", fontSize: 13 },
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.3)",
  },
  signOutText: { color: colors.danger, fontWeight: "700", fontSize: 13 },
});
