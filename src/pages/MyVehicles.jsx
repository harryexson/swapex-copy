import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, AlertCircle, ArrowRight } from "lucide-react";
import VehicleCard from "../components/vehicles/VehicleCard";
import VehicleForm from "../components/vehicles/VehicleForm";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function MyVehiclesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ['my-vehicles', user?.email],
    queryFn: () => base44.entities.Vehicle.filter({ created_by: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  // Check subscription access for listing vehicles
  const { data: accessInfo, isLoading: accessLoading } = useQuery({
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

  const canListMore = accessInfo?.canPerformAction ?? false;
  const remainingSlots = accessInfo?.remainingSlots?.exchange ?? 0;
  const vehicleLimit = accessInfo?.limits?.exchange ?? 0;

  const saveVehicleMutation = useMutation({
    mutationFn: async (vehicleData) => {
      let vehicle;
      if (editingVehicle) {
        vehicle = await base44.entities.Vehicle.update(editingVehicle.id, vehicleData);
      } else {
        vehicle = await base44.entities.Vehicle.create(vehicleData);
        
        // Check for wishlist matches when new vehicle is listed
        if (vehicleData.status === 'active') {
          try {
            await base44.functions.invoke('checkWishlistMatches', { vehicle: { ...vehicleData, id: vehicle.id } });
          } catch (e) {
            console.log('Wishlist check failed:', e);
          }
        }
      }
      return vehicle;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-vehicles']);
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
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">My Vehicles</h1>
            <p className="text-neutral-400 text-lg">Manage your vehicle listings</p>
          </div>
          {!showForm && (
          <div className="flex items-center gap-4">
            {accessInfo && !accessLoading && (
              <Badge variant="outline" className="text-neutral-400">
                {vehicles.filter(v => v.status !== 'inactive' && v.status !== 'swapped').length} / {vehicleLimit} vehicles
              </Badge>
            )}
            <Button
              onClick={() => setShowForm(true)}
              disabled={!canListMore}
              className="bg-amber-400 hover:bg-amber-300 text-black rounded-xl px-6 py-6 disabled:opacity-50"
            >
              <Plus className="w-5 h-5 mr-2" />
              List New Vehicle
            </Button>
          </div>
          )}
        </div>

        {/* Subscription limit warning */}
        {!canListMore && accessInfo && !showForm && (
          <Alert className="mb-6 border-amber-400/20 bg-amber-400/10">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <AlertDescription className="flex items-center justify-between">
              <span className="text-amber-800">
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
              <VehicleForm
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
              <Skeleton key={i} className="h-96 rounded-2xl" />
            ))}
          </div>
        ) : vehicles.length === 0 && !showForm ? (
          <Card className="border-none shadow-lg">
            <CardContent className="p-16 text-center">
              <h3 className="text-2xl font-bold text-white mb-3">No Vehicles Listed</h3>
              <p className="text-neutral-400 mb-6">
                Start by listing your first vehicle to begin swapping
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
              <div key={vehicle.id} className="relative">
                <VehicleCard vehicle={vehicle} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(vehicle)}
                  className="absolute top-4 left-4 bg-white/[0.04]"
                >
                  Edit
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}