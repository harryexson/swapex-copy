import { View, Text, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { MapPin, Gauge, ShieldCheck } from "lucide-react-native";
import { colors, radii } from "../theme/colors";
import { Vehicle, vehiclePrimaryPhoto } from "../lib/queries";

const PLACEHOLDER =
  "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=600&auto=format&fit=crop&q=70";

export function VehicleCard({
  vehicle,
  mode = "swap",
}: {
  vehicle: Vehicle;
  mode?: "swap" | "marketplace";
}) {
  const price = mode === "marketplace" ? vehicle.asking_price : vehicle.estimated_value;

  return (
    <Pressable
      onPress={() =>
        router.push(
          mode === "marketplace" ? `/vehicle/${vehicle.id}?type=sale` : `/vehicle/${vehicle.id}`
        )
      }
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <Image
        source={{ uri: vehiclePrimaryPhoto(vehicle) ?? PLACEHOLDER }}
        style={styles.image}
        contentFit="cover"
        transition={150}
      />
      {vehicle.carfax_verified && (
        <View style={styles.verifiedBadge}>
          <ShieldCheck size={12} color={colors.background} />
          <Text style={styles.verifiedText}>Verified</Text>
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {vehicle.year} {vehicle.make} {vehicle.model}
          </Text>
          {price ? <Text style={styles.price}>${Number(price).toLocaleString()}</Text> : null}
        </View>
        <View style={styles.metaRow}>
          {vehicle.location?.city && (
            <View style={styles.metaItem}>
              <MapPin size={12} color={colors.textSecondary} />
              <Text style={styles.metaText}>
                {vehicle.location.city}
                {vehicle.location.state ? `, ${vehicle.location.state}` : ""}
              </Text>
            </View>
          )}
          <View style={styles.metaItem}>
            <Gauge size={12} color={colors.textSecondary} />
            <Text style={styles.metaText}>{(vehicle.mileage ?? 0).toLocaleString()} mi</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 14,
  },
  image: { width: "100%", height: 170, backgroundColor: colors.surfaceAlt },
  verifiedBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  verifiedText: { color: colors.background, fontSize: 10, fontWeight: "700" },
  body: { padding: 12, gap: 6 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  title: { color: colors.textPrimary, fontWeight: "700", fontSize: 14, flex: 1 },
  price: { color: colors.accent, fontWeight: "800", fontSize: 14 },
  metaRow: { flexDirection: "row", gap: 14 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { color: colors.textSecondary, fontSize: 11, fontWeight: "500" },
});
