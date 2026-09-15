import { useState } from "react";
import { View, Text, FlatList, TextInput, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Search } from "lucide-react-native";
import { colors, radii } from "../../src/theme/colors";
import { useMarketplaceListings } from "../../src/lib/queries";
import { VehicleCard } from "../../src/components/VehicleCard";

export default function MarketplaceScreen() {
  const [make, setMake] = useState("");
  const { data: listings, isLoading, refetch, isRefetching } = useMarketplaceListings({ make: make || undefined });

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Premium Marketplace</Text>
        <View style={styles.searchBar}>
          <Search size={16} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by make (e.g. Ford)"
            placeholderTextColor={colors.textMuted}
            value={make}
            onChangeText={setMake}
          />
        </View>
      </View>

      <FlatList
        data={listings ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingTop: 4 }}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderItem={({ item }) => <VehicleCard vehicle={item} mode="marketplace" />}
        ListEmptyComponent={
          !isLoading ? <Text style={styles.muted}>No marketplace listings match your search.</Text> : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: "800", marginBottom: 12 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, color: colors.textPrimary, fontSize: 13 },
  muted: { color: colors.textMuted, fontSize: 12, textAlign: "center", marginTop: 40 },
});
