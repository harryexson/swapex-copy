import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Gauge, 
  Fuel, 
  Calendar, 
  MapPin, 
  Repeat, 
  DollarSign, 
  Heart, 
  MessageSquare, 
  ArrowRight, 
  ShieldCheck, 
  User, 
  Sparkles,
  GitCompare
} from "lucide-react";
import { motion } from "framer-motion";
import { useCompare } from "../compare/CompareContext";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function VehicleCard({ vehicle, userVehicles = [] }) {
  const { addToCompare, isInCompare } = useCompare();

  const [isSaved, setIsSaved] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("swapex_saved_vehicles") || "[]");
      return saved.includes(vehicle.id);
    } catch {
      return false;
    }
  });

  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [selectedUserCar, setSelectedUserCar] = useState(userVehicles[0]?.id || "my-gtr");
  const [cashOffer, setCashOffer] = useState("0");
  const [swapNotes, setSwapNotes] = useState("");
  const [submittingSwap, setSubmittingSwap] = useState(false);

  const toggleSave = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("swapex_saved_vehicles") || "[]");
      let updated;
      if (saved.includes(vehicle.id)) {
        updated = saved.filter(id => id !== vehicle.id);
        setIsSaved(false);
        toast.success("Removed from saved favorites");
      } else {
        updated = [...saved, vehicle.id];
        setIsSaved(true);
        toast.success("Saved to favorites!");
      }
      localStorage.setItem("swapex_saved_vehicles", JSON.stringify(updated));
    } catch {
      setIsSaved(!isSaved);
    }
  };

  const handleSendSwapProposal = (e) => {
    e.preventDefault();
    setSubmittingSwap(true);
    setTimeout(() => {
      setSubmittingSwap(false);
      setSwapModalOpen(false);
      toast.success(`Swap offer submitted to ${vehicle.created_by || 'owner'} with $${cashOffer} parity cash!`);
    }, 600);
  };

  const primaryPhoto = vehicle.photos?.exterior_front?.[0] || 
    vehicle.photos?.exterior_sides?.[0] || 
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800';

  const inCompare = isInCompare(vehicle.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <Card className="bg-slate-900/90 border-slate-800 hover:border-amber-500/40 text-slate-100 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between h-full group">
        
        {/* Photo Container */}
        <div>
          <div className="relative h-56 overflow-hidden bg-slate-950">
            <img
              src={primaryPhoto}
              alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            {/* Top Bar Badges */}
            <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
              <Badge className="bg-amber-500 text-slate-950 font-bold border-none text-[11px] shadow-md">
                🔄 Swap Offer
              </Badge>
              {vehicle.carfax_verified && (
                <Badge className="bg-emerald-500/90 backdrop-blur-sm text-white font-bold border-none text-[11px]">
                  VinAudit Verified
                </Badge>
              )}
            </div>

            {/* Top Right Action Icons */}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSave}
                className={`p-2 rounded-xl backdrop-blur-md transition-all ${
                  isSaved ? 'bg-red-500 text-white' : 'bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
                title="Save vehicle"
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Bottom Photo Overlay Strip: Swap Status & Distance */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent flex items-center justify-between text-xs">
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {vehicle.swap_status || 'Available for Swap'}
              </span>
              <span className="text-slate-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {vehicle.distance_miles ? `${vehicle.distance_miles} mi away` : 'Detroit, MI'}
              </span>
            </div>
          </div>

          {/* Content Area */}
          <CardContent className="p-5 space-y-4">
            {/* Offered Vehicle Header */}
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Vehicle Offered</span>
              <h3 className="text-xl font-extrabold text-white group-hover:text-amber-400 transition-colors">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h3>
              <p className="text-xs text-slate-400">{vehicle.trim || vehicle.body_type} • {vehicle.horsepower || 500} HP</p>
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-amber-500" />
                <span>{vehicle.mileage ? `${vehicle.mileage.toLocaleString()} mi` : '3,800 mi'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span className="capitalize">{vehicle.transmission || 'Automatic'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Fuel className="w-3.5 h-3.5 text-amber-500" />
                <span className="capitalize">{vehicle.fuel_type || 'Gasoline'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-500" />
                <span className="truncate">{vehicle.created_by ? vehicle.created_by.split('@')[0] : 'Alex S.'}</span>
              </div>
            </div>

            {/* Target Wanted Section */}
            <div className="p-3 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[10px] font-bold uppercase text-amber-400 flex items-center gap-1">
                  <Repeat className="w-3 h-3" /> Wants in Exchange
                </span>
                <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-300 py-0">
                  {vehicle.swap_type || 'Direct Swap'}
                </Badge>
              </div>
              <p className="text-xs font-bold text-white truncate">
                {vehicle.target_make || 'Porsche / Ferrari / Audi'} {vehicle.target_model ? `(${vehicle.target_model})` : ''}
              </p>
            </div>

            {/* Valuation & Cash Difference */}
            <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Swap Value</span>
                <span className="text-lg font-black text-white">
                  ${(vehicle.estimated_value || 195000).toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Cash Difference</span>
                <span className="text-sm font-extrabold text-amber-400 font-mono">
                  {vehicle.cash_difference > 0 ? `±$${vehicle.cash_difference.toLocaleString()}` : '$0 (Even Swap)'}
                </span>
              </div>
            </div>
          </CardContent>
        </div>

        {/* Footer Actions */}
        <div className="p-5 pt-0 grid grid-cols-3 gap-2">
          {/* Compare Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addToCompare(vehicle)}
            className={`border-slate-800 text-xs rounded-xl ${
              inCompare ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Add to Compare Matrix"
          >
            <GitCompare className="w-3.5 h-3.5 mr-1" />
            {inCompare ? 'In Matrix' : 'Compare'}
          </Button>

          {/* Chat with Owner */}
          <Link to={`/Messages?with=${encodeURIComponent(vehicle.created_by || 'alex_swap@swapex.com')}&car=${vehicle.id}`} className="block">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs rounded-xl"
            >
              <MessageSquare className="w-3.5 h-3.5 mr-1" /> Chat
            </Button>
          </Link>

          {/* Request Swap Modal */}
          <Dialog open={swapModalOpen} onOpenChange={setSwapModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/15">
                <Repeat className="w-3.5 h-3.5 mr-1" /> Swap
              </Button>
            </DialogTrigger>

            <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-lg rounded-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                  <Repeat className="w-5 h-5 text-amber-400" />
                  Propose Vehicle Swap
                </DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSendSwapProposal} className="space-y-4 pt-2">
                <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Targeting Vehicle</span>
                  <p className="font-bold text-white text-sm">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                  <p className="text-xs text-amber-400 font-mono mt-0.5">Est. Value: ${(vehicle.estimated_value || 195000).toLocaleString()}</p>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300">Select Vehicle to Offer from Your Garage</Label>
                  <select
                    value={selectedUserCar}
                    onChange={(e) => setSelectedUserCar(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-xs mt-1.5 focus:border-amber-500"
                  >
                    <option value="my-gtr">2024 Nissan GT-R Nismo ($135,000)</option>
                    <option value="my-m4">2024 BMW M4 Competition ($86,000)</option>
                    <option value="my-rs6">2024 Audi RS6 Avant ($139,000)</option>
                    <option value="custom">Offer Other Vehicle...</option>
                  </select>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300">Proposed Cash Difference ($) via Escrow</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 15000"
                    value={cashOffer}
                    onChange={(e) => setCashOffer(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-white mt-1.5"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Funds will be locked into bonded escrow only upon mutual contract signing.</p>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300">Trade Conditions & Notes</Label>
                  <Textarea
                    rows={3}
                    placeholder="Include details about your maintenance records, inspection timeline, or transport preferences..."
                    value={swapNotes}
                    onChange={(e) => setSwapNotes(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-white text-xs mt-1.5"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submittingSwap}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-5 rounded-xl shadow-lg shadow-amber-500/20"
                >
                  {submittingSwap ? "Submitting Proposal..." : "Send Formal Swap Proposal"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

      </Card>
    </motion.div>
  );
}