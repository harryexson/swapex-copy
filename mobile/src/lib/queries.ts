import { useQuery } from "@tanstack/react-query";
import { supabase } from "./supabase";

// Table/column names match supabase/migrations/001_initial_schema.sql exactly
// so this app reads/writes the same rows as the web app.

export type Vehicle = {
  id: string;
  created_by: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  color?: string;
  body_type?: string;
  condition?: string;
  estimated_value?: number;
  asking_price?: number;
  photos?: Record<string, string[]>;
  location?: { city?: string; state?: string };
  status: string;
  carfax_verified?: boolean;
};

export function useSwapListings(filters: { make?: string; status?: string } = {}) {
  return useQuery({
    queryKey: ["vehicles", filters],
    queryFn: async () => {
      let query = supabase.from("vehicles").select("*").eq("status", filters.status ?? "active");
      if (filters.make) query = query.ilike("make", `%${filters.make}%`);
      const { data, error } = await query.order("created_date", { ascending: false });
      if (error) throw error;
      return data as Vehicle[];
    },
  });
}

export function useMarketplaceListings(filters: { make?: string } = {}) {
  return useQuery({
    queryKey: ["vehicles_for_sale", filters],
    queryFn: async () => {
      let query = supabase.from("vehicles_for_sale").select("*").eq("status", "active");
      if (filters.make) query = query.ilike("make", `%${filters.make}%`);
      const { data, error } = await query.order("created_date", { ascending: false });
      if (error) throw error;
      return data as Vehicle[];
    },
  });
}

export function useVehicle(id: string, table: "vehicles" | "vehicles_for_sale" = "vehicles") {
  return useQuery({
    queryKey: [table, id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data, error } = await supabase.from(table).select("*").eq("id", id).single();
      if (error) throw error;
      return data as Vehicle;
    },
  });
}

export function useOffers(email: string | undefined) {
  return useQuery({
    queryKey: ["offers", email],
    enabled: Boolean(email),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("offers")
        .select("*")
        .or(`offered_by.eq.${email},offered_to.eq.${email}`)
        .order("created_date", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useConversations(email: string | undefined) {
  return useQuery({
    queryKey: ["messages", email],
    enabled: Boolean(email),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .or(`sender_email.eq.${email},recipient_email.eq.${email}`)
        .order("created_date", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useSubscriptionPlans(platform?: "exchange" | "marketplace" | "bundle") {
  return useQuery({
    queryKey: ["subscription_plans", platform],
    queryFn: async () => {
      let query = supabase.from("subscription_plans").select("*").eq("is_active", true);
      if (platform) query = query.eq("platform", platform);
      const { data, error } = await query.order("price_monthly", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function vehiclePrimaryPhoto(vehicle: Vehicle | undefined): string | undefined {
  if (!vehicle?.photos) return undefined;
  const firstGroup = Object.values(vehicle.photos)[0];
  return Array.isArray(firstGroup) ? firstGroup[0] : undefined;
}
