import React from "react";
import { Button } from "@/components/ui/button";
import { X, GitCompare, Trash2 } from "lucide-react";
import { useCompare } from "./CompareContext";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function CompareFloatingBar() {
  const { compareList, removeFromCompare, clearCompare, compareCount } = useCompare();

  if (compareCount === 0) return null;

  const getPrimaryPhoto = (photos) => {
    if (photos?.exterior_front?.[0]) return photos.exterior_front[0];
    if (photos?.exterior_sides?.[0]) return photos.exterior_sides[0];
    return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=200';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-2xl z-50 p-4"
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-slate-900">
              Compare ({compareCount}/4)
            </span>
          </div>

          <div className="flex-1 flex items-center gap-3 overflow-x-auto px-4">
            {compareList.map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2 flex-shrink-0"
              >
                <img
                  src={getPrimaryPhoto(vehicle.photos)}
                  alt={`${vehicle.year} ${vehicle.make}`}
                  className="w-10 h-10 rounded object-cover"
                />
                <div className="text-sm">
                  <p className="font-medium text-slate-900 whitespace-nowrap">
                    {vehicle.year} {vehicle.make}
                  </p>
                  <p className="text-slate-500 text-xs">{vehicle.model}</p>
                </div>
                <button
                  onClick={() => removeFromCompare(vehicle.id)}
                  className="ml-1 p-1 hover:bg-slate-200 rounded"
                >
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearCompare}
              className="text-slate-600"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Clear
            </Button>
            <Link to={createPageUrl("CompareVehicles")}>
              <Button 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={compareCount < 2}
              >
                <GitCompare className="w-4 h-4 mr-2" />
                Compare Now
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}