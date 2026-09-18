import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  CheckCircle, XCircle, Eye, Edit, AlertCircle, Car, DollarSign, Search, Filter, Save, Shield 
} from "lucide-react";
import { createPageUrl } from "@/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AdminVehicleManagement() {
  const [user, setUser] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [platform, setPlatform] = useState("exchange");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);
  
  const [editData, setEditData] = useState({
    make: '',
    model: '',
    year: '',
    vin: '',
    verification_notes: '',
  });
  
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
    queryKey: ['admin-all-vehicles-exchange'],
    queryFn: () => base44.asServiceRole.entities.Vehicle.list('-created_date'),
    enabled: !!user && user.role === 'admin',
  });

  const { data: marketplaceVehicles = [] } = useQuery({
    queryKey: ['admin-all-vehicles-marketplace'],
    queryFn: () => base44.asServiceRole.entities.VehicleForSale.list('-created_date'),
    enabled: !!user && user.role === 'admin',
  });

  const currentVehicles = platform === "exchange" ? exchangeVehicles : marketplaceVehicles;

  const filteredVehicles = currentVehicles.filter(vehicle => {
    if (statusFilter !== "all" && vehicle.status !== statusFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        vehicle.make?.toLowerCase().includes(search) ||
        vehicle.model?.toLowerCase().includes(search) ||
        vehicle.vin?.toLowerCase().includes(search) ||
        vehicle.created_by?.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const updateVehicleMutation = useMutation({
    mutationFn: async ({ vehicleId, updates, entityType }) => {
      if (entityType === 'exchange') {
        await base44.asServiceRole.entities.Vehicle.update(vehicleId, updates);
      } else {
        await base44.asServiceRole.entities.VehicleForSale.update(vehicleId, updates);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-all-vehicles-exchange']);
      queryClient.invalidateQueries(['admin-all-vehicles-marketplace']);
      setShowEditDialog(false);
      setShowVerifyDialog(false);
      setSelectedVehicle(null);
    },
  });

  const handleEditCoreInfo = () => {
    if (!editData.verification_notes.trim()) {
      alert('Please provide verification notes explaining the changes');
      return;
    }
    
    updateVehicleMutation.mutate({
      vehicleId: selectedVehicle.id,
      entityType: platform,
      updates: {
        make: editData.make,
        model: editData.model,
        year: parseInt(editData.year),
        vin: editData.vin,
        ownership_verification: {
          ...selectedVehicle.ownership_verification,
          verification_notes: editData.verification_notes,
          verified_by: user.email,
          verified_at: new Date().toISOString(),
        }
      }
    });
  };

  const handleVerify = (approve) => {
    updateVehicleMutation.mutate({
      vehicleId: selectedVehicle.id,
      entityType: platform,
      updates: {
        status: approve ? 'active' : 'rejected',
        rejection_reason: approve ? null : verificationData.verification_notes,
        ownership_verification: {
          ...selectedVehicle.ownership_verification,
          ownership_confirmed: approve,
          title_status: verificationData.title_status,
          lien_status: verificationData.lien_status,
          verification_notes: verificationData.verification_notes,
          verified_by: user.email,
          verified_at: new Date().toISOString(),
        }
      }
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-emerald-100 text-emerald-800',
      pending_verification: 'bg-amber-100 text-amber-800',
      rejected: 'bg-red-100 text-red-800',
      flagged: 'bg-orange-100 text-orange-800',
      inactive: 'bg-white/[0.05] text-neutral-200',
      sold: 'bg-blue-100 text-blue-800',
      draft: 'bg-white/[0.05] text-neutral-200',
    };
    return colors[status] || 'bg-white/[0.05] text-neutral-200';
  };

  const VehicleCard = ({ vehicle }) => (
    <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="text-xl font-bold text-white">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h3>
              <Badge className={getStatusColor(vehicle.status)}>
                {vehicle.status}
              </Badge>
              {vehicle.ownership_verification?.ownership_confirmed && (
                <Badge className="bg-emerald-500 text-white flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Verified
                </Badge>
              )}
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-4">
              <div>
                <p className="text-neutral-500 text-xs">VIN</p>
                <p className="font-mono text-white font-medium">{vehicle.vin}</p>
              </div>
              <div>
                <p className="text-neutral-500 text-xs">Owner</p>
                <p className="font-medium text-white">{vehicle.created_by}</p>
              </div>
              <div>
                <p className="text-neutral-500 text-xs">Mileage</p>
                <p className="font-medium text-white">{vehicle.mileage?.toLocaleString()} mi</p>
              </div>
              <div>
                <p className="text-neutral-500 text-xs">Value</p>
                <p className="font-medium text-white">
                  ${(vehicle.asking_price || vehicle.estimated_value)?.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="text-xs text-neutral-500">
              Listed: {new Date(vehicle.created_date).toLocaleDateString()}
              {vehicle.ownership_verification?.verified_at && (
                <span className="ml-4">
                  Verified: {new Date(vehicle.ownership_verification.verified_at).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 ml-4">
            {vehicle.status === 'pending_verification' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedVehicle(vehicle);
                  setVerificationData({
                    title_status: 'clean',
                    lien_status: 'no_liens',
                    verification_notes: '',
                  });
                  setShowVerifyDialog(true);
                }}
              >
                <Eye className="w-4 h-4 mr-2" />
                Verify
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedVehicle(vehicle);
                setEditData({
                  make: vehicle.make,
                  model: vehicle.model,
                  year: vehicle.year,
                  vin: vehicle.vin,
                  verification_notes: '',
                });
                setShowEditDialog(true);
              }}
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Core Info
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (!user || user.role !== 'admin') {
    return <div className="p-8">Access denied</div>;
  }

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Vehicle Management</h1>
          <p className="text-neutral-400 text-lg">Manage all vehicle listings across platforms</p>
        </div>

        <Tabs value={platform} onValueChange={setPlatform}>
          <TabsList className="mb-6">
            <TabsTrigger value="exchange">
              <Car className="w-4 h-4 mr-2" />
              Exchange Platform ({exchangeVehicles.length})
            </TabsTrigger>
            <TabsTrigger value="marketplace">
              <DollarSign className="w-4 h-4 mr-2" />
              Premium Marketplace ({marketplaceVehicles.length})
            </TabsTrigger>
          </TabsList>

          <div className="mb-6 flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <Input
                  placeholder="Search by make, model, VIN, or owner..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending_verification">Pending Verification</SelectItem>
                <SelectItem value="flagged">Flagged</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <TabsContent value="exchange">
            {filteredVehicles.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <Car className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Vehicles Found</h3>
                  <p className="text-neutral-400">Try adjusting your filters</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="marketplace">
            {filteredVehicles.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <Car className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Vehicles Found</h3>
                  <p className="text-neutral-400">Try adjusting your filters</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Edit Core Information Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-amber-500" />
                Edit Core Vehicle Information
              </DialogTitle>
            </DialogHeader>
            
            <Alert className="border-amber-400/20 bg-amber-400/10">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>Admin Override:</strong> You are editing locked vehicle information. This should only be done with proper verification documents.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Make *</Label>
                  <Input
                    value={editData.make}
                    onChange={(e) => setEditData({...editData, make: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Model *</Label>
                  <Input
                    value={editData.model}
                    onChange={(e) => setEditData({...editData, model: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Year *</Label>
                  <Input
                    type="number"
                    value={editData.year}
                    onChange={(e) => setEditData({...editData, year: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>VIN *</Label>
                  <Input
                    value={editData.vin}
                    onChange={(e) => setEditData({...editData, vin: e.target.value.toUpperCase()})}
                    maxLength={17}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label>Verification Notes * (Required for changes)</Label>
                <Textarea
                  value={editData.verification_notes}
                  onChange={(e) => setEditData({...editData, verification_notes: e.target.value})}
                  placeholder="Explain why these changes are being made and what documents were verified..."
                  rows={4}
                  className="mt-1"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setShowEditDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEditCoreInfo}
                  disabled={updateVehicleMutation.isPending}
                  className="flex-1 bg-amber-500 hover:bg-amber-600"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Verification Dialog */}
        <Dialog open={showVerifyDialog} onOpenChange={setShowVerifyDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Vehicle Verification</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {selectedVehicle && (
                <div>
                  <h4 className="font-bold text-lg mb-2">
                    {selectedVehicle.year} {selectedVehicle.make} {selectedVehicle.model}
                  </h4>
                  <p className="text-sm text-neutral-400">VIN: {selectedVehicle.vin}</p>
                  <p className="text-sm text-neutral-400">Owner: {selectedVehicle.created_by}</p>
                </div>
              )}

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
                  onClick={() => handleVerify(false)}
                  disabled={updateVehicleMutation.isPending}
                  variant="destructive"
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
                <Button
                  onClick={() => handleVerify(true)}
                  disabled={updateVehicleMutation.isPending}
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
  );
}