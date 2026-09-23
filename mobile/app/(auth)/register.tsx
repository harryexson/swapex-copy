import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, ScrollView } from "react-native";
import { Link } from "expo-router";
import { colors, radii } from "../../src/theme/colors";
import { useAuthStore } from "../../src/store/auth";

export default function RegisterScreen() {
  const signUp = useAuthStore((s) => s.signUp);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await signUp(email.trim(), password, fullName.trim());
      setDone(true);
    } catch (err: any) {
      setError(err.message ?? "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          We sent a confirmation link to {email}. Confirm your address, then sign in to start your
          14-day free trial.
        </Text>
        <Link href="/(auth)/login" style={styles.link}>
          Back to Sign In
        </Link>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Your Account</Text>
      <Text style={styles.subtitle}>Start swapping and selling — 14 days free, no card required.</Text>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="Jane Trader" placeholderTextColor={colors.textMuted} />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
          placeholderTextColor={colors.textMuted}
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="At least 8 characters"
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.primaryText} /> : <Text style={styles.buttonText}>Start Free Trial</Text>}
      </Pressable>

      <Link href="/(auth)/login" style={styles.link}>
        Already have an account? Sign In
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.background, padding: 24, justifyContent: "center" },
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
  button: { backgroundColor: colors.primary, borderRadius: radii.md, paddingVertical: 16, alignItems: "center", marginTop: 8 },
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
