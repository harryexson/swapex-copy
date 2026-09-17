import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowRight, Users, Gauge, Zap, Settings, RefreshCw, Star } from "lucide-react";
import { motion } from "framer-motion";

export const COLLECTION_ITEMS = [
  {
    id: "col-911-gts",
    name: "911 Carrera GTS",
    generation: "Type 992",
    channel: "swap",
    channelLabel: "Swap Exchange",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=700&auto=format&fit=crop&q=80",
    seats: 2,
    gearbox: "M", // M or A
    mileageAllowance: "200m/d",
    rate: "$150",
    rateUnit: "/hour",
    swapValue: "$145,000",
  },
  {
    id: "col-taycan",
    name: "Porsche Taycan",
    generation: "2/4, 4s",
    channel: "sale",
    channelLabel: "Direct Sale",
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=700&auto=format&fit=crop&q=80",
    seats: 2,
    gearbox: "A",
    mileageAllowance: "200m/d",
    rate: "$950",
    rateUnit: "/day",
    swapValue: "$89,500",
  },
  {
    id: "col-panamera",
    name: "Panamera 4.4s",
    generation: "E-Hybrid",
    channel: "swap",
    channelLabel: "Swap Exchange",
    image: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=700&auto=format&fit=crop&q=80",
    seats: 4,
    gearbox: "M",
    mileageAllowance: "200m/d",
    rate: "$135",
    rateUnit: "/hour",
    swapValue: "$110,000",
  },
  {
    id: "col-718-gts",
    name: "Porsche 718",
    generation: "GTS 4.0",
    channel: "experience",
    channelLabel: "Experience Drive",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=700&auto=format&fit=crop&q=80",
    seats: 2,
    gearbox: "A",
    mileageAllowance: "200m/d",
    rate: "$950",
    rateUnit: "/day",
    swapValue: "$92,000",
  }
];

export default function OurCollectionSection({ selectedMarketplace = "all" }) {
  const [filterType, setFilterType] = useState(selectedMarketplace);

  const filteredCollection = COLLECTION_ITEMS.filter(item => {
    if (filterType === "all") return true;
    return item.channel === filterType;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Our Collection
          </h3>
          <p className="text-xs text-neutral-500 font-medium mt-0.5">
            Curated vehicle silhouettes ready for instant swap verification & direct inquiries
          </p>
        </div>
        <Link 
          to={createPageUrl("Browse")}
          className="text-xs sm:text-sm font-bold text-[#3B66FF] hover:text-[#2B56EF] flex items-center gap-1 transition-colors"
        >
          <span>See All Collection</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 4-Column Minimalist Studio Profile Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredCollection.map((car, index) => (
          <motion.div
            key={car.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.25 }}
            whileHover={{ y: -3 }}
            className="h-full"
          >
            <div className="bg-white/[0.04] rounded-3xl p-5 border border-white/10 shadow-[0_4px_25px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] transition-all duration-300 flex flex-col justify-between h-full group">
              
              {/* Top: Name & Generation */}
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-extrabold text-white group-hover:text-[#3B66FF] transition-colors leading-tight">
                      {car.name}
                    </h4>
                    <p className="text-xs text-neutral-500 font-medium mt-0.5">
                      {car.generation}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/[0.06] text-neutral-400">
                    {car.channel === 'swap' ? 'Swap' : car.channel === 'sale' ? 'Sale' : 'Drive'}
                  </span>
                </div>

                {/* Car Side Silhouette Photo */}
                <div className="my-5 h-28 flex items-center justify-center overflow-hidden">
                  <img
                    src={car.image}
                    alt={car.name}
                    className="max-h-full max-w-full object-contain filter drop-shadow-md transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </div>

              {/* Bottom: Micro Specs & Rates */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-neutral-500">
                {/* Spec Icons */}
                <div className="flex items-center gap-2 text-[11px] font-medium text-neutral-400">
                  <span className="flex items-center gap-0.5">
                    <Users className="w-3 h-3 text-neutral-500" />
                    {car.seats}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Settings className="w-3 h-3 text-neutral-500" />
                    {car.gearbox}.
                  </span>
                  <span className="flex items-center gap-0.5 text-neutral-500">
                    <Gauge className="w-3 h-3" />
                    {car.mileageAllowance}
                  </span>
                </div>

                {/* Rate */}
                <div className="text-right">
                  <span className="text-sm font-black text-white">
                    {car.rate}
                  </span>
                  <span className="text-[10px] text-neutral-500 font-medium">
                    {car.rateUnit}
                  </span>
                </div>
              </div>

            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
