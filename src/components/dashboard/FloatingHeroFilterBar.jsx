import React, { useState } from "react";
import { 
  Car, 
  Target, 
  MapPin, 
  Calendar, 
  ArrowRight,
  ChevronDown,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function FloatingHeroFilterBar({
  onFilterSubmit,
  initialTab = "swap"
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'swap', 'sale', 'escrow'
  const [vehicleType, setVehicleType] = useState("Sedan, SUV, Coupe");
  const [currentLocation, setCurrentLocation] = useState("San Francisco, US");
  const [targetMakeModel, setTargetMakeModel] = useState("Porsche, Audi, BMW");
  const [swapSchedule, setSwapSchedule] = useState("Flexible / Immediate");

  const vehicleTypes = [
    "Sedan, SUV, Coupe",
    "Sports Coupe & Convertibles",
    "Luxury Sedans",
    "Performance SUVs",
    "EV & Hybrid",
    "All Vehicle Types"
  ];

  const locations = [
    "San Francisco, US",
    "Chicago, IL",
    "New York, NY",
    "Los Angeles, CA",
    "Miami, FL",
    "Dallas, TX",
    "London, UK",
    "Lagos, Nigeria"
  ];

  const targetMakes = [
    "Porsche, Audi, BMW",
    "Mercedes-Benz, AMG",
    "Nissan GT-R, Chevrolet",
    "Tesla Model S, Lucid",
    "Mazda, Honda, Hyundai",
    "Any Luxury Make"
  ];

  const schedules = [
    "Flexible / Immediate",
    "Within 7 Days",
    "Within 30 Days",
    "Long-Term Seasonal Swap"
  ];

  const handleContinue = () => {
    if (onFilterSubmit) {
      onFilterSubmit({
        tab: activeTab,
        vehicleType,
        location: currentLocation,
        targetMakeModel,
        schedule: swapSchedule,
      });
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-[28px] p-4 sm:p-5 border border-slate-100 shadow-[0_16px_50px_rgba(0,0,0,0.08)]">
      
      {/* Top Channel Pill Tabs (Attached Image 2) */}
      <div className="flex items-center gap-2 pb-4 border-b border-slate-100/80 mb-4 overflow-x-auto scrollbar-none">
        <button
          onClick={() => {
            setActiveTab("swap");
            if (onFilterSubmit) {
              onFilterSubmit({
                tab: "swap",
                vehicleType,
                location: currentLocation,
                targetMakeModel,
                schedule: swapSchedule,
              });
            }
          }}
          className={`text-xs px-5 py-2.5 rounded-full font-bold transition-all ${
            activeTab === "swap"
              ? "bg-slate-950 text-white shadow-sm"
              : "bg-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          Car Swap
        </button>

        <button
          onClick={() => {
            setActiveTab("sale");
            if (onFilterSubmit) {
              onFilterSubmit({
                tab: "sale",
                vehicleType,
                location: currentLocation,
                targetMakeModel,
                schedule: swapSchedule,
              });
            }
          }}
          className={`text-xs px-5 py-2.5 rounded-full font-bold transition-all ${
            activeTab === "sale"
              ? "bg-slate-950 text-white shadow-sm"
              : "bg-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          Marketplace Sale
        </button>

        <button
          onClick={() => {
            setActiveTab("escrow");
            if (onFilterSubmit) {
              onFilterSubmit({
                tab: "escrow",
                vehicleType,
                location: currentLocation,
                targetMakeModel,
                schedule: swapSchedule,
              });
            }
          }}
          className={`text-xs px-5 py-2.5 rounded-full font-bold transition-all ${
            activeTab === "escrow"
              ? "bg-slate-950 text-white shadow-sm"
              : "bg-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          Delivery / Escrow
        </button>
      </div>

      {/* Multi-segment Inputs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        
        {/* Segment 1: Vehicle Type */}
        <div className="lg:col-span-3">
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full text-left p-2.5 rounded-2xl hover:bg-slate-50 transition-colors flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-600">
                <Car className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Choose Vehicle Type
                </span>
                <div className="text-xs font-black text-slate-900 truncate flex items-center gap-1">
                  <span>{vehicleType}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400 flex-shrink-0" />
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 rounded-2xl p-2 bg-white shadow-xl">
              {vehicleTypes.map((type) => (
                <DropdownMenuItem
                  key={type}
                  onClick={() => setVehicleType(type)}
                  className="text-xs font-semibold py-2 rounded-xl cursor-pointer"
                >
                  {type}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="hidden lg:block w-px h-8 bg-slate-100" />

        {/* Segment 2: Current Location */}
        <div className="lg:col-span-3">
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full text-left p-2.5 rounded-2xl hover:bg-slate-50 transition-colors flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0 text-amber-600">
                <Target className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Current Location
                </span>
                <div className="text-xs font-black text-slate-900 truncate">
                  {currentLocation}
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 rounded-2xl p-2 bg-white shadow-xl">
              {locations.map((loc) => (
                <DropdownMenuItem
                  key={loc}
                  onClick={() => setCurrentLocation(loc)}
                  className="text-xs font-semibold py-2 rounded-xl cursor-pointer"
                >
                  {loc}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="hidden lg:block w-px h-8 bg-slate-100" />

        {/* Segment 3: Target Make / Model */}
        <div className="lg:col-span-3">
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full text-left p-2.5 rounded-2xl hover:bg-slate-50 transition-colors flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-600">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Target Make / Model
                </span>
                <div className="text-xs font-black text-slate-900 truncate">
                  {targetMakeModel}
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 rounded-2xl p-2 bg-white shadow-xl">
              {targetMakes.map((make) => (
                <DropdownMenuItem
                  key={make}
                  onClick={() => setTargetMakeModel(make)}
                  className="text-xs font-semibold py-2 rounded-xl cursor-pointer"
                >
                  {make}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="hidden lg:block w-px h-8 bg-slate-100" />

        {/* Segment 4: Swap Schedule & CTA */}
        <div className="lg:col-span-3 flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full text-left p-2.5 rounded-2xl hover:bg-slate-50 transition-colors flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 text-emerald-600">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Swap Schedule
                </span>
                <div className="text-xs font-black text-slate-900 truncate">
                  {swapSchedule}
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 rounded-2xl p-2 bg-white shadow-xl">
              {schedules.map((sch) => (
                <DropdownMenuItem
                  key={sch}
                  onClick={() => setSwapSchedule(sch)}
                  className="text-xs font-semibold py-2 rounded-xl cursor-pointer"
                >
                  {sch}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            onClick={handleContinue}
            className="bg-[#1D64F2] hover:bg-[#1650C7] text-white rounded-full px-6 py-6 font-extrabold text-xs shadow-lg shadow-blue-500/20 flex items-center gap-2 flex-shrink-0"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

      </div>

    </div>
  );
}
