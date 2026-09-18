import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  History, 
  Eye, 
  GitCompare, 
  MessageSquare, 
  Search, 
  Trash2, 
  Car, 
  ArrowRight, 
  Clock, 
  ExternalLink 
} from "lucide-react";
import { toast } from "sonner";
import { INITIAL_SWAP_VEHICLES, INITIAL_MARKETPLACE_VEHICLES, INITIAL_USERS } from "@/api/mockData";

export default function RecentPage() {
  const [recentlyViewed, setRecentlyViewed] = useState(() => [
    { ...INITIAL_SWAP_VEHICLES[0], viewed_at: "10 minutes ago" },
    { ...INITIAL_MARKETPLACE_VEHICLES[0], viewed_at: "2 hours ago" },
    { ...INITIAL_SWAP_VEHICLES[1], viewed_at: "Yesterday" }
  ]);

  const [recentlyCompared, setRecentlyCompared] = useState(() => [
    {
      id: "cmp-01",
      date: "Today at 2:15 PM",
      vehicles: [INITIAL_SWAP_VEHICLES[0], INITIAL_SWAP_VEHICLES[1]],
      summary: "Porsche 911 Turbo S vs Nissan GT-R Nismo"
    },
    {
      id: "cmp-02",
      date: "Yesterday",
      vehicles: [INITIAL_MARKETPLACE_VEHICLES[0], INITIAL_SWAP_VEHICLES[2]],
      summary: "Mercedes-AMG G63 vs BMW M4 Competition"
    }
  ]);

  const [recentlyContacted, setRecentlyContacted] = useState(() => [
    {
      user: INITIAL_USERS[1],
      last_message: "Would you be open to an enclosed transport inspection this weekend?",
      timestamp: "Today at 10:20 AM"
    },
    {
      user: INITIAL_USERS[2],
      last_message: "We can finalize pre-qualification via Stripe Escrow.",
      timestamp: "Today at 8:30 AM"
    }
  ]);

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const stored = localStorage.getItem("swapex_recent_searches");
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return [
      { query: "Porsche 911 Turbo S", time: "15 mins ago" },
      { query: "AMG G63 Miami", time: "2 hours ago" },
      { query: "Tesla Model S Plaid", time: "Yesterday" },
      { query: "Manual Coupe Detroit", time: "2 days ago" }
    ];
  });

  const clearAllHistory = () => {
    setRecentlyViewed([]);
    setRecentlyCompared([]);
    setRecentlyContacted([]);
    setRecentSearches([]);
    localStorage.removeItem("swapex_recent_searches");
    toast.success("Activity history cleared");
  };

  return (
    <div className="min-h-screen bg-[#161616] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#26C090]/10 text-[#26C090] rounded-xl flex items-center justify-center border border-[#26C090]/20">
                <History className="w-5 h-5" />
              </div>
              <h1 className="text-3xl font-extrabold text-white">Recent Activity & Audit</h1>
            </div>
            <p className="text-neutral-400 text-sm mt-1">Review your browsing journey, comparison histories, contacted traders, and search queries.</p>
          </div>

          <Button variant="outline" onClick={clearAllHistory} className="border-white/10 text-neutral-400 hover:text-red-400 hover:bg-[#070707]">
            <Trash2 className="w-4 h-4 mr-2" /> Clear All History
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="viewed" className="space-y-6">
          <TabsList className="bg-[#070707] border border-white/10 p-1 rounded-xl">
            <TabsTrigger value="viewed" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              <Eye className="w-4 h-4 mr-2" /> Recently Viewed ({recentlyViewed.length})
            </TabsTrigger>
            <TabsTrigger value="compared" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              <GitCompare className="w-4 h-4 mr-2" /> Recently Compared ({recentlyCompared.length})
            </TabsTrigger>
            <TabsTrigger value="contacted" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              <MessageSquare className="w-4 h-4 mr-2" /> Recently Contacted ({recentlyContacted.length})
            </TabsTrigger>
            <TabsTrigger value="searches" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              <Search className="w-4 h-4 mr-2" /> Recent Searches ({recentSearches.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: RECENTLY VIEWED */}
          <TabsContent value="viewed">
            <div className="grid md:grid-cols-3 gap-6">
              {recentlyViewed.map((vehicle) => {
                const photo = vehicle.photos?.exterior_front?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800';
                const isSwap = Boolean(vehicle.target_make || vehicle.swap_type);
                return (
                  <Card key={vehicle.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 hover:border-white/10 text-white rounded-2xl overflow-hidden shadow-xl">
                    <div className="relative h-44">
                      <img src={photo} alt={vehicle.model} className="w-full h-full object-cover" />
                      <Badge className="absolute top-3 left-3 bg-[#161616]/80 text-white text-[10px] border-none">
                        Viewed {vehicle.viewed_at}
                      </Badge>
                    </div>
                    <CardContent className="p-5 space-y-3">
                      <div>
                        <h3 className="font-bold text-white text-base">{vehicle.year} {vehicle.make} {vehicle.model}</h3>
                        <p className="text-xs text-neutral-400">{vehicle.trim || vehicle.body_type}</p>
                      </div>
                      <div className="flex justify-between items-center border-t border-white/10 pt-3">
                        <span className="text-base font-extrabold text-[#26C090]">
                          ${(vehicle.estimated_value || vehicle.asking_price || 0).toLocaleString()}
                        </span>
                        <Link to={isSwap ? `/VehicleDetails?id=${vehicle.id}` : `/MarketplaceVehicleDetails?id=${vehicle.id}`}>
                          <Button size="sm" className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold text-xs">
                            View Details <ArrowRight className="w-3 h-3 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* TAB 2: RECENTLY COMPARED */}
          <TabsContent value="compared">
            <div className="space-y-4">
              {recentlyCompared.map((cmp) => (
                <Card key={cmp.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <GitCompare className="w-4 h-4 text-blue-400" />
                      <h3 className="font-bold text-white text-base">{cmp.summary}</h3>
                    </div>
                    <p className="text-xs text-neutral-400">Comparison generated {cmp.date}</p>
                    <div className="flex gap-2 mt-3">
                      {cmp.vehicles.map((v) => (
                        <Badge key={v.id} className="bg-[#161616] border-white/10 text-neutral-400 text-xs">
                          {v.year} {v.make} {v.model} (${(v.estimated_value || v.asking_price).toLocaleString()})
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Link to="/CompareVehicles">
                    <Button size="sm" className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold text-xs">
                      Re-open Comparison Matrix <ExternalLink className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 3: RECENTLY CONTACTED */}
          <TabsContent value="contacted">
            <div className="space-y-4">
              {recentlyContacted.map((item, idx) => (
                <Card key={idx} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={item.user.avatar_url} alt={item.user.full_name} className="w-12 h-12 rounded-2xl object-cover border border-white/10" />
                    <div>
                      <h3 className="font-bold text-white text-sm">{item.user.full_name}</h3>
                      <p className="text-xs text-neutral-400 line-clamp-1 italic mt-0.5">"{item.last_message}"</p>
                      <p className="text-[10px] text-neutral-500 mt-1">{item.timestamp}</p>
                    </div>
                  </div>

                  <Link to="/Messages">
                    <Button size="sm" className="bg-[#242424] hover:bg-[#2E2E2E] text-white font-semibold text-xs">
                      <MessageSquare className="w-3.5 h-3.5 mr-1" /> Open Chat
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 4: RECENT SEARCHES */}
          <TabsContent value="searches">
            <Card className="bg-[#070707]/85 backdrop-blur-xl border-white/10 p-6 rounded-2xl">
              <div className="space-y-3">
                {recentSearches.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-[#161616] rounded-xl border border-white/10">
                    <div className="flex items-center gap-3">
                      <Search className="w-4 h-4 text-[#26C090]" />
                      <span className="text-sm font-semibold text-white">{item.query}</span>
                      <span className="text-[10px] text-neutral-500">Searched {item.time}</span>
                    </div>
                    <Link to={`/Browse?q=${encodeURIComponent(item.query)}`}>
                      <Button size="sm" variant="ghost" className="text-[#26C090] hover:text-[#34D6A0] text-xs">
                        Search Again →
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
}
