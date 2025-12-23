import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Gauge, Fuel, Calendar, MapPin, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import CompareButton from "../compare/CompareButton";

export default function MarketplaceVehicleCard({ vehicle }) {
  const primaryPhoto = vehicle.photos?.exterior_front?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-2xl hover:shadow-amber-500/20 transition-all duration-300 overflow-hidden">
        <div className="relative h-56 overflow-hidden">
          <img
            src={primaryPhoto}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
          />
          <div className="absolute top-4 right-4">
            {vehicle.ownership_verification?.ownership_confirmed && (
              <Badge className="bg-emerald-500 text-white border-none flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Verified
              </Badge>
            )}
          </div>
          <div className="absolute top-4 left-4">
            <CompareButton vehicle={vehicle} showLabel={false} />
          </div>
        </div>
        
        <CardContent className="p-6">
          <div className="mb-4">
            <h3 className="text-2xl font-bold text-white mb-1">
              {vehicle.year} {vehicle.make}
            </h3>
            <p className="text-lg text-slate-300">{vehicle.model}</p>
          </div>

          <div className="text-3xl font-bold text-amber-500 mb-4">
            ${vehicle.asking_price?.toLocaleString()}
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Gauge className="w-4 h-4" />
              <span>{vehicle.mileage?.toLocaleString()} mi</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Fuel className="w-4 h-4" />
              <span className="capitalize">{vehicle.fuel_type}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Calendar className="w-4 h-4" />
              <span className="capitalize">{vehicle.transmission}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <MapPin className="w-4 h-4" />
              <span>{vehicle.location?.city}, {vehicle.location?.state}</span>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <Badge variant="outline" className="capitalize border-slate-600 text-slate-300">
              {vehicle.body_type}
            </Badge>
            <Badge variant="outline" className="capitalize border-slate-600 text-slate-300">
              {vehicle.condition}
            </Badge>
          </div>

          <Link to={`${createPageUrl("MarketplaceVehicleDetails")}?id=${vehicle.id}`}>
            <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl">
              View Details
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}