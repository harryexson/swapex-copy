import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Star, Users, Settings2, Sparkles, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function ElevatedHeroCarCard({
  vehicle,
  onMakeOffer,
  onToggleFavorite,
  isFavorite = false
}) {
  const price = vehicle.asking_price || vehicle.estimated_value || 170000;
  const rating = vehicle.rating || 4.9;
  const trips = vehicle.trips_count || 122;
  const category = vehicle.body_type ? `${vehicle.body_type} Sports` : "Sports Coupe";
  const seats = vehicle.seats || "2 Seats";
  const transmission = vehicle.transmission || "Automatics";
  const image = vehicle.image || vehicle.photos_list?.[0] || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="w-full"
    >
      <div className="bg-white rounded-[32px] p-6 sm:p-7 border border-slate-100/80 shadow-[0_10px_35px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_45px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col justify-between group">
        
        {/* Card Header: Category + Rating & Specs Stack */}
        <div className="flex items-start justify-between gap-3">
          
          {/* Left: Category Badge + Star Rating */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs">🚗</span>
              <span className="text-sm font-extrabold text-slate-900 capitalize">
                {category}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="font-bold text-slate-900">{rating}</span>
              <span className="text-slate-400">({trips} Trips)</span>
            </div>
          </div>

          {/* Right: Specs (Seats & Transmission) */}
          <div className="text-right space-y-1 text-xs text-slate-500 font-medium">
            <div className="flex items-center justify-end gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{seats}</span>
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <Settings2 className="w-3.5 h-3.5 text-slate-400" />
              <span className="capitalize">{transmission}</span>
            </div>
          </div>

        </div>

        {/* Hero 3/4 Car Studio Photo with realistic ground shadow */}
        <div className="my-6 sm:my-8 h-48 sm:h-56 flex items-center justify-center relative">
          {/* Faint ground shadow */}
          <div className="absolute bottom-2 w-3/4 h-5 bg-black/10 blur-md rounded-full pointer-events-none" />
          
          <img
            src={image}
            alt={`${vehicle.year || ''} ${vehicle.make || ''} ${vehicle.model || ''}`}
            className="max-h-full max-w-full object-contain filter drop-shadow-xl transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80";
            }}
          />
        </div>

        {/* Card Footer: Bold Price & Black Pill CTA Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              ${price.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-400 font-medium block">
              {vehicle.type === 'swap' ? 'Swap Parity Value' : 'Outright Purchase'}
            </span>
          </div>

          <Link to={`${createPageUrl(vehicle.type === 'marketplace' ? "MarketplaceVehicleDetails" : "VehicleDetails")}?id=${vehicle.id}`}>
            <Button className="bg-slate-950 hover:bg-slate-800 text-white rounded-full px-6 py-6 font-bold text-xs shadow-md flex items-center gap-2 group-hover:bg-amber-500 transition-colors">
              <span>Make an Offer</span>
              <span>🏎️</span>
            </Button>
          </Link>
        </div>

      </div>
    </motion.div>
  );
}
