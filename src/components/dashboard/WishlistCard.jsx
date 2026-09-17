import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Star, MapPin, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export default function WishlistCard({
  vehicle,
  isFavorite = true,
  onToggleFavorite
}) {
  const price = vehicle.asking_price || vehicle.estimated_value || 150000;
  const isNew = vehicle.is_new || vehicle.year >= 2025;
  const rating = vehicle.rating || 4.9;
  const trips = vehicle.trips_count || 0;
  const location = vehicle.location?.city 
    ? `${vehicle.location.city}, ${vehicle.location.state || 'IL'}` 
    : "Chicago Hub, IL 60601";
  const image = vehicle.image || vehicle.photos_list?.[0] || "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="w-full"
    >
      <div className="bg-white/[0.04] rounded-[28px] p-5 sm:p-6 border border-white/10/80 shadow-[0_6px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] transition-all duration-300 flex flex-col justify-between group">
        
        {/* Top Header: Badge & Favorite Heart */}
        <div className="flex items-center justify-between">
          <Badge className="bg-amber-400 text-black font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
            {isNew ? "NEW" : "USED"}
          </Badge>

          <button
            onClick={(e) => {
              e.preventDefault();
              if (onToggleFavorite) onToggleFavorite(vehicle, !isFavorite);
            }}
            className="w-8 h-8 rounded-full bg-white/[0.03] hover:bg-rose-50 flex items-center justify-center text-rose-500 transition-colors"
          >
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
          </button>
        </div>

        {/* Studio Car Photo */}
        <div className="my-4 h-32 sm:h-36 flex items-center justify-center overflow-hidden">
          <img
            src={image}
            alt={`${vehicle.make} ${vehicle.model}`}
            className="max-h-full max-w-full object-contain filter drop-shadow-md transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&auto=format&fit=crop&q=80";
            }}
          />
        </div>

        {/* Title, Rating & Price */}
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link to={`${createPageUrl(vehicle.type === 'marketplace' ? "MarketplaceVehicleDetails" : "VehicleDetails")}?id=${vehicle.id}`}>
                <h4 className="text-base font-extrabold text-white group-hover:text-amber-600 transition-colors leading-tight">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h4>
              </Link>
              <div className="flex items-center gap-1 text-xs text-neutral-500 font-medium mt-0.5">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span className="font-bold text-white">{rating}</span>
                <span>Reviews ({trips} Trips)</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-lg sm:text-xl font-black text-white">
                ${price.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-neutral-500 pt-1">
            <MapPin className="w-3 h-3 text-neutral-500 flex-shrink-0" />
            <span className="truncate">{location}</span>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
