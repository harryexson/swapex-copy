import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Car, 
  FileText, 
  MessageSquare, 
  Plus, 
  Sparkles, 
  MapPin, 
  ChevronDown, 
  ArrowUpDown, 
  SlidersHorizontal,
  Search,
  CheckCircle2,
  TrendingUp,
  Bookmark,
  Zap,
  Tag,
  Store,
  Layers,
  ArrowRight,
  RefreshCw,
  Repeat,
  Heart,
  Bell,
  Star
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import InspirationVehicleCard from "../components/dashboard/InspirationVehicleCard";
import DashboardFilterSidebar from "../components/dashboard/DashboardFilterSidebar";
import MatchSuggestions from "../components/matching/MatchSuggestions";
import DreamSearchPill from "../components/dashboard/DreamSearchPill";
import PopularCarsSection from "../components/dashboard/PopularCarsSection";
import OurCollectionSection from "../components/dashboard/OurCollectionSection";
import ElevatedHeroCarCard from "../components/dashboard/ElevatedHeroCarCard";
import WishlistCard from "../components/dashboard/WishlistCard";
import SortAndFilterDrawer from "../components/dashboard/SortAndFilterDrawer";
import MobileElevatedNav from "../components/dashboard/MobileElevatedNav";
import FloatingHeroFilterBar from "../components/dashboard/FloatingHeroFilterBar";
import VehicleHistoryReportModal from "../components/vehicle/VehicleHistoryReportModal";
import { seedAllTestData } from "@/services/seedDataService";

// Curated Showcase Hero Vehicles for Elevated Mobile & Web Screen 1 style
const HERO_SHOWCASE_VEHICLES = [
  {
    id: "hero-sports-coupe",
    make: "Mazda",
    model: "MX-5 Sports Coupe",
    year: 2025,
    body_type: "Sports Coupe",
    rating: 4.9,
    trips_count: 122,
    seats: "2 Seats",
    transmission: "Automatics",
    asking_price: 170000,
    type: "swap",
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "hero-isolated-sports",
    make: "BMW",
    model: "M4 Coupe Competition",
    year: 2024,
    body_type: "Isolated Sports",
    rating: 4.8,
    trips_count: 86,
    seats: "2 Seats",
    transmission: "Automatics",
    asking_price: 165000,
    type: "marketplace",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "hero-porsche-taycan",
    make: "Porsche",
    model: "Taycan 4S Electric",
    year: 2025,
    body_type: "Electric Sports",
    rating: 5.0,
    trips_count: 94,
    seats: "4 Seats",
    transmission: "Automatics",
    asking_price: 195000,
    type: "swap",
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80",
  }
];

// Curated Wishlist Showcase Vehicles for Screen 2 style
const WISHLIST_SHOWCASE_VEHICLES = [
  {
    id: "wishlist-bmw-5-series",
    make: "BMW",
    model: "5 Series",
    year: 2026,
    is_new: true,
    rating: 4.9,
    trips_count: 0,
    location: { city: "Allentown", state: "New Mexico 31134" },
    asking_price: 200000,
    type: "marketplace",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80",
  },
  {
    id: "wishlist-benz-530i",
    make: "Mercedes-Benz",
    model: "530i Sedan",
    year: 2024,
    is_new: false,
    rating: 4.8,
    trips_count: 393,
    location: { city: "San Jose", state: "California 95112" },
    asking_price: 150000,
    type: "swap",
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&auto=format&fit=crop&q=80",
  },
  {
    id: "wishlist-porsche-911",
    make: "Porsche",
    model: "911 Carrera GTS",
    year: 2025,
    is_new: true,
    rating: 5.0,
    trips_count: 14,
    location: { city: "Chicago Hub", state: "Illinois 60601" },
    asking_price: 185000,
    type: "swap",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80",
  }
];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [currentLocation, setCurrentLocation] = useState("United States");
  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [showSortFilterDrawer, setShowSortFilterDrawer] = useState(false);
  const [customZipInput, setCustomZipInput] = useState("");
  const [activeMarketplaceChannel, setActiveMarketplaceChannel] = useState("all");
  const [activeCategoryTab, setActiveCategoryTab] = useState("all");
  const [selectedBrandChip, setSelectedBrandChip] = useState("All");
  const [sortBy, setSortBy] = useState("best_match");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [activeViewMode, setActiveViewMode] = useState("catalog"); // 'catalog', 'wishlist', 'hero'
  const [reportVehicle, setReportVehicle] = useState(null);

  const [savedFavorites, setSavedFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("swapex_saved_vehicles") || "[]");
    } catch {
      return [];
    }
  });

  // Filters State
  const [filters, setFilters] = useState({
    distanceRadius: 50,
    selectedConditions: [],
    selectedBrands: [],
    selectedBodyStyles: [],
    modelSearch: "",
    paymentMode: "finance",
    downPayment: 2500,
    monthlyPayment: 400,
    creditScore: "very_good",
    termLength: 72,
    maxPrice: 300000,
    carfaxVerified: false,
    cleanTitleOnly: false,
    singleOwner: false,
    maxMileage: null,
    minYear: 2018,
  });

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: myVehicles = [], isLoading: vehiclesLoading } = useQuery({
    queryKey: ['my-vehicles', user?.email],
    queryFn: () => base44.entities.Vehicle.filter({ created_by: user.email }),
    enabled: !!user?.email,
  });

  const { data: dbSwapVehicles = [] } = useQuery({
    queryKey: ['db-swap-vehicles'],
    queryFn: async () => {
      try {
        return await base44.entities.Vehicle.list('-created_date');
      } catch {
        return [];
      }
    },
  });

  const { data: dbSaleVehicles = [] } = useQuery({
    queryKey: ['db-sale-vehicles'],
    queryFn: async () => {
      try {
        return await base44.entities.VehicleForSale.filter({ status: 'active' }, '-created_date');
      } catch {
        return [];
      }
    },
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['my-offers', user?.email],
    queryFn: async () => {
      try {
        const sent = await base44.entities.Offer.filter({ offered_by: user.email });
        const received = await base44.entities.Offer.filter({ offered_to: user.email });
        return [...sent, ...received];
      } catch {
        return [];
      }
    },
    enabled: !!user?.email,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['recent-messages', user?.email],
    queryFn: async () => {
      try {
        return await base44.entities.Message.filter({ recipient_email: user.email }, '-created_date', 10);
      } catch {
        return [];
      }
    },
    enabled: !!user?.email,
  });

  const activeVehicles = myVehicles.filter(v => v.status === 'active');
  const pendingOffers = offers.filter(o => o.status === 'pending');
  const unreadMessages = messages.filter(m => !m.read);

  const handleToggleFavorite = (vehicle, isFav) => {
    let updated;
    if (isFav) {
      updated = [...savedFavorites.filter(v => v.id !== vehicle.id), vehicle];
    } else {
      updated = savedFavorites.filter(v => v.id !== vehicle.id);
    }
    setSavedFavorites(updated);
    try {
      localStorage.setItem("swapex_saved_vehicles", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const allInventory = useMemo(() => {
    const dbCombined = [
      ...dbSwapVehicles.map(v => ({
        ...v,
        type: 'swap',
        trim: v.trim || `${v.body_type || 'Custom'} Edition`,
        dealer_name: v.created_by ? `Member: ${v.created_by.split('@')[0]}` : "Umbrella Motors Chicago",
        asking_price: v.estimated_value || 32000,
        msrp: Math.round((v.estimated_value || 32000) * 1.1),
        est_monthly_payment: Math.round(((v.estimated_value || 32000) * 0.9) / 60 * 1.05),
      })),
      ...dbSaleVehicles.map(v => ({
        ...v,
        type: 'marketplace',
        trim: v.trim || `${v.body_type || 'Luxury'} Edition`,
        dealer_name: v.dealer_name || (v.created_by ? `Seller: ${v.created_by.split('@')[0]}` : "Verified Dealer"),
        asking_price: v.asking_price || 35000,
        msrp: Math.round((v.asking_price || 35000) * 1.12),
        est_monthly_payment: Math.round(((v.asking_price || 35000) * 0.9) / 60 * 1.05),
      }))
    ];

    const filteredDb = dbCombined.filter(v => v.created_by !== user?.email);
    const map = new Map();
    [...HERO_SHOWCASE_VEHICLES, ...WISHLIST_SHOWCASE_VEHICLES].forEach(item => map.set(item.id, item));
    filteredDb.forEach(item => map.set(item.id, item));

    return Array.from(map.values());
  }, [dbSwapVehicles, dbSaleVehicles, user]);

  // Brand Chips
  const popularBrandChips = [
    { name: "All", logo: null },
    { name: "BMW", logo: "https://www.car-logos.org/wp-content/uploads/2011/09/bmw.png" },
    { name: "Mercedes", logo: "https://www.car-logos.org/wp-content/uploads/2011/09/mercedes.png" },
    { name: "Tesla", logo: "https://www.car-logos.org/wp-content/uploads/2011/09/tesla.png" },
    { name: "Porsche", logo: "https://www.car-logos.org/wp-content/uploads/2011/09/porsche.png" },
    { name: "Audi", logo: "https://www.car-logos.org/wp-content/uploads/2011/09/audi.png" },
    { name: "Hyundai", logo: "https://www.car-logos.org/wp-content/uploads/2011/09/hyundai.png" },
    { name: "Nissan", logo: "https://www.car-logos.org/wp-content/uploads/2011/09/nissan.png" },
  ];

  // Filtering
  const filteredListings = useMemo(() => {
    let result = allInventory.filter(vehicle => {
      // 1. Top Channel filter
      if (activeMarketplaceChannel === "swap" && vehicle.type !== "swap") return false;
      if (activeMarketplaceChannel === "sale" && vehicle.type !== "marketplace") return false;
      if (activeMarketplaceChannel === "escrow" && !vehicle.carfax_verified && !vehicle.ownership_verified) return false;

      // 2. Brand Chips filter
      if (selectedBrandChip !== "All" && !vehicle.make?.toLowerCase().includes(selectedBrandChip.toLowerCase())) {
        return false;
      }

      // 3. Category Tabs filter
      if (activeCategoryTab === "matches" && !vehicle.match_score && vehicle.type !== 'swap') {
        return false;
      }
      if (activeCategoryTab === "marketplace" && vehicle.type !== 'marketplace') {
        return false;
      }
      if (activeCategoryTab === "saved") {
        return savedFavorites.some(fav => fav.id === vehicle.id);
      }

      // 4. Search Keyword filter
      if (searchKeyword) {
        const text = `${vehicle.year || ''} ${vehicle.make || ''} ${vehicle.model || ''} ${vehicle.trim || ''} ${vehicle.body_type || ''}`.toLowerCase();
        if (!text.includes(searchKeyword.toLowerCase())) return false;
      }

      // 5. Body Style filter (sedan, coupe, hatchback, suv, convertible, etc.)
      if (filters.selectedBodyStyles && filters.selectedBodyStyles.length > 0) {
        const matchesBody = filters.selectedBodyStyles.some(style => 
          vehicle.body_type?.toLowerCase() === style.toLowerCase() || 
          vehicle.trim?.toLowerCase().includes(style.toLowerCase()) ||
          vehicle.model?.toLowerCase().includes(style.toLowerCase())
        );
        if (!matchesBody) return false;
      }

      // 6. Max Price filter
      if (filters.maxPrice && (vehicle.asking_price || vehicle.estimated_value) > filters.maxPrice) return false;

      // 7. Max Mileage filter
      if (filters.maxMileage && vehicle.mileage > filters.maxMileage) return false;

      // 8. Min Year filter
      if (filters.minYear && vehicle.year < filters.minYear) return false;

      // 9. Verified filter
      if (filters.carfaxVerified && !vehicle.carfax_verified) return false;

      return true;
    });

    return result;
  }, [allInventory, activeMarketplaceChannel, activeCategoryTab, selectedBrandChip, searchKeyword, savedFavorites, filters]);

  const firstName = user?.full_name?.split(' ')[0] || "Donna";
  const fullName = user?.full_name || "Donna Freeman";

  return (
    <div className="min-h-screen bg-[#08090c] text-white pb-28">
      
      {/* ─── 1. TOP PROFILE & QUICK HUB HEADER (Matching Screen 1 Inspiration) ─── */}
      <div className="bg-black/60 backdrop-blur-xl border-b border-white/10 sticky top-0 z-40 shadow-[0_2px_15px_rgba(0,0,0,0.02)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* User Avatar + Location */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white/10 shadow-sm bg-amber-400 text-black flex items-center justify-center font-bold">
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" 
                alt={fullName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white leading-tight">
                {fullName}
              </h2>
              <p className="text-xs text-neutral-500 font-semibold flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-neutral-500" />
                <span>{currentLocation}</span>
              </p>
            </div>
          </div>

          {/* Right: Wishlist Heart Button & Notification Bell Button (Exact Inspiration Style) */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveCategoryTab(activeCategoryTab === "saved" ? "all" : "saved")}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                activeCategoryTab === "saved"
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-white/[0.03] border-white/10 text-neutral-300 hover:bg-white/[0.06]"
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-4 h-4 ${activeCategoryTab === "saved" ? "fill-rose-500" : ""}`} />
            </button>

            <Link to={createPageUrl("NotificationSettings")}>
              <button
                className="w-10 h-10 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center text-neutral-300 hover:bg-white/[0.06] transition-all relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadMessages.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>
            </Link>

            <Link to={createPageUrl("MyVehicles")} className="hidden sm:block">
              <Button size="sm" className="bg-amber-400 hover:bg-amber-300 text-black rounded-full text-xs font-bold px-4 h-10 shadow-sm">
                <Plus className="w-3.5 h-3.5 mr-1" />
                List Vehicle
              </Button>
            </Link>
          </div>

        </div>
      </div>

      {/* Main Page Container */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
        
        {/* ─── 2. SEARCH & FILTER QUICK BAR (Screen 1 Pill Bar) ─── */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
            <Input
              placeholder="Search make, model, category, or features..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="h-12 pl-11 pr-4 rounded-full bg-white/[0.04] border-white/10 shadow-sm text-sm font-medium text-white focus:ring-amber-400"
            />
          </div>

          <button
            onClick={() => setShowSortFilterDrawer(true)}
            className="h-12 px-4 rounded-full bg-white/[0.04] border border-white/10 shadow-sm hover:bg-white/[0.08] flex items-center justify-center text-neutral-300 transition-all gap-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="text-xs font-bold hidden sm:inline">Filter</span>
          </button>
        </div>

        {/* ─── BODY STYLE VEHICLE TYPE PILLS (Sedan, Coupe, Hatchback, SUV, Convertible) ─── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { name: "All Types", value: "all" },
            { name: "Sedan", value: "sedan" },
            { name: "Coupe", value: "coupe" },
            { name: "Hatchback", value: "hatchback" },
            { name: "SUV", value: "suv" },
            { name: "Convertible", value: "convertible" },
            { name: "Truck", value: "truck" }
          ].map((type) => {
            const active = filters.selectedBodyStyles?.includes(type.value) || (type.value === "all" && (!filters.selectedBodyStyles || filters.selectedBodyStyles.length === 0));
            return (
              <button
                key={type.name}
                onClick={() => {
                  if (type.value === "all") {
                    setFilters(prev => ({ ...prev, selectedBodyStyles: [] }));
                  } else {
                    setFilters(prev => ({ 
                      ...prev, 
                      selectedBodyStyles: [type.value]
                    }));
                  }
                }}
                className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                  active
                    ? "bg-blue-600 text-white shadow-md border-blue-600"
                    : "bg-white/[0.04] text-neutral-300 hover:bg-white/[0.08] border border-white/10 shadow-sm"
                }`}
              >
                <span>{type.name}</span>
              </button>
            );
          })}
        </div>

        {/* ─── 3. BRAND FILTER CHIPS BAR (Horizontal Scrollable with Icons) ─── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {popularBrandChips.map((chip) => {
            const active = selectedBrandChip === chip.name;
            return (
              <button
                key={chip.name}
                onClick={() => setSelectedBrandChip(chip.name)}
                className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                  active
                    ? "bg-amber-400 text-black shadow-md"
                    : "bg-white/[0.04] text-neutral-300 hover:bg-white/[0.08] border border-white/10 shadow-sm"
                }`}
              >
                {chip.logo && (
                  <img
                    src={chip.logo}
                    alt={chip.name}
                    className="w-3.5 h-3.5 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}
                <span>{chip.name}</span>
              </button>
            );
          })}
        </div>

        {/* ─── 4. FLOATING HERO FILTER BAR (Attached Image 2 Inspiration) ─── */}
        <FloatingHeroFilterBar
          onFilterSubmit={({ tab, vehicleType, location, targetMakeModel }) => {
            if (tab) setActiveMarketplaceChannel(tab);
            if (location) setCurrentLocation(location);
            if (targetMakeModel) {
              const matchedKeyword = targetMakeModel.split(',')[0].trim();
              if (matchedKeyword !== "Porsche" && matchedKeyword !== "Audi" && matchedKeyword !== "BMW" && matchedKeyword !== "Any Luxury Make") {
                setSearchKeyword(matchedKeyword);
              } else {
                setSelectedBrandChip(matchedKeyword === "Any Luxury Make" ? "All" : matchedKeyword);
                setSearchKeyword("");
              }
            }
            if (vehicleType) {
              const typeLower = vehicleType.toLowerCase();
              let styles = [];
              if (typeLower.includes("sedan")) styles.push("sedan");
              if (typeLower.includes("suv")) styles.push("suv");
              if (typeLower.includes("coupe")) styles.push("coupe");
              if (typeLower.includes("convertible")) styles.push("convertible");
              if (typeLower.includes("electric") || typeLower.includes("ev")) styles.push("electric");
              setFilters(prev => ({
                ...prev,
                selectedBodyStyles: styles
              }));
            }
          }}
        />

        {/* ─── QUICK ESCROW APPOINTMENT & TEST SEED BAR ─── */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-[28px] p-5 sm:p-6 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-lg">
              🛡️
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-extrabold text-white">
                Book Safe Escrow & 150-Point Parity Inspection
              </h4>
              <p className="text-xs text-neutral-400">
                Lock verified appointments with certified inspectors, title parity guarantee & Stripe Escrow.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                const res = await seedAllTestData();
                alert(`Test data seeded successfully! Created ${res.vehiclesCreated} vehicles.`);
                window.location.reload();
              }}
              className="rounded-full bg-white/[0.05] text-neutral-300 border-white/10 hover:bg-white/[0.1] text-xs font-bold px-4 py-5"
            >
              ⚡ Seed Test Data
            </Button>

            <Link to={createPageUrl("AppointmentBooking")}>
              <Button className="rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs px-5 py-5 shadow-md">
                <span>Book Appointment</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* ─── 5. DREAM SEARCH BAR & MARKETPLACE CHANNELS ─── */}
        <DreamSearchPill
          activeMarketplace={activeMarketplaceChannel}
          onMarketplaceChange={setActiveMarketplaceChannel}
          onSearch={({ brand, model, location }) => {
            const queryParams = [];
            if (brand && brand !== "All Brands") queryParams.push(`make=${encodeURIComponent(brand)}`);
            if (model && model !== "Any") queryParams.push(`model=${encodeURIComponent(model)}`);
            if (location) queryParams.push(`location=${encodeURIComponent(location)}`);
            
            // Pass optionType in query
            if (activeMarketplaceChannel && activeMarketplaceChannel !== 'all') {
              queryParams.push(`optionType=${encodeURIComponent(activeMarketplaceChannel)}`);
            }
            
            const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
            const targetPage = activeMarketplaceChannel === "sale" ? "MarketplaceBrowse" : "Browse";
            window.location.href = `${createPageUrl(targetPage)}${queryString}`;
          }}
        />

        {/* ─── 6. HERO CARDS SECTION (Screen 1 Inspiration Style) ─── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <span>⚡</span>
              <span>Featured Luxury Drive & Swaps</span>
            </h3>
            <Link 
              to={createPageUrl("Browse")}
              className="text-xs sm:text-sm font-bold text-[#3B66FF] hover:text-[#2B56EF] flex items-center gap-1"
            >
              <span>See all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HERO_SHOWCASE_VEHICLES.map((vehicle) => (
              <ElevatedHeroCarCard
                key={vehicle.id}
                vehicle={vehicle}
                isFavorite={savedFavorites.some(f => f.id === vehicle.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </div>

        {/* ─── 6. POPULAR CARS (Watermark Showcase Cards) ─── */}
        <PopularCarsSection />

        {/* ─── 7. WISHLIST & VERTICAL CATALOG SECTION (Screen 2 Inspiration Style) ─── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Wishlist & Swap Candidates
              </h3>
              <p className="text-xs text-neutral-500 font-medium">
                Verified luxury automobiles with transparent pricing & parity verification
              </p>
            </div>
            <Link 
              to={createPageUrl("Browse")}
              className="text-xs sm:text-sm font-bold text-[#3B66FF] hover:text-[#2B56EF] flex items-center gap-1"
            >
              <span>See all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WISHLIST_SHOWCASE_VEHICLES.map((vehicle) => (
              <WishlistCard
                key={vehicle.id}
                vehicle={vehicle}
                isFavorite={true}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </div>

        {/* ─── 8. OUR COLLECTION SECTION (Minimalist Silhouettes) ─── */}
        <OurCollectionSection selectedMarketplace={activeMarketplaceChannel} />

        {/* ─── 9. FULL CATALOG GRID & COLLAPSIBLE FILTERS ─── */}
        <div className="space-y-6 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              Explore Available Vehicles ({filteredListings.length}+)
            </h3>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSortFilterDrawer(true)}
                className="rounded-full text-xs font-bold gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Sort & Filter</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 xl:col-span-3 hidden lg:block">
              <DashboardFilterSidebar
                filters={filters}
                onFilterChange={(key, val) => setFilters(prev => ({ ...prev, [key]: val }))}
                onReset={() => {
                  setFilters({
                    distanceRadius: 50,
                    selectedConditions: [],
                    selectedBrands: [],
                    selectedBodyStyles: [],
                    modelSearch: "",
                    paymentMode: "finance",
                    downPayment: 2500,
                    monthlyPayment: 400,
                    creditScore: "very_good",
                    termLength: 72,
                    maxPrice: 300000,
                    carfaxVerified: false,
                    cleanTitleOnly: false,
                    singleOwner: false,
                    maxMileage: null,
                    minYear: 2018,
                  });
                  setSelectedBrandChip("All");
                  setSearchKeyword("");
                }}
                totalResults={filteredListings.length}
              />
            </div>

            <div className="lg:col-span-8 xl:col-span-9">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredListings.map((vehicle) => (
                  <InspirationVehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    userVehicle={activeVehicles[0] || null}
                    isFavorite={savedFavorites.some(f => f.id === vehicle.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ─── 10. SORT & FILTER DRAWER MODAL (Screen 3 Inspiration Style) ─── */}
      <SortAndFilterDrawer
        isOpen={showSortFilterDrawer}
        onClose={() => setShowSortFilterDrawer(false)}
        initialFilters={{
          brand: selectedBrandChip,
          priceRange: [80, 200],
        }}
        onApply={({ brand, minPrice, maxPrice, sortBy: sb }) => {
          if (brand) setSelectedBrandChip(brand);
          if (sb) setSortBy(sb === "Price High" ? "price_desc" : sb === "Price Low" ? "price_asc" : "best_match");
          if (maxPrice) setFilters(prev => ({ ...prev, maxPrice }));
        }}
      />

      {/* ─── VEHICLE HISTORY REPORT MODAL ─── */}
      <VehicleHistoryReportModal
        isOpen={!!reportVehicle}
        onClose={() => setReportVehicle(null)}
        vehicle={reportVehicle}
      />

      {/* ─── 11. FLOATING ISLAND NAVIGATION DOCK (Mobile Screen 1 & 3 Style) ─── */}
      <MobileElevatedNav />

    </div>
  );
}