import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, AlertCircle, ArrowRight } from "lucide-react";
import MarketplaceVehicleCard from "../components/marketplace/MarketplaceVehicleCard";
import SaleVehicleForm from "../components/marketplace/SaleVehicleForm";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function MyListingsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ['my-marketplace-vehicles', user?.email],
    queryFn: () => base44.entities.VehicleForSale.filter({ created_by: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  // Check subscription access for listing marketplace vehicles
  const { data: accessInfo, isLoading: accessLoading } = useQuery({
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

  const canListMore = accessInfo?.canPerformAction ?? false;
  const remainingSlots = accessInfo?.remainingSlots?.marketplace ?? 0;
  const vehicleLimit = accessInfo?.limits?.marketplace ?? 0;

  const saveVehicleMutation = useMutation({
    mutationFn: async (vehicleData) => {
      if (editingVehicle) {
        await base44.entities.VehicleForSale.update(editingVehicle.id, vehicleData);
      } else {
        await base44.entities.VehicleForSale.create(vehicleData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-marketplace-vehicles']);
      setShowForm(false);
      setEditingVehicle(null);
    },
  });

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingVehicle(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">My Premium Listings</h1>
            <p className="text-slate-300 text-lg">Manage your marketplace vehicles</p>
          </div>
          {!showForm && (
            <div className="flex items-center gap-4">
              {accessInfo && !accessLoading && (
                <Badge variant="outline" className="text-slate-300 border-slate-600">
                  {vehicles.filter(v => v.status !== 'inactive' && v.status !== 'sold').length} / {vehicleLimit} vehicles
                </Badge>
              )}
              <Button
                onClick={() => setShowForm(true)}
                disabled={!canListMore}
                className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-6 py-6 disabled:opacity-50"
              >
                <Plus className="w-5 h-5 mr-2" />
                List New Vehicle
              </Button>
            </div>
          )}
        </div>

        {/* Subscription limit warning */}
        {!canListMore && accessInfo && !showForm && (
          <Alert className="mb-6 border-amber-500/50 bg-amber-500/10">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-amber-200">
                {accessInfo.reason || `You've reached your vehicle limit. Upgrade to list more vehicles.`}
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
          {showForm && canListMore && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8"
            >
              <SaleVehicleForm
                vehicle={editingVehicle}
                onSave={(data) => saveVehicleMutation.mutate(data)}
                onCancel={handleCancel}
                isLoading={saveVehicleMutation.isPending}
                isEdit={!!editingVehicle}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-96 rounded-2xl bg-slate-800" />
            ))}
          </div>
        ) : vehicles.length === 0 && !showForm ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
            <CardContent className="p-16 text-center">
              <h3 className="text-2xl font-bold text-white mb-3">No Vehicles Listed</h3>
              <p className="text-slate-300 mb-6">
                Start by listing your first premium vehicle
              </p>
              <Button
                onClick={() => setShowForm(true)}
                className="bg-amber-500 hover:bg-amber-600"
              >
                <Plus className="w-5 h-5 mr-2" />
                List Your First Vehicle
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="relative group">
                <MarketplaceVehicleCard vehicle={vehicle} />
                <div className="absolute top-4 left-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(vehicle)}
                    className="bg-slate-900/90 border-slate-700 text-white hover:bg-slate-800 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Edit
                  </Button>
                  {vehicle.status !== 'inactive' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm('Mark this listing as inactive? You can reactivate it later.')) {
                          base44.entities.VehicleForSale.update(vehicle.id, { status: 'inactive' })
                            .then(() => queryClient.invalidateQueries(['my-marketplace-vehicles']));
                        }
                      }}
                      className="bg-red-900/90 border-red-700 text-white hover:bg-red-800 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Deactivate
                    </Button>
                  )}
                </div>
                <Badge 
                  className={`absolute top-4 right-4 ${
                    vehicle.status === 'active' ? 'bg-emerald-500' :
                    vehicle.status === 'pending_verification' ? 'bg-amber-500' :
                    vehicle.status === 'sold' ? 'bg-blue-500' :
                    'bg-slate-500'
                  }`}
                >
                  {vehicle.status === 'pending_verification' ? 'Pending' : vehicle.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}