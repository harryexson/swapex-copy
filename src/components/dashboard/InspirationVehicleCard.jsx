import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Fuel, 
  Settings2, 
  Users, 
  MapPin, 
  Building2, 
  Heart, 
  Plus, 
  Check, 
  Info,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCompare } from "../compare/CompareContext";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function InspirationVehicleCard({ 
  vehicle, 
  userVehicle = null,
  isFavorite = false, 
  onToggleFavorite = null,
  calculatedMonthlyPayment = null 
}) {
  const { addToCompare, removeFromCompare, isInCompare, compareCount } = useCompare();
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [localFavorited, setLocalFavorited] = useState(isFavorite);
  const inCompare = isInCompare(vehicle.id);

  // Extract or build multi-photo array
  const photos = React.useMemo(() => {
    if (Array.isArray(vehicle.photos_list) && vehicle.photos_list.length > 0) {
      return vehicle.photos_list;
    }
    const list = [];
    if (vehicle.photos?.exterior_front?.[0]) list.push(vehicle.photos.exterior_front[0]);
    if (vehicle.photos?.exterior_sides?.[0]) list.push(vehicle.photos.exterior_sides[0]);
    if (vehicle.photos?.exterior_rear?.[0]) list.push(vehicle.photos.exterior_rear[0]);
    if (vehicle.photos?.interior_front?.[0]) list.push(vehicle.photos.interior_front[0]);
    
    if (list.length === 0) {
      if (vehicle.primary_photo) {
        list.push(vehicle.primary_photo);
      } else {
        list.push(
          "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80"
        );
      }
    }
    return list;
  }, [vehicle]);

  const handleCompareClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      removeFromCompare(vehicle.id);
      toast.success("Removed from comparison");
    } else {
      if (compareCount >= 4) {
        toast.error("Maximum 4 vehicles can be compared at once");
        return;
      }
      const added = addToCompare(vehicle);
      if (added) {
        toast.success(`Added ${vehicle.year} ${vehicle.make} ${vehicle.model} to comparison`);
      }
    }
  };

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = !localFavorited;
    setLocalFavorited(newState);
    if (onToggleFavorite) {
      onToggleFavorite(vehicle, newState);
    } else {
      toast.success(newState ? "Added to your Saved Vehicles" : "Removed from Saved Vehicles");
    }
  };

  const nextPhoto = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const prevPhoto = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  // Pricing calculations
  const listPrice = vehicle.asking_price || vehicle.estimated_value || vehicle.price || 35000;
  const msrpPrice = vehicle.msrp || Math.round(listPrice * 1.12);
  const monthlyEst = calculatedMonthlyPayment || vehicle.est_monthly_payment || Math.round((listPrice - (listPrice * 0.1)) / 60 * 1.05);

  // Specs & details
  const fuelType = vehicle.fuel_type || "Petrol";
  const transmission = vehicle.transmission || "Automatic";
  const seats = vehicle.seats || (vehicle.body_type?.toLowerCase() === "coupe" ? "4 Seater" : "5 Seater");
  const trimOrBody = vehicle.trim || vehicle.body_type_label || (vehicle.body_type ? `${vehicle.body_type} edition` : "Limited 4dr hatchback");
  const sellerName = vehicle.dealer_name || vehicle.seller_name || (vehicle.created_by ? `${vehicle.created_by.split('@')[0]}` : "Umbrella Motors Chicago");
  const locationCity = vehicle.location?.city ? `${vehicle.location.city}, ${vehicle.location.state || 'IL'}` : "Chicago, IL";
  const distanceMiles = vehicle.distance_miles ? `${vehicle.distance_miles} mi away` : "5 mi away";

  // URL Target
  const detailUrl = vehicle.type === 'marketplace' || vehicle.asking_price
    ? `${createPageUrl("MarketplaceVehicleDetails")}?id=${vehicle.id}`
    : `${createPageUrl("VehicleDetails")}?id=${vehicle.id}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="h-full"
    >
      <div className="bg-white/[0.04] rounded-[28px] p-4 sm:p-5 border border-white/10 shadow-[0_4px_25px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.09)] transition-all duration-300 flex flex-col justify-between h-full group">
        
        {/* Top: Image Section with Pagination & Badges */}
        <div>
          <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] group/img">
            <img
              src={photos[activePhotoIndex] || photos[0]}
              alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80";
              }}
            />

            {/* Badges Overlay */}
            <div className="absolute top-3.5 right-3.5 flex flex-col gap-1.5 items-end">
              {vehicle.is_new ? (
                <Badge className="bg-purple-100 hover:bg-purple-100 text-purple-700 border-none font-semibold text-xs px-2.5 py-0.5 rounded-full shadow-sm">
                  New
                </Badge>
              ) : vehicle.match_score ? (
                <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-none font-bold text-xs px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {vehicle.match_score}% Match
                </Badge>
              ) : vehicle.carfax_verified || vehicle.vinaudit_verified ? (
                <Badge className="bg-emerald-100 hover:bg-emerald-100 text-emerald-800 border-none font-medium text-xs px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Verified
                </Badge>
              ) : (
                <Badge className="bg-white/[0.04]/90 hover:bg-white/[0.04] text-white backdrop-blur-sm border-none font-semibold text-xs px-2.5 py-0.5 rounded-full shadow-sm">
                  {vehicle.year}
                </Badge>
              )}
            </div>

            {/* Carousel Navigation Arrows (visible on hover if multiple photos) */}
            {photos.length > 1 && (
              <div className="opacity-0 group-hover/img:opacity-100 transition-opacity duration-200">
                <button
                  onClick={prevPhoto}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/[0.04]/80 hover:bg-white/[0.04] text-neutral-300 shadow-md flex items-center justify-center backdrop-blur-sm transition-all"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextPhoto}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/[0.04]/80 hover:bg-white/[0.04] text-neutral-300 shadow-md flex items-center justify-center backdrop-blur-sm transition-all"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Pagination Dots at Bottom Center */}
            {photos.length > 1 && (
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/30 backdrop-blur-md">
                {photos.slice(0, 5).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActivePhotoIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activePhotoIndex === idx 
                        ? "w-4 bg-white/[0.04]" 
                        : "w-1.5 bg-white/[0.04]/50 hover:bg-white/[0.04]/80"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Title & Trim Info */}
          <div className="mt-4">
            <Link to={detailUrl} className="block group-hover:text-amber-600 transition-colors">
              <h3 className="text-xl font-bold text-white leading-tight">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h3>
            </Link>
            <p className="text-xs text-neutral-500 font-medium mt-0.5 capitalize">
              {trimOrBody}
            </p>
          </div>

          {/* Quick Actions Row: Compare & Wishlist */}
          <div className="flex items-center justify-between mt-3.5 pt-2">
            <button
              onClick={handleCompareClick}
              className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg transition-all ${
                inCompare 
                  ? "bg-blue-50 text-blue-700 border border-blue-200" 
                  : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              {inCompare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-blue-600" />
                  <span>Comparing</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Compare</span>
                </>
              )}
            </button>

            <button
              onClick={handleFavoriteClick}
              className={`p-1.5 rounded-full transition-all ${
                localFavorited 
                  ? "text-rose-500 bg-rose-50 hover:bg-rose-100" 
                  : "text-neutral-500 hover:text-neutral-300 hover:bg-white/[0.06]"
              }`}
              aria-label="Toggle Wishlist"
            >
              <Heart className={`w-4 h-4 ${localFavorited ? "fill-rose-500" : ""}`} />
            </button>
          </div>

          {/* Specs Bar (clean rounded grey container) */}
          <div className="mt-3.5 bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2.5 grid grid-cols-3 gap-2 text-center text-neutral-400">
            <div className="flex flex-col items-center justify-center gap-1">
              <Fuel className="w-3.5 h-3.5 text-neutral-500" />
              <span className="text-[11px] font-medium capitalize truncate w-full">
                {fuelType}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 border-x border-white/10">
              <Settings2 className="w-3.5 h-3.5 text-neutral-500" />
              <span className="text-[11px] font-medium capitalize truncate w-full">
                {transmission}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center gap-1">
              <Users className="w-3.5 h-3.5 text-neutral-500" />
              <span className="text-[11px] font-medium truncate w-full">
                {seats}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Section: Pricing & Seller Footer */}
        <div className="mt-4 pt-3 border-t border-white/10">
          {/* Price & Est. Payment Grid */}
          <div className="grid grid-cols-2 gap-2 mb-3.5">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500 block">
                LIST PRICE
              </span>
              <div className="text-xl font-extrabold text-white">
                ${listPrice.toLocaleString()}
              </div>
              <span className="text-[11px] text-neutral-500 line-through">
                MSRP ${msrpPrice.toLocaleString()}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500 inline-flex items-center gap-1 justify-end">
                EST. PAYMENT
                <Info className="w-2.5 h-2.5 text-neutral-500" />
              </span>
              <div className="text-xl font-extrabold text-white">
                ${monthlyEst.toLocaleString()}
                <span className="text-xs font-normal text-neutral-500">/mo</span>
              </div>
              <span className="text-[11px] text-neutral-500 font-medium">
                {vehicle.type === 'marketplace' ? 'Finance' : 'Swap / Finance'}
              </span>
            </div>
          </div>

          {/* Seller / Dealer Info & Location */}
          <div className="space-y-1 text-xs text-neutral-500">
            <div className="flex items-center gap-1.5 truncate">
              <Building2 className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
              <span className="font-medium text-neutral-300 truncate">{sellerName}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
              <MapPin className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
              <span>{locationCity} ({distanceMiles})</span>
            </div>
          </div>

          {/* View Details / Action Button */}
          <div className="mt-3.5">
            <Link to={detailUrl}>
              <Button className="w-full bg-amber-400 hover:bg-amber-300 text-black rounded-xl text-xs font-semibold py-2.5 flex items-center justify-center gap-2 transition-colors">
                <span>View Listing & Swap Options</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
