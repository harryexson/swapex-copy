import React, { useState, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import VehicleCard from "../components/vehicles/VehicleCard";
import MarketplaceVehicleCard from "../components/marketplace/MarketplaceVehicleCard";
import SearchBar from "../components/vehicles/SearchBar";
import AdvancedFilters from "../components/vehicles/AdvancedFilters";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowUpDown } from "lucide-react";

export default function BrowsePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    bodyType: 'all',
    fuelType: 'all',
    transmission: 'all',
    condition: [],
    carfaxVerified: false,
    minPrice: null,
    maxPrice: null,
    minMileage: null,
    maxMileage: null,
    minYear: null,
    maxYear: null,
    make: null,
    model: null,
    drivetrain: null,
    color: null,
    optionType: 'swap',
    location: null,
  });
  const [sortBy, setSortBy] = useState('date_newest');
  const [user, setUser] = useState(null);

  const location = useLocation();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
    
    const params = new URLSearchParams(location.search);
    const qMake = params.get('make');
    const qModel = params.get('model');
    const qLocation = params.get('location');
    const qBodyType = params.get('bodyType');
    
    if (qMake || qModel || qLocation || qBodyType) {
      setFilters(prev => ({
        ...prev,
        make: qMake || prev.make,
        model: qModel || prev.model,
        bodyType: qBodyType || prev.bodyType,
        location: qLocation || prev.location,
      }));
      if (qLocation) {
        setSearchTerm(qLocation);
      }
    }
  }, [location.search]);

  const { data: swapVehicles = [], isLoading: isLoadingSwaps } = useQuery({
    queryKey: ['swap-vehicles'],
    queryFn: async () => {
      try {
        const allVehicles = await base44.entities.Vehicle.list('-created_date');
        return allVehicles.map(v => ({ ...v, optionType: 'swap' }));
      } catch (err) {
        console.error('Error fetching swap vehicles:', err);
        return [];
      }
    },
  });

  const { data: saleVehicles = [], isLoading: isLoadingSales } = useQuery({
    queryKey: ['sale-vehicles'],
    queryFn: async () => {
      try {
        const allVehicles = await base44.entities.VehicleForSale.list('-created_date');
        return allVehicles.map(v => ({ ...v, optionType: 'marketplace' }));
      } catch (err) {
        console.error('Error fetching sale vehicles:', err);
        return [];
      }
    },
  });

  const vehicles = useMemo(() => {
    return [...swapVehicles, ...saleVehicles];
  }, [swapVehicles, saleVehicles]);

  const isLoading = isLoadingSwaps || isLoadingSales;
  const error = null;

  const filteredVehicles = useMemo(() => {
    let filtered = vehicles.filter(vehicle => {
      // Don't show user's own vehicles
      if (vehicle.created_by === user?.email) return false;
      
      // Only show active vehicles
      if (vehicle.status !== 'active') return false;
      
      // Search filter - check multiple attributes
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          vehicle.make?.toLowerCase().includes(searchLower) ||
          vehicle.model?.toLowerCase().includes(searchLower) ||
          vehicle.year?.toString().includes(searchLower) ||
          vehicle.color?.toLowerCase().includes(searchLower) ||
          vehicle.location?.city?.toLowerCase().includes(searchLower) ||
          vehicle.location?.state?.toLowerCase().includes(searchLower) ||
          vehicle.location?.zip?.toLowerCase().includes(searchLower) ||
          `${vehicle.year} ${vehicle.make} ${vehicle.model}`.toLowerCase().includes(searchLower);
        
        if (!matchesSearch) return false;
      }

      // Option Type filter
      if (filters.optionType && filters.optionType !== "all") {
        if (filters.optionType === "swap" && vehicle.optionType !== "swap") return false;
        if (filters.optionType === "marketplace" && vehicle.optionType !== "marketplace") return false;
        if (filters.optionType === "escrow") {
          // Escrow/delivery vehicles are verified listings
          if (!vehicle.carfax_verified && !vehicle.ownership_verified) return false;
        }
      }

      // Current Location filter
      if (filters.location) {
        const locLower = filters.location.toLowerCase();
        const matchesLocation =
          vehicle.location?.city?.toLowerCase().includes(locLower) ||
          vehicle.location?.state?.toLowerCase().includes(locLower) ||
          vehicle.location?.zip?.toLowerCase().includes(locLower);
        if (!matchesLocation) return false;
      }
      
      // Body type filter
      if (filters.bodyType !== "all" && vehicle.body_type !== filters.bodyType) return false;
      
      // Fuel type filter
      if (filters.fuelType !== "all" && vehicle.fuel_type !== filters.fuelType) return false;
      
      // Transmission filter
      if (filters.transmission !== "all" && vehicle.transmission !== filters.transmission) return false;
      
      // Condition filter
      if (filters.condition.length > 0 && !filters.condition.includes(vehicle.condition)) return false;
      
      // Carfax verified filter
      if (filters.carfaxVerified && !vehicle.carfax_verified) return false;
      
      // Price range filter (estimated_value for swap, asking_price for sale)
      const vehiclePrice = vehicle.optionType === 'marketplace' ? (vehicle.asking_price || 0) : (vehicle.estimated_value || 0);
      if (filters.minPrice && vehiclePrice < filters.minPrice) return false;
      if (filters.maxPrice && vehiclePrice > filters.maxPrice) return false;
      
      // Mileage filter
      if (filters.minMileage && vehicle.mileage < filters.minMileage) return false;
      if (filters.maxMileage && vehicle.mileage > filters.maxMileage) return false;
      
      // Year filter
      if (filters.minYear && vehicle.year < filters.minYear) return false;
      if (filters.maxYear && vehicle.year > filters.maxYear) return false;
      
      // Make filter
      if (filters.make && vehicle.make?.toLowerCase() !== filters.make.toLowerCase()) return false;
      
      // Model filter
      if (filters.model && !vehicle.model?.toLowerCase().includes(filters.model.toLowerCase())) return false;
      
      // Drivetrain filter
      if (filters.drivetrain && vehicle.drivetrain !== filters.drivetrain) return false;
      
      // Color filter
      if (filters.color && vehicle.color?.toLowerCase() !== filters.color.toLowerCase()) return false;
      
      return true;
    });

    // Apply sorting
    filtered.sort((a, b) => {
      const aVal = a.optionType === 'marketplace' ? (a.asking_price || 0) : (a.estimated_value || 0);
      const bVal = b.optionType === 'marketplace' ? (b.asking_price || 0) : (b.estimated_value || 0);
      switch (sortBy) {
        case 'price_low':
          return aVal - bVal;
        case 'price_high':
          return bVal - aVal;
        case 'mileage_low':
          return (a.mileage || 0) - (b.mileage || 0);
        case 'mileage_high':
          return (b.mileage || 0) - (a.mileage || 0);
        case 'year_newest':
          return (b.year || 0) - (a.year || 0);
        case 'year_oldest':
          return (a.year || 0) - (b.year || 0);
        case 'date_newest':
          return new Date(b.created_date) - new Date(a.created_date);
        case 'date_oldest':
          return new Date(a.created_date) - new Date(b.created_date);
        default:
          return 0;
      }
    });

    return filtered;
  }, [vehicles, user, searchTerm, filters, sortBy]);

  const handleResetFilters = () => {
    setFilters({
      bodyType: 'all',
      fuelType: 'all',
      transmission: 'all',
      condition: [],
      carfaxVerified: false,
      minPrice: null,
      maxPrice: null,
      minMileage: null,
      maxMileage: null,
      minYear: null,
      maxYear: null,
      make: null,
      model: null,
      drivetrain: null,
      color: null,
      optionType: 'swap',
      location: null,
    });
    setSearchTerm('');
    setSortBy('date_newest');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Browse Vehicles for Swap</h1>
          <p className="text-slate-600 text-lg">
            Find your perfect swap match - {vehicles.filter(v => v.status === 'active' && v.created_by !== user?.email).length} vehicles available
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>Error loading vehicles: {error.message}</AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-4 gap-6 mb-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <AdvancedFilters
              filters={filters}
              onFilterChange={setFilters}
              onReset={handleResetFilters}
              showPrice={true}
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search Bar */}
            <div className="mb-6">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                vehicles={vehicles}
                placeholder="Search by make, model, year, color..."
              />
            </div>

            {/* Results Summary and Sort */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <p className="text-slate-600">
                  <span className="font-bold text-slate-900">{filteredVehicles.length}</span> vehicles found
                </p>
                {(searchTerm || filters.bodyType !== 'all' || filters.condition.length > 0 || filters.carfaxVerified) && (
                  <Badge variant="outline" className="text-amber-600 border-amber-600">
                    Filtered
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-slate-500" />
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date_newest">Date Listed: Newest</SelectItem>
                    <SelectItem value="date_oldest">Date Listed: Oldest</SelectItem>
                    <SelectItem value="price_low">Price: Low to High</SelectItem>
                    <SelectItem value="price_high">Price: High to Low</SelectItem>
                    <SelectItem value="mileage_low">Mileage: Low to High</SelectItem>
                    <SelectItem value="mileage_high">Mileage: High to Low</SelectItem>
                    <SelectItem value="year_newest">Year: Newest First</SelectItem>
                    <SelectItem value="year_oldest">Year: Oldest First</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Vehicle Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-96 rounded-2xl" />
                ))}
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                <p className="text-slate-500 text-lg mb-2">
                  No vehicles found matching your criteria
                </p>
                <p className="text-slate-400 text-sm mb-6">
                  Try adjusting your filters or search term
                </p>
                <button
                  onClick={handleResetFilters}
                  className="text-amber-600 hover:text-amber-700 font-medium"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredVehicles.map((vehicle) => (
                  vehicle.optionType === 'marketplace' ? (
                    <MarketplaceVehicleCard key={vehicle.id} vehicle={vehicle} />
                  ) : (
                    <VehicleCard key={vehicle.id} vehicle={vehicle} />
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}