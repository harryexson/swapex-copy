import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Gauge, Fuel, Calendar, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import CompareButton from "../compare/CompareButton";

export default function VehicleCard({ vehicle }) {
  // Safely get the primary photo
  const getPrimaryPhoto = () => {
    if (vehicle.photos?.exterior_front && vehicle.photos.exterior_front.length > 0) {
      return vehicle.photos.exterior_front[0];
    }
    if (vehicle.photos?.exterior_sides && vehicle.photos.exterior_sides.length > 0) {
      return vehicle.photos.exterior_sides[0];
    }
    if (vehicle.photos?.exterior_rear && vehicle.photos.exterior_rear.length > 0) {
      return vehicle.photos.exterior_rear[0];
    }
    // Default fallback image
    return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800';
  };

  const primaryPhoto = getPrimaryPhoto();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="border-none shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
        <div className="relative h-56 overflow-hidden bg-slate-200">
          <img
            src={primaryPhoto}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800';
            }}
          />
          <div className="absolute top-4 right-4 flex gap-2">
            {vehicle.carfax_verified && (
              <Badge className="bg-emerald-500 text-white border-none">
                Carfax Verified
              </Badge>
            )}
          </div>
          <div className="absolute top-4 left-4">
            <CompareButton vehicle={vehicle} showLabel={false} />
          </div>
        </div>
        
        <CardContent className="p-6">
          <h3 className="text-2xl font-bold text-slate-900 mb-2">
            {vehicle.year} {vehicle.make}
          </h3>
          <p className="text-lg text-slate-600 mb-4">{vehicle.model}</p>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Gauge className="w-4 h-4" />
              <span>{vehicle.mileage?.toLocaleString() || 'N/A'} mi</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Fuel className="w-4 h-4" />
              <span className="capitalize">{vehicle.fuel_type || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="w-4 h-4" />
              <span className="capitalize">{vehicle.transmission || 'N/A'}</span>
            </div>
            {vehicle.location?.city && vehicle.location?.state && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="w-4 h-4" />
                <span>{vehicle.location.city}, {vehicle.location.state}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 mb-4 flex-wrap">
            {vehicle.body_type && (
              <Badge variant="outline" className="capitalize">
                {vehicle.body_type}
              </Badge>
            )}
            {vehicle.condition && (
              <Badge variant="outline" className="capitalize">
                {vehicle.condition}
              </Badge>
            )}
          </div>

          {vehicle.estimated_value && vehicle.estimated_value > 0 && (
            <p className="text-lg font-bold text-amber-600 mb-4">
              Est. Value: ${vehicle.estimated_value.toLocaleString()}
            </p>
          )}

          <Link to={`${createPageUrl("VehicleDetails")}?id=${vehicle.id}`}>
            <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl">
              View Details
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}