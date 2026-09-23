import { useState } from "react";
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { Check, Star } from "lucide-react-native";
import { colors, radii } from "../src/theme/colors";
import { useSubscriptionPlans } from "../src/lib/queries";
import { useAuthStore } from "../src/store/auth";
import { supabase } from "../src/lib/supabase";

export default function PricingScreen() {
  const profile = useAuthStore((s) => s.profile);
  const { data: plans, isLoading } = useSubscriptionPlans();
  const [checkingOut, setCheckingOut] = useState<string | null>(null);

  const handleSubscribe = async (plan: any) => {
    if (!profile) return;
    setCheckingOut(plan.plan_id);
    try {
      // Calls the same Supabase Edge Function the web app's Pricing page should
      // call (see punch list item: port createSubscriptionCheckout off Base44
      // onto a real `supabase/functions/create-subscription-checkout`).
      const { data, error } = await supabase.functions.invoke("create-subscription-checkout", {
        body: {
          priceId: plan.stripe_price_id_monthly,
          platform: plan.platform,
          planId: plan.plan_id,
          billingCycle: "monthly",
        },
      });
      if (error) throw error;
      if (data?.url) {
        await WebBrowser.openBrowserAsync(data.url);
      }
    } catch (err) {
      console.warn("Checkout error", err);
    } finally {
      setCheckingOut(null);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text style={styles.title}>Plans & Pricing</Text>
      <Text style={styles.subtitle}>Choose Exchange, Marketplace, or bundle both.</Text>

      {isLoading && <ActivityIndicator color={colors.accent} style={{ marginTop: 20 }} />}

      {plans?.map((plan: any, idx: number) => (
        <View key={plan.id} style={[styles.card, idx === 1 && styles.cardFeatured]}>
          {idx === 1 && (
            <View style={styles.popularBadge}>
              <Star size={10} color={colors.accentText} />
              <Text style={styles.popularText}>Most Popular</Text>
            </View>
          )}
          <Text style={styles.planName}>{plan.name}</Text>
          <Text style={styles.planDesc}>{plan.description}</Text>
          <Text style={styles.planPrice}>
            ${plan.price_monthly}
            <Text style={styles.planPeriod}>/mo</Text>
          </Text>

          {(plan.features ?? []).slice(0, 4).map((f: string, i: number) => (
            <View key={i} style={styles.featureRow}>
              <Check size={14} color={colors.success} />
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}

          <Pressable
            style={styles.subscribeButton}
            onPress={() => handleSubscribe(plan)}
            disabled={checkingOut === plan.plan_id}
          >
            {checkingOut === plan.plan_id ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={styles.subscribeText}>Get Started</Text>
            )}
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: "800" },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 4, marginBottom: 20 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: 18,
    marginBottom: 16,
  },
  cardFeatured: { borderColor: colors.accent, borderWidth: 2 },
  popularBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    marginBottom: 10,
  },
  popularText: { color: colors.accentText, fontSize: 10, fontWeight: "800" },
  planName: { color: colors.textPrimary, fontSize: 17, fontWeight: "800" },
  planDesc: { color: colors.textSecondary, fontSize: 12, marginTop: 2, marginBottom: 10 },
  planPrice: { color: colors.textPrimary, fontSize: 28, fontWeight: "900", marginBottom: 12 },
  planPeriod: { fontSize: 13, color: colors.textSecondary, fontWeight: "600" },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  featureText: { color: colors.textSecondary, fontSize: 12, flex: 1 },
  subscribeButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  subscribeText: { color: colors.primaryText, fontWeight: "800", fontSize: 13 },
});
