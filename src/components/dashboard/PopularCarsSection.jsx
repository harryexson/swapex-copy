import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export const POPULAR_SHOWCASE_CARS = [
  {
    id: "popular-porsche-911",
    brandLogo: "https://www.car-logos.org/wp-content/uploads/2011/09/porsche.png",
    brandWatermark: "PORSCHE",
    make: "Porsche",
    model: "911",
    trim: "Turbo S - 2021",
    availability: "2 Unit available",
    availabilityType: "available", // available, arriving, reserved
    channel: "swap", // 'swap', 'sale', 'experience'
    bgColor: "from-[#EEF5FF] via-[#E6F0FF] to-[#F2F7FF]",
    borderColor: "border-[#D6E6FF]",
    watermarkColor: "text-[#DCE8FC]/60",
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80",
    seller: {
      name: "Leslie Alexander",
      badge: "Verified Member",
      isVerified: true,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
    rate: "$950",
    rateUnit: "/day",
    swapValue: "$185,000",
    outrightPrice: "$192,000",
  },
  {
    id: "popular-nissan-gtr",
    brandLogo: "https://www.car-logos.org/wp-content/uploads/2011/09/nissan.png",
    brandWatermark: "NISSAN",
    make: "Nissan",
    model: "GT-R 2023",
    trim: "Nismo 3.8 V6 Twin-Turbo",
    availability: "Arriving Soon",
    availabilityType: "arriving",
    channel: "sale",
    bgColor: "from-[#F1F5F9] via-[#EAEFF5] to-[#F4F7FA]",
    borderColor: "border-[#DFE5EE]",
    watermarkColor: "text-[#D8E0EB]/60",
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&auto=format&fit=crop&q=80",
    seller: {
      name: "Rebel Automotive",
      badge: "Authorised Dealer",
      isVerified: true,
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
    },
    rate: "$1,260",
    rateUnit: "/day",
    swapValue: "$135,000",
    outrightPrice: "$139,500",
  },
  {
    id: "popular-corvette-c8",
    brandLogo: "https://www.car-logos.org/wp-content/uploads/2011/09/chevrolet.png",
    brandWatermark: "CHEVROLET",
    make: "Chevrolet",
    model: "C8 2024",
    trim: "Corvette Stingray 3LT",
    availability: "Swap Ready",
    availabilityType: "available",
    channel: "swap",
    bgColor: "from-[#FFF1F2] via-[#FFE6E8] to-[#FFF5F6]",
    borderColor: "border-[#FFD6DB]",
    watermarkColor: "text-[#FCD6DC]/60",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&auto=format&fit=crop&q=80",
    seller: {
      name: "Apex RentCar & Swap",
      badge: "Authorised Dealer",
      isVerified: true,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    },
    rate: "$800",
    rateUnit: "/day",
    swapValue: "$88,000",
    outrightPrice: "$89,900",
  }
];

export default function PopularCarsSection({ onSelectCar }) {
  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔥</span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Popular Cars
          </h3>
        </div>
        <Link 
          to={createPageUrl("Browse")}
          className="text-xs sm:text-sm font-bold text-[#3B66FF] hover:text-[#2B56EF] flex items-center gap-1 transition-colors"
        >
          <span>See All Collection</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Grid of 3 High-Impact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {POPULAR_SHOWCASE_CARS.map((car, index) => {
          return (
            <motion.div
              key={car.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              whileHover={{ y: -4 }}
              className="h-full"
            >
              <div 
                className={`relative bg-gradient-to-br ${car.bgColor} border ${car.borderColor} rounded-3xl p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col justify-between overflow-hidden h-full group`}
              >
                {/* Large Background Watermark Text */}
                <div 
                  className={`absolute inset-0 flex items-center justify-center font-black text-5xl sm:text-6xl tracking-widest select-none pointer-events-none ${car.watermarkColor} transition-transform duration-500 group-hover:scale-105`}
                >
                  {car.brandWatermark}
                </div>

                {/* Top Row: Brand Crest + Name + Availability Pill */}
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-white/[0.04]/90 backdrop-blur-sm p-1.5 shadow-sm flex items-center justify-center flex-shrink-0">
                      <img 
                        src={car.brandLogo} 
                        alt={car.make} 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                    <div>
                      <h4 className="text-base sm:text-lg font-extrabold text-white leading-tight">
                        {car.make} {car.model}
                      </h4>
                      <p className="text-xs text-neutral-500 font-medium">
                        {car.trim}
                      </p>
                    </div>
                  </div>

                  <Badge 
                    variant="outline" 
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border-none shadow-sm ${
                      car.availabilityType === 'available'
                        ? 'bg-white/[0.04]/90 text-white'
                        : car.availabilityType === 'arriving'
                        ? 'bg-white/[0.04]/90 text-amber-800'
                        : 'bg-white/[0.04]/90 text-rose-700'
                    }`}
                  >
                    {car.availability}
                  </Badge>
                </div>

                {/* Center: Car Hero Image */}
                <div className="relative z-10 my-4 sm:my-6 h-36 sm:h-40 flex items-center justify-center">
                  <img
                    src={car.image}
                    alt={`${car.make} ${car.model}`}
                    className="max-h-full max-w-full object-contain filter drop-shadow-xl transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Bottom Row: Seller Info + Pricing */}
                <div className="relative z-10 pt-3 border-t border-black/5 flex items-center justify-between gap-2">
                  {/* Seller Avatar & Badge */}
                  <div className="flex items-center gap-2">
                    <img 
                      src={car.seller.avatar} 
                      alt={car.seller.name}
                      className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
                    />
                    <div>
                      <p className="text-xs font-bold text-white leading-none">
                        {car.seller.name}
                      </p>
                      <span className="text-[10px] text-neutral-500 font-medium flex items-center gap-0.5 mt-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5 text-[#3B66FF]" />
                        {car.seller.badge}
                      </span>
                    </div>
                  </div>

                  {/* Price Tag */}
                  <div className="text-right">
                    <div className="text-lg font-black text-white">
                      {car.rate}
                      <span className="text-xs font-normal text-neutral-500">{car.rateUnit}</span>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-semibold block">
                      Swap: {car.swapValue}
                    </span>
                  </div>
                </div>

              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
