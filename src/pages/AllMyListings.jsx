import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, AlertCircle, ArrowRight, Car, Star, Edit, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import VehicleCard from "../components/vehicles/VehicleCard";
import MarketplaceVehicleCard from "../components/marketplace/MarketplaceVehicleCard";
import VehicleForm from "../components/vehicles/VehicleForm";
import SaleVehicleForm from "../components/marketplace/SaleVehicleForm";

export default function AllMyListingsPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("exchange");
  const [showExchangeForm, setShowExchangeForm] = useState(false);
  const [showMarketplaceForm, setShowMarketplaceForm] = useState(false);
  const [editingExchangeVehicle, setEditingExchangeVehicle] = useState(null);
  const [editingMarketplaceVehicle, setEditingMarketplaceVehicle] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  // Fetch Exchange Vehicles
  const { data: exchangeVehicles = [], isLoading: loadingExchange } = useQuery({
    queryKey: ['my-exchange-vehicles', user?.email],
    queryFn: () => base44.entities.Vehicle.filter({ created_by: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  // Fetch Marketplace Vehicles
  const { data: marketplaceVehicles = [], isLoading: loadingMarketplace } = useQuery({
    queryKey: ['my-marketplace-vehicles', user?.email],
    queryFn: () => base44.entities.VehicleForSale.filter({ created_by: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  // Check Exchange Access
  const { data: exchangeAccess } = useQuery({
    queryKey: ['subscription-access', user?.email, 'list_exchange_vehicle'],
    queryFn: async () => {
      const response = await base44.functions.invoke('checkSubscriptionAccess', {
        platform: 'exchange',
        action: 'list_exchange_vehicle'
      });
      return response.data;
    },
    enabled: !!user?.email,
  });

  // Check Marketplace Access
  const { data: marketplaceAccess } = useQuery({
    queryKey: ['subscription-access', user?.email, 'list_marketplace_vehicle'],
    queryFn: async () => {
      const response = await base44.functions.invoke('checkSubscriptionAccess', {
        platform: 'marketplace',
        action: 'list_marketplace_vehicle'
      });
      return response.data;
    },
    enabled: !!user?.email,
  });

  // Save Exchange Vehicle
  const saveExchangeVehicleMutation = useMutation({
    mutationFn: async (vehicleData) => {
      if (editingExchangeVehicle) {
        return await base44.entities.Vehicle.update(editingExchangeVehicle.id, vehicleData);
      } else {
        const vehicle = await base44.entities.Vehicle.create(vehicleData);
        if (vehicleData.status === 'active') {
          try {
            await base44.functions.invoke('checkWishlistMatches', { vehicle: { ...vehicleData, id: vehicle.id } });
          } catch (e) {
            console.log('Wishlist check failed:', e);
          }
        }
        return vehicle;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-exchange-vehicles']);
      setShowExchangeForm(false);
      setEditingExchangeVehicle(null);
    },
  });

  // Save Marketplace Vehicle
  const saveMarketplaceVehicleMutation = useMutation({
    mutationFn: async (vehicleData) => {
      if (editingMarketplaceVehicle) {
        return await base44.entities.VehicleForSale.update(editingMarketplaceVehicle.id, vehicleData);
      } else {
        return await base44.entities.VehicleForSale.create(vehicleData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-marketplace-vehicles']);
      setShowMarketplaceForm(false);
      setEditingMarketplaceVehicle(null);
    },
  });

  const handleEditExchange = (vehicle) => {
    setEditingExchangeVehicle(vehicle);
    setShowExchangeForm(true);
  };

  const handleEditMarketplace = (vehicle) => {
    setEditingMarketplaceVehicle(vehicle);
    setShowMarketplaceForm(true);
  };

  const activeExchangeCount = exchangeVehicles.filter(v => v.status === 'active').length;
  const activeMarketplaceCount = marketplaceVehicles.filter(v => v.status === 'active').length;

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">My Listings</h1>
          <p className="text-neutral-400 text-lg">Manage all your vehicle listings in one place</p>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium">Exchange Listings</CardTitle>
              <Car className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{activeExchangeCount}</div>
              <p className="text-sm text-neutral-500">
                {exchangeAccess?.remainingSlots?.exchange ?? 0} slots remaining
              </p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium">Marketplace Listings</CardTitle>
              <Star className="w-5 h-5 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{activeMarketplaceCount}</div>
              <p className="text-sm text-neutral-500">
                {marketplaceAccess?.remainingSlots?.marketplace ?? 0} slots remaining
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="exchange" className="gap-2">
              <Car className="w-4 h-4" />
              Exchange Vehicles ({exchangeVehicles.length})
            </TabsTrigger>
            <TabsTrigger value="marketplace" className="gap-2">
              <Star className="w-4 h-4" />
              Marketplace Vehicles ({marketplaceVehicles.length})
            </TabsTrigger>
          </TabsList>

          {/* Exchange Tab */}
          <TabsContent value="exchange">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Vehicle Exchange</h2>
                <p className="text-neutral-400">List vehicles for swapping</p>
              </div>
              {!showExchangeForm && (
                <Button
                  onClick={() => setShowExchangeForm(true)}
                  disabled={!exchangeAccess?.canPerformAction}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Exchange Vehicle
                </Button>
              )}
            </div>

            {!exchangeAccess?.canPerformAction && !showExchangeForm && (
              <Alert className="mb-6 border-amber-400/20 bg-amber-400/10">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <AlertDescription className="flex items-center justify-between">
                  <span className="text-amber-800">
                    {exchangeAccess?.reason || "You've reached your vehicle limit for Exchange."}
                  </span>
                  <Link to={createPageUrl("Pricing")}>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 ml-4">
                      Upgrade Plan
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </AlertDescription>
              </Alert>
            )}

            <AnimatePresence mode="wait">
              {showExchangeForm && exchangeAccess?.canPerformAction && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mb-8"
                >
                  <VehicleForm
                    vehicle={editingExchangeVehicle}
                    onSave={(data) => saveExchangeVehicleMutation.mutate(data)}
                    onCancel={() => {
                      setShowExchangeForm(false);
                      setEditingExchangeVehicle(null);
                    }}
                    isLoading={saveExchangeVehicleMutation.isPending}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {loadingExchange ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-96 rounded-2xl" />)}
              </div>
            ) : exchangeVehicles.length === 0 && !showExchangeForm ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <Car className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-3">No Exchange Vehicles</h3>
                  <p className="text-neutral-400 mb-6">Start listing vehicles for swap</p>
                  <Button onClick={() => setShowExchangeForm(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-5 h-5 mr-2" />
                    List Your First Vehicle
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {exchangeVehicles.map((vehicle) => (
                  <div key={vehicle.id} className="relative">
                    <VehicleCard vehicle={vehicle} />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditExchange(vehicle)}
                        className="bg-white/[0.04]"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Link to={`${createPageUrl("VehicleDetails")}?id=${vehicle.id}`}>
                        <Button variant="outline" size="sm" className="bg-white/[0.04]">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      </Link>
                    </div>
                    <div className="absolute top-4 right-4">
                      <Badge className={
                        vehicle.status === 'active' ? 'bg-emerald-500' :
                        vehicle.status === 'pending_verification' ? 'bg-amber-500' :
                        vehicle.status === 'swapped' ? 'bg-blue-500' :
                        'bg-slate-500'
                      }>
                        {vehicle.status?.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Marketplace Tab */}
          <TabsContent value="marketplace">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Premium Marketplace</h2>
                <p className="text-neutral-400">List vehicles for sale</p>
              </div>
              {!showMarketplaceForm && (
                <Button
                  onClick={() => setShowMarketplaceForm(true)}
                  disabled={!marketplaceAccess?.canPerformAction}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Marketplace Vehicle
                </Button>
              )}
            </div>

            {!marketplaceAccess?.canPerformAction && !showMarketplaceForm && (
              <Alert className="mb-6 border-amber-400/20 bg-amber-400/10">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <AlertDescription className="flex items-center justify-between">
                  <span className="text-amber-800">
                    {marketplaceAccess?.reason || "You've reached your vehicle limit for Marketplace."}
                  </span>
                  <Link to={createPageUrl("Pricing")}>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 ml-4">
                      Upgrade Plan
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </AlertDescription>
              </Alert>
            )}

            <AnimatePresence mode="wait">
              {showMarketplaceForm && marketplaceAccess?.canPerformAction && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mb-8"
                >
                  <SaleVehicleForm
                    vehicle={editingMarketplaceVehicle}
                    onSave={(data) => saveMarketplaceVehicleMutation.mutate(data)}
                    onCancel={() => {
                      setShowMarketplaceForm(false);
                      setEditingMarketplaceVehicle(null);
                    }}
                    isLoading={saveMarketplaceVehicleMutation.isPending}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {loadingMarketplace ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-96 rounded-2xl" />)}
              </div>
            ) : marketplaceVehicles.length === 0 && !showMarketplaceForm ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <Star className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-3">No Marketplace Vehicles</h3>
                  <p className="text-neutral-400 mb-6">Start listing vehicles for sale</p>
                  <Button onClick={() => setShowMarketplaceForm(true)} className="bg-amber-600 hover:bg-amber-700">
                    <Plus className="w-5 h-5 mr-2" />
                    List Your First Vehicle
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {marketplaceVehicles.map((vehicle) => (
                  <div key={vehicle.id} className="relative">
                    <MarketplaceVehicleCard vehicle={vehicle} />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditMarketplace(vehicle)}
                        className="bg-white/[0.04]"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Link to={`${createPageUrl("MarketplaceVehicleDetails")}?id=${vehicle.id}`}>
                        <Button variant="outline" size="sm" className="bg-white/[0.04]">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      </Link>
                    </div>
                    <div className="absolute top-4 right-4">
                      <Badge className={
                        vehicle.status === 'active' ? 'bg-emerald-500' :
                        vehicle.status === 'pending_verification' ? 'bg-amber-500' :
                        vehicle.status === 'sold' ? 'bg-blue-500' :
                        'bg-slate-500'
                      }>
                        {vehicle.status?.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}