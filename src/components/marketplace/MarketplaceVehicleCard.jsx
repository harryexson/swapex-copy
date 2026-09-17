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
  ShieldCheck, 
  Heart, 
  Share2, 
  GitCompare, 
  DollarSign, 
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Building2,
  Check
} from "lucide-react";
import { motion } from "framer-motion";
import { useCompare } from "../compare/CompareContext";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function MarketplaceVehicleCard({ vehicle }) {
  const { addToCompare, isInCompare } = useCompare();

  const [isSaved, setIsSaved] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("swapex_saved_vehicles") || "[]");
      return saved.includes(vehicle.id);
    } catch {
      return false;
    }
  });

  const [buyModalOpen, setBuyModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [buyerName, setBuyerName] = useState("Donna Freeman");
  const [buyerPhone, setBuyerPhone] = useState("+1 (312) 555-0199");
  const [submittingInterest, setSubmittingInterest] = useState(false);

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

  const handleShare = () => {
    const url = `${window.location.origin}/MarketplaceVehicleDetails?id=${vehicle.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Vehicle link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExpressInterest = (e) => {
    e.preventDefault();
    setSubmittingInterest(true);
    setTimeout(() => {
      setSubmittingInterest(false);
      setBuyModalOpen(false);
      toast.success(`Purchase inquiry sent to ${vehicle.dealer_name || vehicle.created_by || 'seller'}! Escrow agent will follow up.`);
    }, 600);
  };

  const primaryPhoto = vehicle.photos?.exterior_front?.[0] || 
    vehicle.photos?.exterior_sides?.[0] || 
    'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800';

  const inCompare = isInCompare(vehicle.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <Card className="bg-white/[0.03] backdrop-blur-xl border-white/10 hover:border-amber-400/50 text-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between h-full group">
        
        {/* Photo Container */}
        <div>
          <div className="relative h-56 overflow-hidden bg-white/[0.04]">
            <img
              src={primaryPhoto}
              alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            {/* Top Bar Badges */}
            <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
              <Badge className="bg-amber-400 text-gray-900 font-bold border-none text-[11px] shadow-md">
                💎 Direct Sale
              </Badge>
              {vehicle.is_dealer && (
                <Badge className="bg-blue-600 text-white font-bold border-none text-[11px]">
                  Verified Dealer
                </Badge>
              )}
              {vehicle.carfax_verified && (
                <Badge className="bg-emerald-500/90 backdrop-blur-sm text-white font-bold border-none text-[11px]">
                  VinAudit Verified
                </Badge>
              )}
            </div>

            {/* Top Right Actions */}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleShare}
                className="p-2 rounded-xl bg-black/60 backdrop-blur-md text-neutral-300 hover:text-white hover:bg-black/80 transition-all"
                title="Share vehicle"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={toggleSave}
                className={`p-2 rounded-xl backdrop-blur-md transition-all ${
                  isSaved ? 'bg-red-500 text-white' : 'bg-black/60 text-neutral-300 hover:text-white hover:bg-black/80'
                }`}
                title="Save vehicle"
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Bottom Photo Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-center justify-between text-xs">
              <span className="text-amber-400 font-semibold flex items-center gap-1">
                {vehicle.dealer_name ? `🏢 ${vehicle.dealer_name}` : '👤 Private Seller'}
              </span>
              <span className="text-white/90 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {vehicle.location ? `${vehicle.location.city}, ${vehicle.location.state}` : 'Miami, FL'}
              </span>
            </div>
          </div>

          {/* Content Area */}
          <CardContent className="p-5 space-y-4">
            <div>
              <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider block">Marketplace Listing</span>
              <h3 className="text-xl font-extrabold text-white group-hover:text-amber-400 transition-colors">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h3>
              <p className="text-xs text-neutral-500">{vehicle.trim || vehicle.body_type} • {vehicle.horsepower || 570} HP</p>
            </div>

            {/* Price & Finance Estimate */}
            <div className="p-3.5 bg-white/[0.04] border border-white/10 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-500 font-bold uppercase block">Asking Price</span>
                <span className="text-2xl font-black text-amber-400">
                  ${(vehicle.asking_price || 215000).toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-neutral-500 font-bold uppercase block">Est. Financing</span>
                <span className="text-xs font-bold text-white">
                  ~${Math.round((vehicle.asking_price || 215000) * 0.016)}/mo
                </span>
              </div>
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs text-neutral-400 bg-white/[0.04] p-3 rounded-2xl border border-white/10">
              <div className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-amber-500" />
                <span>{vehicle.mileage ? `${vehicle.mileage.toLocaleString()} mi` : '1,800 mi'}</span>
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
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Clean Title</span>
              </div>
            </div>
          </CardContent>
        </div>

        {/* Footer Actions */}
        <div className="p-5 pt-0 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {/* Compare Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addToCompare(vehicle)}
              className={`border-white/15 text-xs rounded-xl ${
                inCompare ? 'bg-amber-400/20 text-amber-400 border-amber-400/40' : 'text-neutral-400 hover:bg-white/10'
              }`}
              title="Add to Compare Matrix"
            >
              <GitCompare className="w-3.5 h-3.5 mr-1" />
              {inCompare ? 'In Matrix' : 'Compare'}
            </Button>

            {/* Buy / Express Interest Dialog */}
            <Dialog open={buyModalOpen} onOpenChange={setBuyModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold text-xs rounded-xl shadow-md shadow-amber-500/15">
                  <ShoppingBag className="w-3.5 h-3.5 mr-1" /> Buy / Inquire
                </Button>
              </DialogTrigger>

              <DialogContent className="bg-[#0d0e12] border-white/10 text-white max-w-lg rounded-3xl p-6">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-amber-400" />
                    Express Purchase Interest
                  </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleExpressInterest} className="space-y-4 pt-2">
                  <div className="p-4 bg-white/[0.04] rounded-2xl border border-white/10 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white text-base">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                      <p className="text-xs text-neutral-500">{vehicle.trim || vehicle.body_type}</p>
                    </div>
                    <span className="text-xl font-black text-amber-400">
                      ${(vehicle.asking_price || 215000).toLocaleString()}
                    </span>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-neutral-300">Your Full Name</Label>
                    <Input
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="bg-white/[0.04] border-white/10 text-white mt-1.5"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-neutral-300">Phone Number for Verification</Label>
                    <Input
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="bg-white/[0.04] border-white/10 text-white mt-1.5"
                    />
                  </div>

                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-neutral-400">$
                    🛡️ SwapeX Escrow will hold funds until nationwide inspection and title transfer are completed.
                  </div>

                  <Button
                    type="submit"
                    disabled={submittingInterest}
                    className="w-full bg-amber-400 hover:bg-amber-300 text-black font-bold py-5 rounded-xl shadow-lg shadow-amber-500/20"
                  >
                    {submittingInterest ? "Submitting Inquiry..." : "Submit Purchase Inquiry"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Link to={`/MarketplaceVehicleDetails?id=${vehicle.id}`} className="block">
            <Button variant="ghost" size="sm" className="w-full text-neutral-500 hover:text-amber-400 hover:bg-white/10 text-xs rounded-xl">
              View Full Vehicle Specs <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>

      </Card>
    </motion.div>
  );
}