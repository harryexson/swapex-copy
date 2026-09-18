import React, { useState } from "react";
import { useCompare } from "../components/compare/CompareContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  GitCompare, 
  X, 
  Car, 
  Gauge, 
  Calendar, 
  Fuel, 
  Settings, 
  DollarSign,
  Check, 
  Minus, 
  ArrowLeft, 
  Plus, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  Wrench, 
  ShieldAlert,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { INITIAL_SWAP_VEHICLES, INITIAL_MARKETPLACE_VEHICLES } from "@/api/mockData";
import { toast } from "sonner";

export default function CompareVehiclesPage() {
  const { compareList, removeFromCompare, clearCompare, addToCompare } = useCompare();
  const [pickerOpen, setPickerOpen] = useState(false);

  const allAvailableVehicles = [...INITIAL_SWAP_VEHICLES, ...INITIAL_MARKETPLACE_VEHICLES];

  const getPrimaryPhoto = (photos) => {
    if (photos?.exterior_front?.[0]) return photos.exterior_front[0];
    if (photos?.exterior_sides?.[0]) return photos.exterior_sides[0];
    return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800';
  };

  const handleAddVehicleFromPicker = (vehicle) => {
    if (compareList.length >= 4) {
      toast.error("You can compare a maximum of 4 vehicles at a time.");
      return;
    }
    addToCompare(vehicle);
    setPickerOpen(false);
  };

  // Find best values for highlighting
  const getBestValue = (key, type = 'low') => {
    const values = compareList.map(v => v[key]).filter(v => v !== undefined && v !== null && typeof v === 'number');
    if (values.length === 0) return null;
    return type === 'low' ? Math.min(...values) : Math.max(...values);
  };

  const lowestMileage = getBestValue('mileage', 'low');
  const highestHorsepower = getBestValue('horsepower', 'high');
  const lowestMaintenance = getBestValue('annual_maintenance_est', 'low');

  const ComparisonRow = ({ label, icon: Icon, getValue, highlight = null }) => (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] border-b border-white/10 last:border-0">
      <div className="flex items-center gap-2 p-4 bg-[#070707]/85 backdrop-blur-xl font-semibold text-neutral-400 text-xs uppercase tracking-wider">
        {Icon && <Icon className="w-4 h-4 text-[#26C090]" />}
        {label}
      </div>
      <div className="grid divide-x divide-slate-800 bg-[#161616]/40" style={{ gridTemplateColumns: `repeat(${compareList.length}, 1fr)` }}>
        {compareList.map((vehicle) => {
          const value = getValue(vehicle);
          const isHighlighted = highlight && highlight(vehicle);
          return (
            <div 
              key={vehicle.id} 
              className={`p-4 text-center text-sm font-medium ${isHighlighted ? 'bg-[#26C090]/10 text-[#34D6A0] font-bold' : 'text-neutral-200'}`}
            >
              {value}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#161616] text-white p-4 sm:p-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-4">
            <Link to="/Browse">
              <Button variant="ghost" size="icon" className="text-neutral-400 hover:text-white rounded-xl">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-black text-white flex items-center gap-3">
                <GitCompare className="w-8 h-8 text-[#26C090]" />
                Vehicle Comparison Matrix
              </h1>
              <p className="text-neutral-400 text-xs sm:text-sm">
                Comparing {compareList.length} of 4 vehicles side-by-side with complete technical specifications, trade values, and maintenance costs.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {compareList.length < 4 && (
              <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold text-xs">
                    <Plus className="w-4 h-4 mr-1.5" /> Add Vehicle ({compareList.length}/4)
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#070707] border-white/10 text-white max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl p-6">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Select Vehicle to Compare</DialogTitle>
                  </DialogHeader>
                  <div className="grid sm:grid-cols-2 gap-3 pt-3">
                    {allAvailableVehicles
                      .filter(v => !compareList.some(cv => cv.id === v.id))
                      .map((veh) => (
                        <div
                          key={veh.id}
                          onClick={() => handleAddVehicleFromPicker(veh)}
                          className="p-3 bg-[#161616] hover:bg-[#242424] border border-white/10 rounded-2xl cursor-pointer transition-all flex items-center gap-3 group"
                        >
                          <img
                            src={getPrimaryPhoto(veh.photos)}
                            alt={veh.model}
                            className="w-16 h-16 rounded-xl object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-white text-sm truncate group-hover:text-[#26C090]">{veh.year} {veh.make} {veh.model}</p>
                            <p className="text-xs text-[#26C090] font-semibold">${(veh.estimated_value || veh.asking_price).toLocaleString()}</p>
                            <p className="text-[10px] text-neutral-500">{veh.body_type} • {veh.mileage?.toLocaleString()} mi</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {compareList.length > 0 && (
              <Button variant="outline" size="sm" onClick={clearCompare} className="border-white/10 text-neutral-400 hover:text-red-400 rounded-xl text-xs">
                Clear Matrix
              </Button>
            )}
          </div>
        </div>

        {compareList.length === 0 ? (
          <Card className="bg-[#070707]/80 border-white/10 text-center py-20 rounded-3xl">
            <CardContent className="space-y-4">
              <GitCompare className="w-16 h-16 text-slate-700 mx-auto" />
              <h2 className="text-2xl font-bold text-white">No Vehicles Selected for Comparison</h2>
              <p className="text-sm text-neutral-400 max-w-md mx-auto">
                Add up to 4 vehicles from the Exchange or Marketplace to inspect horsepower, trade values, annual maintenance, and insurance side-by-side.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link to="/Browse">
                  <Button className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold">
                    <Car className="w-4 h-4 mr-2" /> Browse Swap Cars
                  </Button>
                </Link>
                <Link to="/MarketplaceBrowse">
                  <Button variant="outline" className="border-white/10 text-white font-semibold">
                    Browse Marketplace
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            
            {/* Vehicle Photo Cards Grid */}
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${compareList.length}, 1fr)` }}>
              {compareList.map((vehicle, idx) => (
                <motion.div
                  key={vehicle.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-[#070707]/85 backdrop-blur-xl border border-white/10 rounded-3xl p-4 relative group overflow-hidden shadow-xl"
                >
                  <button
                    onClick={() => removeFromCompare(vehicle.id)}
                    className="absolute top-6 right-6 p-1.5 bg-[#161616]/80 rounded-full text-neutral-400 hover:text-white hover:bg-red-600 transition-colors z-10"
                    title="Remove from comparison"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <img
                    src={getPrimaryPhoto(vehicle.photos)}
                    alt={`${vehicle.year} ${vehicle.make}`}
                    className="w-full h-44 object-cover rounded-2xl mb-4"
                  />

                  <div className="text-center space-y-1">
                    <h3 className="text-lg font-extrabold text-white">
                      {vehicle.year} {vehicle.make}
                    </h3>
                    <p className="text-xs text-neutral-400">{vehicle.model} ({vehicle.trim || vehicle.body_type})</p>
                    
                    <p className="text-2xl font-black text-[#26C090] pt-2">
                      ${(vehicle.estimated_value || vehicle.asking_price || 0).toLocaleString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Comparison Specifications Matrix */}
            <Card className="bg-[#070707]/85 backdrop-blur-xl border-white/10 rounded-3xl overflow-hidden shadow-2xl">
              
              {/* Section 1: Core Performance & Engine */}
              <div className="bg-[#070707] px-6 py-3 border-b border-white/10 flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#26C090]" />
                <h2 className="text-xs font-bold text-white uppercase tracking-wider">Engine & Performance</h2>
              </div>

              <ComparisonRow
                label="Horsepower"
                icon={Zap}
                getValue={(v) => `${v.horsepower || 500} HP`}
                highlight={(v) => v.horsepower === highestHorsepower}
              />

              <ComparisonRow
                label="Engine Spec"
                icon={Settings}
                getValue={(v) => v.engine || "3.8L Twin-Turbo V6"}
              />

              <ComparisonRow
                label="Transmission"
                icon={Settings}
                getValue={(v) => <span className="capitalize">{v.transmission || "Automatic"}</span>}
              />

              <ComparisonRow
                label="Drivetrain"
                icon={Settings}
                getValue={(v) => v.drivetrain || "AWD"}
              />

              <ComparisonRow
                label="Fuel Type"
                icon={Fuel}
                getValue={(v) => <span className="capitalize">{v.fuel_type || "Gasoline"}</span>}
              />

              {/* Section 2: Financials & Valuations */}
              <div className="bg-[#070707] px-6 py-3 border-y border-white/10 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#26C090]" />
                <h2 className="text-xs font-bold text-white uppercase tracking-wider">Valuation & Financials</h2>
              </div>

              <ComparisonRow
                label="Trade / Market Value"
                icon={DollarSign}
                getValue={(v) => `$${(v.estimated_value || v.asking_price || 0).toLocaleString()}`}
              />

              <ComparisonRow
                label="Trade Equity Value"
                icon={TrendingUp}
                getValue={(v) => `$${(v.trade_value || (v.estimated_value || v.asking_price || 0) * 0.95).toLocaleString()}`}
              />

              <ComparisonRow
                label="Est. Annual Maintenance"
                icon={Wrench}
                getValue={(v) => `$${(v.annual_maintenance_est || 1400).toLocaleString()}/yr`}
                highlight={(v) => v.annual_maintenance_est === lowestMaintenance}
              />

              <ComparisonRow
                label="Est. Insurance Rate"
                icon={ShieldCheck}
                getValue={(v) => `$${(v.annual_insurance_est || 2200).toLocaleString()}/yr (~$${Math.round((v.annual_insurance_est || 2200) / 12)}/mo)`}
              />

              {/* Section 3: Condition, Safety & Mileage */}
              <div className="bg-[#070707] px-6 py-3 border-y border-white/10 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#26C090]" />
                <h2 className="text-xs font-bold text-white uppercase tracking-wider">Condition & Safety Certification</h2>
              </div>

              <ComparisonRow
                label="Mileage"
                icon={Gauge}
                getValue={(v) => `${(v.mileage || 0).toLocaleString()} mi`}
                highlight={(v) => v.mileage === lowestMileage}
              />

              <ComparisonRow
                label="Safety Rating"
                icon={ShieldCheck}
                getValue={(v) => v.safety_rating || "5-Star NHTSA"}
              />

              <ComparisonRow
                label="VinAudit Verified"
                icon={ShieldCheck}
                getValue={(v) => v.carfax_verified || v.vinaudit_verified ? (
                  <span className="text-emerald-400 font-bold flex items-center justify-center gap-1">
                    <Check className="w-4 h-4" /> 100% Verified
                  </span>
                ) : (
                  <span className="text-neutral-500">Pending</span>
                )}
              />

              <ComparisonRow
                label="Key Features"
                icon={Star}
                getValue={(v) => (
                  <div className="text-xs space-y-1 text-neutral-400">
                    {(v.features || ["Sport Exhaust", "Carbon Ceramics", "Adaptive Suspension"]).slice(0, 3).map((f, i) => (
                      <div key={i}>• {f}</div>
                    ))}
                  </div>
                )}
              />

            </Card>

            {/* Bottom Direct Details Actions */}
            <div className="grid gap-4 pt-4" style={{ gridTemplateColumns: `repeat(${compareList.length}, 1fr)` }}>
              {compareList.map((v) => {
                const isSwap = Boolean(v.target_make || v.swap_type);
                return (
                  <Link 
                    key={v.id} 
                    to={isSwap ? `/VehicleDetails?id=${v.id}` : `/MarketplaceVehicleDetails?id=${v.id}`}
                  >
                    <Button className="w-full bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold py-6 rounded-2xl shadow-lg shadow-[#26C090]/20 text-xs">
                      View {v.make} {v.model} Specs <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                );
              })}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}