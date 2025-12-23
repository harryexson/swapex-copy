import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, XCircle, Eye } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function AdminVehicleVerification() {
  const [user, setUser] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [platform, setPlatform] = useState("exchange");
  const [verificationData, setVerificationData] = useState({
    title_status: 'clean',
    lien_status: 'no_liens',
    verification_notes: '',
  });
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    }).catch(() => setUser(null));
  }, []);

  const { data: exchangeVehicles = [] } = useQuery({
    queryKey: ['admin-vehicles-exchange'],
    queryFn: () => base44.asServiceRole.entities.Vehicle.filter({ status: 'pending_verification' }),
    enabled: !!user && user.role === 'admin',
  });

  const { data: marketplaceVehicles = [] } = useQuery({
    queryKey: ['admin-vehicles-marketplace'],
    queryFn: () => base44.asServiceRole.entities.VehicleForSale.filter({ status: 'pending_verification' }),
    enabled: !!user && user.role === 'admin',
  });

  const verifyVehicleMutation = useMutation({
    mutationFn: async ({ vehicleId, entityType, verificationData }) => {
      const { data } = await base44.functions.invoke('verifyVehicleOwnership', {
        vehicleId,
        entityType,
        verificationData,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-vehicles-exchange']);
      queryClient.invalidateQueries(['admin-vehicles-marketplace']);
      setSelectedVehicle(null);
      setVerificationData({
        title_status: 'clean',
        lien_status: 'no_liens',
        verification_notes: '',
      });
    },
  });

  const handleVerify = async (vehicle, approve) => {
    await verifyVehicleMutation.mutateAsync({
      vehicleId: vehicle.id,
      entityType: platform,
      verificationData: {
        ...verificationData,
        ownership_confirmed: approve,
      },
    });
  };

  const VehicleCard = ({ vehicle, platformType }) => (
    <Card className="border-none shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <p className="text-slate-500">VIN</p>
                <p className="font-medium text-slate-900">{vehicle.vin}</p>
              </div>
              <div>
                <p className="text-slate-500">Owner</p>
                <p className="font-medium text-slate-900">{vehicle.created_by}</p>
              </div>
              <div>
                <p className="text-slate-500">Mileage</p>
                <p className="font-medium text-slate-900">{vehicle.mileage?.toLocaleString()} mi</p>
              </div>
              <div>
                <p className="text-slate-500">Asking/Est. Value</p>
                <p className="font-medium text-slate-900">
                  ${(vehicle.asking_price || vehicle.estimated_value)?.toLocaleString()}
                </p>
              </div>
            </div>

            {vehicle.disclosures && (
              <div className="bg-slate-50 rounded-lg p-4 mb-4">
                <p className="font-medium text-slate-900 mb-2">Owner Disclosures:</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    {vehicle.disclosures.accidents ? (
                      <XCircle className="w-4 h-4 text-red-500" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                    )}
                    <span>No Accidents: {vehicle.disclosures.accidents ? 'No' : 'Yes'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {vehicle.disclosures.liens ? (
                      <XCircle className="w-4 h-4 text-red-500" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                    )}
                    <span>No Liens: {vehicle.disclosures.liens ? 'No' : 'Yes'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 ml-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedVehicle(vehicle);
                    setPlatform(platformType);
                  }}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Review
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Vehicle Verification</DialogTitle>
                </DialogHeader>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-lg mb-2">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </h4>
                    <p className="text-sm text-slate-600">VIN: {vehicle.vin}</p>
                  </div>

                  <div>
                    <Label>Title Status</Label>
                    <Select
                      value={verificationData.title_status}
                      onValueChange={(value) => setVerificationData({...verificationData, title_status: value})}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clean">Clean Title</SelectItem>
                        <SelectItem value="salvage">Salvage Title</SelectItem>
                        <SelectItem value="rebuilt">Rebuilt Title</SelectItem>
                        <SelectItem value="flood">Flood Damage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Lien Status</Label>
                    <Select
                      value={verificationData.lien_status}
                      onValueChange={(value) => setVerificationData({...verificationData, lien_status: value})}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no_liens">No Liens</SelectItem>
                        <SelectItem value="has_liens">Has Outstanding Liens</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Verification Notes</Label>
                    <Textarea
                      value={verificationData.verification_notes}
                      onChange={(e) => setVerificationData({...verificationData, verification_notes: e.target.value})}
                      placeholder="Add any additional notes..."
                      rows={4}
                      className="mt-1"
                    />
                  </div>

                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      onClick={() => handleVerify(vehicle, false)}
                      disabled={verifyVehicleMutation.isPending}
                      variant="destructive"
                      className="flex-1"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => handleVerify(vehicle, true)}
                      disabled={verifyVehicleMutation.isPending}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (!user || user.role !== 'admin') {
    return <div className="p-8">Access denied</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Vehicle Verification</h1>
          <p className="text-slate-600 text-lg">Review and approve pending vehicle listings</p>
        </div>

        <Tabs defaultValue="exchange">
          <TabsList className="mb-6">
            <TabsTrigger value="exchange">
              Exchange Platform
              {exchangeVehicles.length > 0 && (
                <Badge className="ml-2 bg-amber-500">{exchangeVehicles.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="marketplace">
              Premium Marketplace
              {marketplaceVehicles.length > 0 && (
                <Badge className="ml-2 bg-amber-500">{marketplaceVehicles.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="exchange">
            {exchangeVehicles.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">All Caught Up!</h3>
                  <p className="text-slate-600">No vehicles pending verification</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {exchangeVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} platformType="exchange" />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="marketplace">
            {marketplaceVehicles.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">All Caught Up!</h3>
                  <p className="text-slate-600">No vehicles pending verification</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {marketplaceVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} platformType="marketplace" />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}