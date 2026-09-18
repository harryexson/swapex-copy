import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Heart, 
  Bookmark, 
  Users, 
  Search, 
  Trash2, 
  GitCompare, 
  Car, 
  MapPin, 
  Star, 
  ArrowRight,
  ExternalLink,
  MessageSquare,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { INITIAL_SWAP_VEHICLES, INITIAL_MARKETPLACE_VEHICLES, INITIAL_USERS } from "@/api/mockData";
import { useCompare } from "@/components/compare/CompareContext";

export default function FavoritesPage() {
  const { addToCompare, isInCompare } = useCompare();

  // Load saved vehicles from localStorage with rich initial fallback
  const [savedVehicles, setSavedVehicles] = useState(() => {
    try {
      const stored = localStorage.getItem("swapex_saved_vehicles");
      if (stored) {
        const ids = JSON.parse(stored);
        const all = [...INITIAL_SWAP_VEHICLES, ...INITIAL_MARKETPLACE_VEHICLES];
        return all.filter(v => ids.includes(v.id));
      }
    } catch {
      // ignore
    }
    return [INITIAL_SWAP_VEHICLES[0], INITIAL_MARKETPLACE_VEHICLES[0], INITIAL_SWAP_VEHICLES[1]];
  });

  const [savedSellers, setSavedSellers] = useState(() => [
    INITIAL_USERS[1], // Alex Swapson
    INITIAL_USERS[2], // Sarah Jenkins
  ]);

  const [savedSearches, setSavedSearches] = useState(() => [
    {
      id: "srch-1",
      name: "Porsche 911 Turbo / GT3 Swaps",
      make: "Porsche",
      model: "911",
      min_year: 2023,
      body_type: "coupe",
      alert_active: true,
      results_count: 14
    },
    {
      id: "srch-2",
      name: "Mercedes AMG G63 Marketplace",
      make: "Mercedes-Benz",
      model: "AMG G63",
      max_price: 230000,
      alert_active: true,
      results_count: 8
    }
  ]);

  const handleRemoveVehicle = (id) => {
    const updated = savedVehicles.filter(v => v.id !== id);
    setSavedVehicles(updated);
    try {
      localStorage.setItem("swapex_saved_vehicles", JSON.stringify(updated.map(v => v.id)));
    } catch {
      // ignore
    }
    toast.success("Removed vehicle from favorites");
  };

  const handleRemoveSeller = (email) => {
    setSavedSellers(savedSellers.filter(s => s.email !== email));
    toast.success("Removed seller from saved traders");
  };

  const handleRemoveSearch = (id) => {
    setSavedSearches(savedSearches.filter(s => s.id !== id));
    toast.success("Deleted saved search");
  };

  const toggleSearchAlert = (id) => {
    setSavedSearches(savedSearches.map(s => s.id === id ? { ...s, alert_active: !s.alert_active } : s));
    toast.success("Updated notification alert settings");
  };

  return (
    <div className="min-h-screen bg-[#161616] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-500/10 text-red-400 rounded-xl flex items-center justify-center border border-red-500/20">
                <Heart className="w-5 h-5 fill-current" />
              </div>
              <h1 className="text-3xl font-extrabold text-white">Favorites & Saved Garage</h1>
            </div>
            <p className="text-neutral-400 text-sm mt-1">Manage your shortlisted swap vehicles, trusted sellers, and saved search queries.</p>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/Browse">
              <Button variant="outline" className="border-white/10 text-neutral-400 hover:text-white">
                <Car className="w-4 h-4 mr-2" /> Browse Swaps
              </Button>
            </Link>
            <Link to="/MarketplaceBrowse">
              <Button className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold">
                <Sparkles className="w-4 h-4 mr-2" /> Browse Marketplace
              </Button>
            </Link>
          </div>
        </div>

        {/* Tabs Hub */}
        <Tabs defaultValue="vehicles" className="space-y-6">
          <TabsList className="bg-[#070707] border border-white/10 p-1 rounded-xl">
            <TabsTrigger value="vehicles" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              <Car className="w-4 h-4 mr-2" /> Saved Vehicles ({savedVehicles.length})
            </TabsTrigger>
            <TabsTrigger value="sellers" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              <Users className="w-4 h-4 mr-2" /> Saved Sellers ({savedSellers.length})
            </TabsTrigger>
            <TabsTrigger value="searches" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              <Search className="w-4 h-4 mr-2" /> Saved Searches ({savedSearches.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: SAVED VEHICLES */}
          <TabsContent value="vehicles">
            {savedVehicles.length === 0 ? (
              <Card className="bg-[#070707]/80 border-white/10 text-center py-16">
                <CardContent className="space-y-4">
                  <Heart className="w-12 h-12 text-slate-700 mx-auto" />
                  <h3 className="text-xl font-bold text-white">No Saved Vehicles Yet</h3>
                  <p className="text-sm text-neutral-400 max-w-md mx-auto">Heart any vehicle in the Exchange or Marketplace to bookmark it here for quick access and comparison.</p>
                  <Link to="/Browse">
                    <Button className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold">Browse Vehicles</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedVehicles.map((vehicle) => {
                  const photo = vehicle.photos?.exterior_front?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800';
                  const inCompare = isInCompare(vehicle.id);
                  const isSwap = vehicle.target_make || vehicle.swap_type;

                  return (
                    <Card key={vehicle.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 hover:border-white/10 text-white rounded-2xl overflow-hidden shadow-xl transition-all group">
                      <div className="relative h-48 overflow-hidden">
                        <img src={photo} alt={`${vehicle.year} ${vehicle.make}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3 flex gap-2">
                          <Badge className="bg-[#161616]/80 backdrop-blur-md text-white border-none">
                            {isSwap ? '🔄 Swap' : '💎 Sale'}
                          </Badge>
                          {vehicle.carfax_verified && (
                            <Badge className="bg-emerald-500/90 text-white border-none">
                              VinAudit Verified
                            </Badge>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveVehicle(vehicle.id)}
                          className="absolute top-3 right-3 bg-[#161616]/70 hover:bg-red-600 text-white rounded-full h-8 w-8"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <CardContent className="p-5 space-y-4">
                        <div>
                          <h3 className="font-bold text-lg text-white group-hover:text-[#26C090] transition-colors">
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </h3>
                          <p className="text-xs text-neutral-400 flex items-center gap-1.5 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-[#26C090]" />
                            {vehicle.location ? `${vehicle.location.city}, ${vehicle.location.state}` : 'Location on file'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/10 pt-3">
                          <div>
                            <span className="text-[10px] text-neutral-400 uppercase font-bold block">{isSwap ? 'Est. Swap Value' : 'Asking Price'}</span>
                            <span className="text-lg font-extrabold text-[#26C090]">
                              ${(vehicle.estimated_value || vehicle.asking_price || 0).toLocaleString()}
                            </span>
                          </div>
                          <span className="text-xs text-neutral-400">{vehicle.mileage ? `${vehicle.mileage.toLocaleString()} mi` : 'Low Miles'}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addToCompare(vehicle)}
                            className={`border-white/10 text-xs ${inCompare ? 'bg-[#26C090]/20 text-[#26C090] border-[#26C090]/40' : 'hover:bg-[#242424]'}`}
                          >
                            <GitCompare className="w-3.5 h-3.5 mr-1" />
                            {inCompare ? 'In Compare' : 'Compare'}
                          </Button>

                          <Link to={isSwap ? `/VehicleDetails?id=${vehicle.id}` : `/MarketplaceVehicleDetails?id=${vehicle.id}`}>
                            <Button size="sm" className="w-full bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold text-xs">
                              View Specs <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* TAB 2: SAVED SELLERS */}
          <TabsContent value="sellers">
            <div className="grid md:grid-cols-2 gap-6">
              {savedSellers.map((seller) => (
                <Card key={seller.email} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 p-6 rounded-2xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <img src={seller.avatar_url} alt={seller.full_name} className="w-14 h-14 rounded-2xl object-cover border border-white/10" />
                        <div>
                          <h3 className="font-bold text-white text-base">{seller.full_name}</h3>
                          <p className="text-xs text-neutral-400">@{seller.username || 'trader'}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-3.5 h-3.5 text-[#26C090] fill-[#26C090]" />
                            <span className="text-xs font-bold text-[#26C090]">{seller.rating}</span>
                            <span className="text-[11px] text-neutral-500">({seller.reviews_count} reviews)</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveSeller(seller.email)} className="text-neutral-500 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <p className="text-xs text-neutral-400 leading-relaxed bg-[#161616]/60 p-3 rounded-xl border border-white/10/60 mb-4">
                      {seller.bio || 'Verified collector and active swap community partner.'}
                    </p>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-white/10/60">
                    <Link to="/Messages" className="flex-1">
                      <Button size="sm" className="w-full bg-[#242424] hover:bg-[#2E2E2E] text-white font-semibold text-xs">
                        <MessageSquare className="w-3.5 h-3.5 mr-1" /> Send Message
                      </Button>
                    </Link>
                    <Link to={`/Browse?make=${seller.username || ''}`} className="flex-1">
                      <Button size="sm" className="w-full bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold text-xs">
                        View Inventory
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 3: SAVED SEARCHES */}
          <TabsContent value="searches">
            <div className="space-y-4">
              {savedSearches.map((search) => (
                <Card key={search.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-white text-base">{search.name}</h3>
                      <Badge className="bg-[#26C090]/10 text-[#26C090] border-[#26C090]/20 text-xs">
                        {search.results_count} Matching Vehicles
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-neutral-400">
                      {search.make && <span className="bg-[#161616] px-2.5 py-1 rounded-lg border border-white/10">Make: {search.make}</span>}
                      {search.model && <span className="bg-[#161616] px-2.5 py-1 rounded-lg border border-white/10">Model: {search.model}</span>}
                      {search.min_year && <span className="bg-[#161616] px-2.5 py-1 rounded-lg border border-white/10">Year: {search.min_year}+</span>}
                      {search.max_price && <span className="bg-[#161616] px-2.5 py-1 rounded-lg border border-white/10">Under: ${search.max_price.toLocaleString()}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleSearchAlert(search.id)}
                      className={`text-xs ${search.alert_active ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' : 'border-white/10 text-neutral-400'}`}
                    >
                      {search.alert_active ? '🔔 Alerts ON' : '🔕 Alerts OFF'}
                    </Button>
                    <Link to={`/Browse?make=${search.make}&model=${search.model || ''}`}>
                      <Button size="sm" className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold text-xs">
                        Execute Search <ExternalLink className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveSearch(search.id)} className="text-neutral-500 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
}
