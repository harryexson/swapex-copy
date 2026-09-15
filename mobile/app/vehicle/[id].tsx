import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { ShieldCheck, Gauge, MapPin, Fuel, MessageCircle } from "lucide-react-native";
import { colors, radii } from "../../src/theme/colors";
import { useVehicle, vehiclePrimaryPhoto } from "../../src/lib/queries";

export default function VehicleDetailsScreen() {
  const { id, type } = useLocalSearchParams<{ id: string; type?: string }>();
  const table = type === "sale" ? "vehicles_for_sale" : "vehicles";
  const { data: vehicle, isLoading } = useVehicle(id, table);

  if (isLoading || !vehicle) {
    return (
      <View style={styles.loading}>
        <Text style={styles.muted}>Loading vehicle…</Text>
      </View>
    );
  }

  const price = type === "sale" ? vehicle.asking_price : vehicle.estimated_value;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Image source={{ uri: vehiclePrimaryPhoto(vehicle) }} style={styles.hero} contentFit="cover" />

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Text>
          {vehicle.carfax_verified && (
            <View style={styles.verifiedPill}>
              <ShieldCheck size={12} color={colors.background} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}
        </View>

        {price ? <Text style={styles.price}>${Number(price).toLocaleString()}</Text> : null}

        <View style={styles.specGrid}>
          <View style={styles.specItem}>
            <Gauge size={16} color={colors.accent} />
            <Text style={styles.specValue}>{(vehicle.mileage ?? 0).toLocaleString()} mi</Text>
          </View>
          <View style={styles.specItem}>
            <Fuel size={16} color={colors.accent} />
            <Text style={styles.specValue}>{vehicle.condition ?? "Good"}</Text>
          </View>
          {vehicle.location?.city && (
            <View style={styles.specItem}>
              <MapPin size={16} color={colors.accent} />
              <Text style={styles.specValue}>{vehicle.location.city}</Text>
            </View>
          )}
        </View>

        <Pressable style={styles.cta}>
          <MessageCircle size={16} color={colors.background} />
          <Text style={styles.ctaText}>
            {type === "sale" ? "Message Seller" : "Propose a Swap"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  muted: { color: colors.textMuted },
  hero: { width: "100%", height: 280, backgroundColor: colors.surfaceAlt },
  body: { padding: 20 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: "800", flex: 1 },
  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.success,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  verifiedText: { color: colors.background, fontSize: 10, fontWeight: "700" },
  price: { color: colors.accent, fontSize: 24, fontWeight: "900", marginTop: 8 },
  specGrid: { flexDirection: "row", gap: 20, marginTop: 20, marginBottom: 28 },
  specItem: { alignItems: "center", gap: 6 },
  specValue: { color: colors.textSecondary, fontSize: 11, fontWeight: "600" },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingVertical: 16,
  },
  ctaText: { color: colors.background, fontWeight: "800", fontSize: 14 },
});
