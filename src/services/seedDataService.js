import { base44 } from "@/api/base44Client";
import { supabase } from "@/api/supabaseClient";

export const SAMPLE_USERS = [
  {
    email: "demo_user@swapex.com",
    password: "Password123!",
    full_name: "Donna Freeman",
    phone: "+1 (312) 555-0199",
    bio: "Automotive collector and SwapEx Chicago Hub member. Love performance coupes.",
    location: { city: "Chicago", state: "IL", zip: "60601" },
    membership_status: "active",
    membership_plan: "Standard Swap",
  },
  {
    email: "alex_swap@swapex.com",
    password: "Password123!",
    full_name: "Alex Swapson",
    phone: "+1 (313) 555-0144",
    bio: "Detroit-based sports car collector looking to swap for unique trims.",
    location: { city: "Detroit", state: "MI", zip: "48201" },
    membership_status: "active",
    membership_plan: "Premium Swap Member",
  },
  {
    email: "sarah_market@swapex.com",
    password: "Password123!",
    full_name: "Sarah Seller",
    phone: "+1 (305) 555-0177",
    bio: "Avid seller of premium performance and luxury vehicles in South Florida.",
    location: { city: "Miami", state: "FL", zip: "33101" },
    marketplace_membership_status: "active",
    marketplace_plan: "Gold Vendor Plan",
  },
  {
    email: "michael_escrow@swapex.com",
    password: "Password123!",
    full_name: "Michael Escrow",
    phone: "+1 (212) 555-0122",
    bio: "Escrow partner and trader based out of NY. All swaps guaranteed with delivery options.",
    location: { city: "New York", state: "NY", zip: "10001" },
    membership_status: "active",
    marketplace_membership_status: "active",
    bundle_subscription: true,
  }
];

export const SAMPLE_SWAP_VEHICLES = [
  {
    make: "Porsche",
    model: "911 Turbo S",
    year: 2025,
    vin: "WP0AD2A98NS291834",
    trim: "Turbo S Cabriolet",
    body_type: "coupe",
    transmission: "automatic",
    fuel_type: "gasoline",
    drivetrain: "AWD",
    condition: "excellent",
    mileage: 3800,
    estimated_value: 195000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "Detroit", state: "MI", zip: "48201" },
    description: "Mint condition 2025 Porsche 911 Turbo S with factory carbon ceramics, sport exhaust, and full Carfax parity certification.",
    created_by: "alex_swap@swapex.com"
  },
  {
    make: "Nissan",
    model: "GT-R Nismo",
    year: 2024,
    vin: "JN1GA49R7NM829104",
    trim: "Nismo 3.8 V6 Twin-Turbo",
    body_type: "coupe",
    transmission: "automatic",
    fuel_type: "gasoline",
    drivetrain: "AWD",
    condition: "excellent",
    mileage: 8200,
    estimated_value: 135000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "Detroit", state: "MI", zip: "48201" },
    description: "2024 GT-R Nismo with titanium exhaust, Recaro carbon buckets, and full maintenance log.",
    created_by: "alex_swap@swapex.com"
  },
  {
    make: "Tesla",
    model: "Model S Plaid",
    year: 2024,
    vin: "5YJSA1E21PF291823",
    trim: "Plaid Tri-Motor",
    body_type: "sedan",
    transmission: "automatic",
    fuel_type: "electric",
    drivetrain: "AWD",
    condition: "excellent",
    mileage: 4100,
    estimated_value: 95000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "New York", state: "NY", zip: "10001" },
    description: "Ultra-fast Model S Plaid. Carbon fiber spoiler, yoke steering, and FSD fully paid.",
    created_by: "michael_escrow@swapex.com"
  },
  {
    make: "Audi",
    model: "RS7 Sportback",
    year: 2025,
    vin: "WAU3B2F74NA182910",
    trim: "RS7 Performance",
    body_type: "sedan",
    transmission: "automatic",
    fuel_type: "gasoline",
    drivetrain: "AWD",
    condition: "excellent",
    mileage: 1200,
    estimated_value: 145000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "Chicago", state: "IL", zip: "60601" },
    description: "Audi RS7 Performance, Nardo Gray with black optics package. Owned by Donna Freeman.",
    created_by: "demo_user@swapex.com"
  }
];

export const SAMPLE_SALE_VEHICLES = [
  {
    make: "Chevrolet",
    model: "Corvette Z06",
    year: 2024,
    vin: "1G1YC2D49P5829103",
    trim: "Z06 3LZ Carbon Fiber",
    body_type: "coupe",
    transmission: "automatic",
    fuel_type: "gasoline",
    drivetrain: "RWD",
    condition: "excellent",
    mileage: 5100,
    asking_price: 125000,
    estimated_value: 125000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "Miami", state: "FL", zip: "33101" },
    description: "Flat-plane crank 5.5L V8 beast. Carbon aero package, front lift, stealth interior.",
    created_by: "sarah_market@swapex.com"
  },
  {
    make: "BMW",
    model: "M4 Competition",
    year: 2024,
    vin: "WBA43AZ05PCL82910",
    trim: "M xDrive Coupe",
    body_type: "coupe",
    transmission: "automatic",
    fuel_type: "gasoline",
    drivetrain: "AWD",
    condition: "excellent",
    mileage: 11400,
    asking_price: 84000,
    estimated_value: 84000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "Miami", state: "FL", zip: "33101" },
    description: "Twin-turbo inline 6 AWD, Isle of Man Green over Kyalami Orange carbon buckets.",
    created_by: "sarah_market@swapex.com"
  },
  {
    make: "Mercedes-Benz",
    model: "AMG GT",
    year: 2024,
    vin: "W1K190382PF829104",
    trim: "GT 63 S Coupe",
    body_type: "coupe",
    transmission: "automatic",
    fuel_type: "gasoline",
    drivetrain: "AWD",
    condition: "excellent",
    mileage: 6300,
    asking_price: 155000,
    estimated_value: 155000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1563720223185-11003d516935?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "New York", state: "NY", zip: "10001" },
    description: "V8 Biturbo Handcrafted AMG engine with Burmester 3D sound and dynamic race package.",
    created_by: "michael_escrow@swapex.com"
  },
  {
    make: "Porsche",
    model: "Taycan 4S",
    year: 2025,
    vin: "WP0AB2Y12NS182910",
    trim: "Taycan 4S Electric",
    body_type: "coupe",
    transmission: "automatic",
    fuel_type: "electric",
    drivetrain: "AWD",
    condition: "excellent",
    mileage: 2300,
    asking_price: 115000,
    estimated_value: 115000,
    carfax_verified: true,
    status: "active",
    photos: {
      exterior_front: ["https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80"]
    },
    location: { city: "Chicago", state: "IL", zip: "60601" },
    description: "Beautiful clean electric 2025 Taycan 4S. Frozen Blue Metallic with Premium Package.",
    created_by: "demo_user@swapex.com"
  }
];

export async function seedAllTestData() {
  const results = {
    usersRegistered: 0,
    vehiclesCreated: 0,
    errors: []
  };

  // 1. Register sample users and set profiles
  for (const user of SAMPLE_USERS) {
    try {
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
        options: {
          data: {
            full_name: user.full_name,
          }
        }
      });

      let userId = authData?.user?.id;

      if (signUpError) {
        console.warn(`User ${user.email} signup note:`, signUpError.message);
      }

      // Fetch user profile id
      const { data: profileData } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", user.email)
        .single();
      userId = profileData?.id;

      if (userId) {
        const { error: profileError } = await supabase
          .from("profiles")
          .update({
            full_name: user.full_name,
            phone: user.phone,
            bio: user.bio,
            location: user.location,
            membership_status: user.membership_status || "none",
            membership_plan: user.membership_plan || null,
            marketplace_membership_status: user.marketplace_membership_status || "none",
            marketplace_plan: user.marketplace_plan || null,
            bundle_subscription: user.bundle_subscription || false,
          })
          .eq("id", userId);

        if (profileError) {
          console.error(`Error updating profile for ${user.email}:`, profileError);
          results.errors.push(`Profile update error: ${profileError.message}`);
        } else {
          results.usersRegistered++;
        }
      }
    } catch (err) {
      console.error(`Error seeding user ${user.email}:`, err);
      results.errors.push(`User seed error: ${err.message}`);
    }
  }

  // 2. Seed Swap Exchange Vehicles
  for (const vehicle of SAMPLE_SWAP_VEHICLES) {
    try {
      const existing = await base44.entities.Vehicle.filter({ vin: vehicle.vin });
      if (existing.length === 0) {
        await base44.entities.Vehicle.create(vehicle);
        results.vehiclesCreated++;
      } else {
        await base44.entities.Vehicle.update(existing[0].id, vehicle);
      }
    } catch (err) {
      console.error(`Error seeding swap vehicle ${vehicle.make} ${vehicle.model}:`, err);
      results.errors.push(`Swap vehicle seed error: ${err.message}`);
    }
  }

  // 3. Seed Marketplace Vehicles
  for (const vehicle of SAMPLE_SALE_VEHICLES) {
    try {
      const existing = await base44.entities.VehicleForSale.filter({ vin: vehicle.vin });
      if (existing.length === 0) {
        await base44.entities.VehicleForSale.create(vehicle);
        results.vehiclesCreated++;
      } else {
        await base44.entities.VehicleForSale.update(existing[0].id, vehicle);
      }
    } catch (err) {
      console.error(`Error seeding sale vehicle ${vehicle.make} ${vehicle.model}:`, err);
      results.errors.push(`Sale vehicle seed error: ${err.message}`);
    }
  }

  // Also cache in localStorage for instant offline demo availability
  try {
    const combined = [...SAMPLE_SWAP_VEHICLES, ...SAMPLE_SALE_VEHICLES];
    localStorage.setItem("swapex_demo_vehicles", JSON.stringify(combined));
  } catch (e) {}

  return results;
}
