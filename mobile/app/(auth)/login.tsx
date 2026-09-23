import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, Image } from "react-native";
import { Link } from "expo-router";
import { colors, radii } from "../../src/theme/colors";
import { useAuthStore } from "../../src/store/auth";

const LOGO =
  "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68e443a9dbb9a4880a317e0a/714cc57e7_file_000000007494722f896cb3df786a146e.png";

export default function LoginScreen() {
  const signIn = useAuthStore((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (err: any) {
      setError(err.message ?? "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: LOGO }} style={styles.logo} />
      <Text style={styles.title}>Sign In to Your Garage</Text>
      <Text style={styles.subtitle}>Access verified swaps, sales, escrow agreements, and messages.</Text>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color={colors.primaryText} />
        ) : (
          <Text style={styles.buttonText}>Sign In to SwapeX</Text>
        )}
      </Pressable>

      <Link href="/(auth)/register" style={styles.link}>
        New to SwapeX? Start your 14-day free trial
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: "center" },
  logo: { width: 64, height: 64, borderRadius: 16, alignSelf: "center", marginBottom: 16 },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: "800", textAlign: "center" },
  subtitle: { color: colors.textSecondary, fontSize: 12, textAlign: "center", marginTop: 6, marginBottom: 28 },
  field: { marginBottom: 16 },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: colors.textPrimary,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: colors.primaryText, fontWeight: "800", fontSize: 15 },
  link: { color: colors.accentStrong, textAlign: "center", marginTop: 20, fontSize: 12, fontWeight: "600" },
  errorBox: {
    backgroundColor: "rgba(244,63,94,0.12)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.35)",
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: "#be123c", fontSize: 12 },
});
