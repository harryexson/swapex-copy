import React, { useState, useMemo, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import VehicleCard from "../components/vehicles/VehicleCard";
import SearchBar from "../components/vehicles/SearchBar";
import AdvancedFilters from "../components/vehicles/AdvancedFilters";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpDown, Repeat, Sparkles, SlidersHorizontal, ShieldCheck, MapPin } from "lucide-react";
import { INITIAL_SWAP_VEHICLES } from "@/api/mockData";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

export default function BrowsePage() {
  const { user } = useAuth();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date_newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [filters, setFilters] = useState({
    bodyType: 'all',
    fuelType: 'all',
    transmission: 'all',
    drivetrain: 'all',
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
    targetMake: null,
    swapType: 'all',
    swapWindow: 'all',
    deliveryRequired: false,
    collectionRequired: false,
    city: null,
    state: null,
    distanceRadius: 'all'
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const qMake = params.get('make');
    const qModel = params.get('model');
    const qSearch = params.get('q');
    const qBody = params.get('bodyType');
    
    if (qMake || qModel || qSearch || qBody) {
      setFilters(prev => ({
        ...prev,
        make: qMake || prev.make,
        model: qModel || prev.model,
        bodyType: qBody || prev.bodyType,
      }));
      if (qSearch) setSearchTerm(qSearch);
      if (qMake && !qSearch) setSearchTerm(qMake);
    }
  }, [location.search]);

  // Load swap vehicles
  const { data: swapVehicles = INITIAL_SWAP_VEHICLES, isLoading } = useQuery({
    queryKey: ['swap-vehicles-list'],
    queryFn: async () => {
      try {
        const list = await base44.entities.Vehicle.list('-created_date');
        if (list && list.length > 0) return list;
        return INITIAL_SWAP_VEHICLES;
      } catch {
        return INITIAL_SWAP_VEHICLES;
      }
    },
  });

  const handleResetFilters = () => {
    setFilters({
      bodyType: 'all',
      fuelType: 'all',
      transmission: 'all',
      drivetrain: 'all',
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
      targetMake: null,
      swapType: 'all',
      swapWindow: 'all',
      deliveryRequired: false,
      collectionRequired: false,
      city: null,
      state: null,
      distanceRadius: 'all'
    });
    setSearchTerm("");
    setCurrentPage(1);
    toast.success("Filters reset to default");
  };

  const filteredVehicles = useMemo(() => {
    let result = [...swapVehicles];

    // Search query filter
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(v => {
        const fullTitle = `${v.year} ${v.make} ${v.model} ${v.trim || ''}`.toLowerCase();
        const cityState = `${v.location?.city || ''} ${v.location?.state || ''}`.toLowerCase();
        const target = (v.target_make || '').toLowerCase();
        return fullTitle.includes(q) || cityState.includes(q) || target.includes(q);
      });
    }

    // Vehicle Specs Filters
    if (filters.make) {
      result = result.filter(v => v.make?.toLowerCase().includes(filters.make.toLowerCase()));
    }
    if (filters.model) {
      result = result.filter(v => v.model?.toLowerCase().includes(filters.model.toLowerCase()) || v.trim?.toLowerCase().includes(filters.model.toLowerCase()));
    }
    if (filters.bodyType && filters.bodyType !== 'all') {
      result = result.filter(v => v.body_type?.toLowerCase() === filters.bodyType.toLowerCase());
    }
    if (filters.fuelType && filters.fuelType !== 'all') {
      result = result.filter(v => v.fuel_type?.toLowerCase() === filters.fuelType.toLowerCase());
    }
    if (filters.transmission && filters.transmission !== 'all') {
      result = result.filter(v => v.transmission?.toLowerCase() === filters.transmission.toLowerCase());
    }
    if (filters.drivetrain && filters.drivetrain !== 'all') {
      result = result.filter(v => v.drivetrain === filters.drivetrain);
    }
    if (filters.condition && filters.condition.length > 0) {
      result = result.filter(v => filters.condition.includes(v.condition));
    }
    if (filters.carfaxVerified) {
      result = result.filter(v => v.carfax_verified || v.vinaudit_verified);
    }
    if (filters.minYear) {
      result = result.filter(v => v.year >= filters.minYear);
    }
    if (filters.maxYear) {
      result = result.filter(v => v.year <= filters.maxYear);
    }
    if (filters.minPrice) {
      result = result.filter(v => (v.estimated_value || 0) >= filters.minPrice);
    }
    if (filters.maxPrice) {
      result = result.filter(v => (v.estimated_value || 0) <= filters.maxPrice);
    }
    if (filters.maxMileage) {
      result = result.filter(v => (v.mileage || 0) <= filters.maxMileage);
    }

    // Swap Criteria Filters
    if (filters.targetMake) {
      result = result.filter(v => (v.target_make || '').toLowerCase().includes(filters.targetMake.toLowerCase()));
    }
    if (filters.swapType && filters.swapType !== 'all') {
      result = result.filter(v => v.swap_type === filters.swapType);
    }
    if (filters.swapWindow && filters.swapWindow !== 'all') {
      result = result.filter(v => v.swap_window === filters.swapWindow);
    }
    if (filters.deliveryRequired) {
      result = result.filter(v => v.delivery_required);
    }
    if (filters.collectionRequired) {
      result = result.filter(v => v.collection_required);
    }

    // Location Filters
    if (filters.city) {
      result = result.filter(v => v.location?.city?.toLowerCase().includes(filters.city.toLowerCase()));
    }
    if (filters.state) {
      result = result.filter(v => v.location?.state?.toLowerCase().includes(filters.state.toLowerCase()));
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'price_high') return (b.estimated_value || 0) - (a.estimated_value || 0);
      if (sortBy === 'price_low') return (a.estimated_value || 0) - (b.estimated_value || 0);
      if (sortBy === 'mileage_low') return (a.mileage || 0) - (b.mileage || 0);
      if (sortBy === 'year_newest') return (b.year || 0) - (a.year || 0);
      return new Date(b.created_date || 0) - new Date(a.created_date || 0);
    });

    return result;
  }, [swapVehicles, searchTerm, filters, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage) || 1;
  const paginatedVehicles = filteredVehicles.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="min-h-screen bg-[#08090c] text-white p-4 sm:p-8 space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Page Hero Header */}
        <div className="relative p-6 sm:p-10 bg-gradient-to-br from-white/[0.06] via-white/[0.03] to-transparent backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-amber-400 text-gray-900 font-black px-3 py-1">
                <Repeat className="w-3.5 h-3.5 mr-1" /> DEDICATED CAR EXCHANGE
              </Badge>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-xs">
                Bonded Escrow Protected
              </Badge>
            </div>
            
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Vehicle-to-Vehicle Exchange Marketplace
            </h1>
            
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
              Trade your car directly with verified owners. Discover matching swap partners, lock in agreed cash parity, and execute digital legally binding contracts.
            </p>
          </div>
        </div>

        {/* Search Engine & Top Controls */}
        <div className="grid lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-8">
            <SearchBar
              value={searchTerm}
              onChange={(val) => { setSearchTerm(val); setCurrentPage(1); }}
              vehicles={swapVehicles}
              placeholder="Search swap vehicles by make, model, year, location, or desired target..."
            />
          </div>

          <div className="lg:col-span-4 flex items-center gap-3">
            <Select value={sortBy} onValueChange={(val) => setSortBy(val)}>
              <SelectTrigger className="bg-white/[0.04] border-white/10 text-white rounded-2xl py-5 text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
                  <SelectValue placeholder="Sort By" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                <SelectItem value="date_newest">Newest Swaps First</SelectItem>
                <SelectItem value="price_high">Highest Swap Value</SelectItem>
                <SelectItem value="price_low">Lowest Swap Value</SelectItem>
                <SelectItem value="mileage_low">Lowest Mileage</SelectItem>
                <SelectItem value="year_newest">Newest Model Year</SelectItem>
              </SelectContent>
            </Select>

            <Link to="/AllMyListings">
              <Button className="bg-amber-400 hover:bg-amber-600 text-gray-900 font-bold text-xs py-5 rounded-2xl whitespace-nowrap shadow-md shadow-amber-500/20">
                + List My Vehicle
              </Button>
            </Link>
          </div>
        </div>

        {/* Main Content Layout (Sidebar Filters + Vehicle Grid) */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Filters Sidebar */}
          <div className="lg:col-span-4 space-y-6 sticky top-24">
            <AdvancedFilters
              filters={filters}
              onFilterChange={(f) => { setFilters(f); setCurrentPage(1); }}
              onReset={handleResetFilters}
              showPrice={true}
              showSwapCriteria={true}
            />
          </div>

          {/* Vehicle Grid & Pagination */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between text-xs text-neutral-500 border-b border-white/10 pb-3">
              <span>Showing <strong className="text-white">{filteredVehicles.length}</strong> available vehicle swaps</span>
              <span>Page {currentPage} of {totalPages}</span>
            </div>

            {isLoading ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => (
                  <Skeleton key={i} className="h-96 rounded-3xl bg-white/[0.04]" />
                ))}
              </div>
            ) : paginatedVehicles.length === 0 ? (
              <div className="p-16 bg-white/[0.03] border border-white/10 rounded-3xl text-center space-y-4">
                <Repeat className="w-12 h-12 text-white/10 mx-auto" />
                <h3 className="text-xl font-bold text-white">No Matching Swap Listings Found</h3>
                <p className="text-xs text-neutral-500 max-w-md mx-auto">
                  Try adjusting your make/model or distance criteria, or reset all filters to explore the entire active exchange garage.
                </p>
                <Button onClick={handleResetFilters} className="bg-amber-400 hover:bg-amber-600 text-gray-900 font-bold text-xs">
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-6">
                {paginatedVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6 border-t border-white/10">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="border-white/15 text-neutral-400 hover:text-white rounded-xl"
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                  <Button
                    key={pg}
                    size="sm"
                    onClick={() => setCurrentPage(pg)}
                    className={`rounded-xl font-bold text-xs h-9 w-9 ${
                      currentPage === pg 
                        ? 'bg-amber-400 text-gray-900' 
                        : 'bg-white/[0.04] border border-white/10 text-neutral-500 hover:text-white'
                    }`}
                  >
                    {pg}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="border-white/15 text-neutral-400 hover:text-white rounded-xl"
                >
                  Next
                </Button>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}