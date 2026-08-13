import { base44 } from "@/api/base44Client";

export const SAMPLE_SEED_VEHICLES = [
  {
    make: "Porsche",
    model: "911 Turbo S",
    year: 2025,
    vin: "WP0AD2A98NS291834",
    trim: "Turbo S Cabriolet",
    body_type: "coupe",
    transmission: "Automatic",
    fuel_type: "Petrol",
    mileage: 3800,
    estimated_value: 195000,
    asking_price: 195000,
    carfax_verified: true,
    status: "active",
    photos_list: ["https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80"],
    location: { city: "Chicago", state: "IL", zip: "60601" },
    description: "Mint condition 2025 Porsche 911 Turbo S with factory carbon ceramics, sport exhaust, and full Carfax parity certification."
  },
  {
    make: "Nissan",
    model: "GT-R Nismo",
    year: 2024,
    vin: "JN1GA49R7NM829104",
    trim: "Nismo 3.8 V6 Twin-Turbo",
    body_type: "coupe",
    transmission: "Automatic",
    fuel_type: "Petrol",
    mileage: 8200,
    estimated_value: 135000,
    asking_price: 135000,
    carfax_verified: true,
    status: "active",
    photos_list: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&auto=format&fit=crop&q=80"],
    location: { city: "San Francisco", state: "CA", zip: "94102" },
    description: "2024 GT-R Nismo with titanium exhaust, Recaro carbon buckets, and full maintenance log."
  },
  {
    make: "Chevrolet",
    model: "Corvette Z06",
    year: 2024,
    vin: "1G1YC2D49P5829103",
    trim: "Z06 3LZ Carbon Fiber",
    body_type: "coupe",
    transmission: "Automatic",
    fuel_type: "Petrol",
    mileage: 5100,
    estimated_value: 125000,
    asking_price: 125000,
    carfax_verified: true,
    status: "active",
    photos_list: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80"],
    location: { city: "Miami", state: "FL", zip: "33101" },
    description: "Flat-plane crank 5.5L V8 beast. Carbon aero package, front lift, stealth interior."
  },
  {
    make: "BMW",
    model: "M4 Competition",
    year: 2024,
    vin: "WBA43AZ05PCL82910",
    trim: "M xDrive Coupe",
    body_type: "coupe",
    transmission: "Automatic",
    fuel_type: "Petrol",
    mileage: 11400,
    estimated_value: 84000,
    asking_price: 84000,
    carfax_verified: true,
    status: "active",
    photos_list: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80"],
    location: { city: "New York", state: "NY", zip: "10001" },
    description: "Twin-turbo inline 6 AWD, Isle of Man Green over Kyalami Orange carbon buckets."
  },
  {
    make: "Mercedes-Benz",
    model: "AMG GT",
    year: 2024,
    vin: "W1K190382PF829104",
    trim: "GT 63 S Coupe",
    body_type: "coupe",
    transmission: "Automatic",
    fuel_type: "Petrol",
    mileage: 6300,
    estimated_value: 155000,
    asking_price: 155000,
    carfax_verified: true,
    status: "active",
    photos_list: ["https://images.unsplash.com/photo-1563720223185-11003d516935?w=900&auto=format&fit=crop&q=80"],
    location: { city: "Los Angeles", state: "CA", zip: "90001" },
    description: "V8 Biturbo Handcrafted AMG engine with Burmester 3D sound and dynamic race package."
  }
];

export async function seedAllTestData() {
  const results = {
    vehiclesCreated: 0,
    errors: []
  };

  try {
    for (const vehicle of SAMPLE_SEED_VEHICLES) {
      // 1. Seed Swap Exchange vehicle
      try {
        await base44.entities.Vehicle.create({
          ...vehicle,
          created_by: "demo_user@swapex.com"
        });
        results.vehiclesCreated++;
      } catch (err) {
        console.warn(`Note on swap vehicle seed: ${err.message}`);
      }

      // 2. Seed Direct Sale Marketplace vehicle
      try {
        await base44.entities.VehicleForSale.create({
          ...vehicle,
          created_by: "demo_user@swapex.com",
          status: "active"
        });
        results.vehiclesCreated++;
      } catch (err) {
        console.warn(`Note on sale vehicle seed: ${err.message}`);
      }
    }
  } catch (e) {
    console.error("Seed error:", e);
  }

  // Also cache in localStorage for instant offline demo availability
  try {
    localStorage.setItem("swapex_demo_vehicles", JSON.stringify(SAMPLE_SEED_VEHICLES));
  } catch (e) {}

  return results;
}
