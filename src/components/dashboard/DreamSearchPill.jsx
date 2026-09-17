import React, { useState } from "react";
import { Search, MapPin, Calendar, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DreamSearchPill({ 
  onSearch, 
  activeMarketplace = "all", 
  onMarketplaceChange 
}) {
  const [selectedBrand, setSelectedBrand] = useState("All Brands");
  const [selectedModel, setSelectedModel] = useState("Any");
  const [location, setLocation] = useState("Chicago Hub / O'Hare");
  const [timeframe, setTimeframe] = useState("Immediate / Flexible");

  const brands = ["All Brands", "Porsche", "BMW", "Nissan", "Chevrolet", "Hyundai", "Mazda", "Honda", "Tesla", "Cadillac", "Acura"];
  
  const modelsByBrand = {
    "All Brands": ["Any"],
    "Porsche": ["Any", "911 Turbo S", "Taycan 4S", "Panamera E-Hybrid", "718 GTS"],
    "BMW": ["Any", "M4 Competition", "M3", "M8 Gran Coupe", "i4 M50"],
    "Nissan": ["Any", "GT-R Nismo", "Z Performance", "Ariya"],
    "Chevrolet": ["Any", "Corvette C8 Stingray", "Corvette Z06", "Camaro SS"],
    "Hyundai": ["Any", "Venue Limited", "Ioniq 5 N", "Elantra N"],
    "Mazda": ["Any", "CX-5 Turbo", "MX-5 Miata", "CX-90 PHEV"],
    "Honda": ["Any", "CR-V Hybrid", "Civic Type R", "Accord Touring"],
    "Tesla": ["Any", "Model Y Long Range", "Model S Plaid", "Model 3 Performance"],
    "Cadillac": ["Any", "CT5-V Blackwing", "Escalade-V", "Lyriq"],
    "Acura": ["Any", "Integra Type S", "NSX Type S", "MDX Type S"],
  };

  const currentModels = modelsByBrand[selectedBrand] || ["Any"];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({
        brand: selectedBrand === "All Brands" ? null : selectedBrand,
        model: selectedModel === "Any" ? null : selectedModel,
        location,
        timeframe,
        marketplace: activeMarketplace,
      });
    }
  };

  return (
    <div className="w-full bg-white/[0.04] rounded-3xl p-6 sm:p-8 border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.04)] space-y-6">
      
      {/* Tagline & Marketplace Channel Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Drive the Car of your dreams
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 font-medium mt-1">
            Explore verified vehicles available across the Swap Exchange & Direct Marketplaces
          </p>
        </div>

        {/* Channel Selector Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-white/[0.06]/80 rounded-2xl self-start sm:self-auto overflow-x-auto max-w-full">
          {[
            { id: "all", label: "All Channels" },
            { id: "swap", label: "🔄 Swap Exchange" },
            { id: "sale", label: "💎 Direct Sale" },
            { id: "experience", label: "⚡ Experience / Drive" },
          ].map((ch) => (
            <button
              key={ch.id}
              onClick={() => onMarketplaceChange && onMarketplaceChange(ch.id)}
              className={`text-xs font-bold px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                activeMarketplace === ch.id
                  ? "bg-amber-400 text-black shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      {/* Multi-Segment Pill Search Bar (Exact Inspiration layout!) */}
      <form onSubmit={handleSearchSubmit}>
        <div className="bg-white/[0.03] border border-white/10/90 rounded-2xl sm:rounded-full p-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 items-center">
          
          {/* 1. CAR BRAND Segment */}
          <div className="lg:col-span-3 px-4 py-2 hover:bg-white/[0.04] rounded-xl sm:rounded-full transition-all border border-transparent hover:border-white/10">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-neutral-500 block">
              CAR BRAND
            </span>
            <div className="relative flex items-center justify-between">
              <select
                value={selectedBrand}
                onChange={(e) => {
                  setSelectedBrand(e.target.value);
                  setSelectedModel("Any");
                }}
                className="w-full bg-transparent text-sm font-bold text-white outline-none cursor-pointer appearance-none pr-4"
              >
                {brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-500 absolute right-0 pointer-events-none" />
            </div>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-[1px] h-8 bg-white/10" />

          {/* 2. CAR MODEL Segment */}
          <div className="lg:col-span-2 px-4 py-2 hover:bg-white/[0.04] rounded-xl sm:rounded-full transition-all border border-transparent hover:border-white/10">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-neutral-500 block">
              CAR MODEL
            </span>
            <div className="relative flex items-center justify-between">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-white outline-none cursor-pointer appearance-none pr-4"
              >
                {currentModels.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-500 absolute right-0 pointer-events-none" />
            </div>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-[1px] h-8 bg-white/10" />

          {/* 3. LOCATION Segment */}
          <div className="lg:col-span-3 px-4 py-2 hover:bg-white/[0.04] rounded-xl sm:rounded-full transition-all border border-transparent hover:border-white/10">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-neutral-500 block">
              EXCHANGE / PICKUP LOCATION
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or Airport Hub"
                className="w-full bg-transparent text-sm font-bold text-white outline-none"
              />
            </div>
          </div>

          {/* Divider */}
          <div className="hidden lg:block w-[1px] h-8 bg-white/10" />

          {/* 4. TIMEFRAME / DATE Segment */}
          <div className="lg:col-span-2 px-4 py-2 hover:bg-white/[0.04] rounded-xl sm:rounded-full transition-all border border-transparent hover:border-white/10">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-neutral-500 block">
              TIMEFRAME / DATES
            </span>
            <div className="flex items-center justify-between gap-1">
              <input
                type="text"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                placeholder="Immediate / Apr 27"
                className="w-full bg-transparent text-sm font-bold text-white outline-none"
              />
              <Calendar className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
            </div>
          </div>

          {/* 5. SEARCH BUTTON (Vibrant Blue Pill matching Inspiration) */}
          <div className="lg:col-span-2 p-1">
            <Button
              type="submit"
              className="w-full bg-[#3B66FF] hover:bg-[#2B56EF] text-white rounded-full py-6 font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </Button>
          </div>

        </div>
      </form>

    </div>
  );
}
