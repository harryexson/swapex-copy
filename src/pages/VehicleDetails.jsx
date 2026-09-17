import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Gauge, Fuel, Calendar, MapPin, CheckCircle2, Send, FileText, Eye, Shield } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import InspectionReportForm from "../components/inspection/InspectionReportForm";
import InspectionReportView from "../components/inspection/InspectionReportView";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import StartConversationButton from "../components/chat/StartConversationButton";
import VehicleValuationCard from "../components/valuation/VehicleValuationCard";
import VinAuditReport from "../components/valuation/VinAuditReport";

export default function VehicleDetailsPage() {
  const location = useLocation();
  const vehicleId = new URLSearchParams(location.search).get('id');
  const queryClient = useQueryClient();
  
  const [user, setUser] = useState(null);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showInspectionForm, setShowInspectionForm] = useState(false);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: vehicle, isLoading } = useQuery({
    queryKey: ['vehicle', vehicleId],
    queryFn: async () => {
      const vehicles = await base44.entities.Vehicle.filter({ id: vehicleId });
      return vehicles[0];
    },
    enabled: !!vehicleId,
  });

  const { data: myVehicles = [] } = useQuery({
    queryKey: ['my-vehicles', user?.email],
    queryFn: () => base44.entities.Vehicle.filter({ created_by: user.email, status: 'active' }),
    enabled: !!user?.email,
  });

  // Fetch inspection reports for this vehicle
  const { data: inspectionReports = [] } = useQuery({
    queryKey: ['inspection-reports', vehicleId],
    queryFn: () => base44.entities.InspectionReport.filter({ 
      vehicle_id: vehicleId,
      vehicle_platform: 'exchange',
      status: 'completed'
    }, '-created_date'),
    enabled: !!vehicleId,
  });

  const createOfferMutation = useMutation({
    mutationFn: async (offerData) => {
      const offer = await base44.entities.Offer.create(offerData);
      await base44.entities.AuditLog.create({
        user_email: user.email,
        action: 'create_offer',
        entity_type: 'Offer',
        details: { vehicle_requested_id: vehicleId }
      });
      
      // Send notification to vehicle owner
      try {
        await base44.functions.invoke('sendNotification', {
          user_email: vehicle.created_by,
          type: 'new_offer',
          title: 'New Swap Offer Received!',
          message: `${user.full_name} wants to swap their vehicle for your ${vehicle.year} ${vehicle.make} ${vehicle.model}.`,
          link: '/Offers',
          related_entity_type: 'Offer',
          related_entity_id: offer.id
        });
      } catch (e) {
        console.log('Notification send failed:', e);
      }
    },
    onSuccess: () => {
      setSuccess(true);
      setShowOfferForm(false);
      setError(null);
      queryClient.invalidateQueries(['offers']);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const createInspectionMutation = useMutation({
    mutationFn: async (inspectionData) => {
      await base44.entities.InspectionReport.create({
        ...inspectionData,
        inspector_email: user.email,
        inspector_name: user.full_name,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['inspection-reports']);
      setShowInspectionForm(false);
      // Optionally show a success message
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleSubmitOffer = async () => {
    setError(null); // Clear previous errors
    if (!selectedVehicle || !offerMessage) {
      setError('Please select a vehicle and add a message');
      return;
    }

    createOfferMutation.mutate({
      vehicle_offered_id: selectedVehicle,
      vehicle_requested_id: vehicleId,
      offered_by: user.email,
      offered_to: vehicle.created_by,
      message: offerMessage,
      status: 'pending',
    });
  };

  const isOwner = user && vehicle && user.email === vehicle.created_by;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <div className="max-w-6xl mx-auto">
          <Skeleton className="h-96 w-full mb-8 rounded-2xl" />
          <div className="grid md:grid-cols-3 gap-8">
            <Skeleton className="h-64 md:col-span-2" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
        <p className="text-slate-500">Vehicle not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <Link to={createPageUrl("Browse")}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Browse
          </Button>
        </Link>

        {success && (
          <Alert className="mb-6 border-emerald-200 bg-emerald-50">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <AlertDescription className="text-emerald-800">
              Your offer has been sent successfully!
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="details">
          <TabsList className="mb-6">
            <TabsTrigger value="details">Vehicle Details</TabsTrigger>
            {(vehicle.videos?.promotional_video || vehicle.videos?.full_walkthrough) && (
              <TabsTrigger value="videos">Video Tours</TabsTrigger>
            )}
            <TabsTrigger value="valuation">AI Valuation</TabsTrigger>
            <TabsTrigger value="inspections">
              Inspection Reports
              {inspectionReports.length > 0 && (
                <Badge className="ml-2 bg-amber-400 text-gray-900">{inspectionReports.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                <Card className="border-none shadow-lg overflow-hidden">
                  <div className="relative h-96">
                    <img
                      src={vehicle.photos?.exterior_front?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200'}
                      alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                      className="w-full h-full object-cover"
                    />
                    {vehicle.carfax_verified && (
                      <Badge className="absolute top-6 right-6 bg-emerald-500 text-white border-none text-lg px-4 py-2">
                        <CheckCircle2 className="w-5 h-5 mr-2" />
                        Carfax Verified
                      </Badge>
                    )}
                  </div>
                  
                  <CardContent className="p-8">
                    <h1 className="text-4xl font-bold text-slate-900 mb-2">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </h1>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-8">
                      <div>
                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                          <Gauge className="w-5 h-5" />
                          <span className="text-sm">Mileage</span>
                        </div>
                        <p className="text-xl font-bold text-slate-900">
                          {vehicle.mileage?.toLocaleString()} mi
                        </p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                          <Fuel className="w-5 h-5" />
                          <span className="text-sm">Fuel Type</span>
                        </div>
                        <p className="text-xl font-bold text-slate-900 capitalize">
                          {vehicle.fuel_type}
                        </p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                          <Calendar className="w-5 h-5" />
                          <span className="text-sm">Transmission</span>
                        </div>
                        <p className="text-xl font-bold text-slate-900 capitalize">
                          {vehicle.transmission}
                        </p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                          <MapPin className="w-5 h-5" />
                          <span className="text-sm">Location</span>
                        </div>
                        <p className="text-xl font-bold text-slate-900">
                          {vehicle.location?.city}, {vehicle.location?.state}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Description</h3>
                        <p className="text-slate-600 leading-relaxed">
                          {vehicle.description || 'No description provided.'}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex justify-between py-2 border-b border-slate-200">
                            <span className="text-slate-600">VIN</span>
                            <span className="font-medium text-slate-900">{vehicle.vin}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-slate-200">
                            <span className="text-slate-600">Color</span>
                            <span className="font-medium text-slate-900 capitalize">{vehicle.color}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-slate-200">
                            <span className="text-slate-600">Body Type</span>
                            <span className="font-medium text-slate-900 capitalize">{vehicle.body_type}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-slate-200">
                            <span className="text-slate-600">Condition</span>
                            <span className="font-medium text-slate-900 capitalize">{vehicle.condition}</span>
                          </div>
                        </div>
                      </div>

                      {vehicle.warranty_info?.has_warranty && (
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 mb-3 mt-6">Warranty Coverage</h3>
                          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                            <div className="flex justify-between py-2 border-b border-slate-200">
                              <span className="text-slate-600">Type</span>
                              <span className="font-medium text-slate-900 capitalize">{vehicle.warranty_info.warranty_type?.replace('-', ' ')}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-200">
                              <span className="text-slate-600">Provider</span>
                              <span className="font-medium text-slate-900">{vehicle.warranty_info.provider || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-200 col-span-2">
                              <span className="text-slate-600">Remaining Details</span>
                              <span className="font-medium text-slate-900">
                                {vehicle.warranty_info.years_remaining ? `${vehicle.warranty_info.years_remaining} years` : ''}
                                {vehicle.warranty_info.years_remaining && vehicle.warranty_info.mileage_remaining ? ' / ' : ''}
                                {vehicle.warranty_info.mileage_remaining ? `${parseInt(vehicle.warranty_info.mileage_remaining).toLocaleString()} mi` : ''}
                                {!vehicle.warranty_info.years_remaining && !vehicle.warranty_info.mileage_remaining ? 'Active' : ''}
                              </span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-slate-200 col-span-2">
                              <span className="text-slate-600">Transferable</span>
                              <span className="font-medium text-slate-900">{vehicle.warranty_info.is_transferable ? 'Yes' : 'No'}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="border-t pt-4 mt-6">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Shield className="w-5 h-5 text-emerald-600" />
                          <span className="font-semibold text-slate-900">Ownership Status:</span>
                          {vehicle.ownership_verified ? (
                            <Badge className="bg-blue-100 text-blue-800 border-none">
                              Verified Owner
                            </Badge>
                          ) : (
                            <Badge className="bg-emerald-100 text-emerald-800 border-none">
                              Wholly Owned (No Liens)
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                {!isOwner && !showOfferForm ? (
                  <Card className="border-none shadow-lg sticky top-8">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold text-slate-900 mb-4">Interested in a Swap?</h3>
                      <p className="text-slate-600 mb-6">
                        Make an offer to the owner by selecting one of your listed vehicles.
                      </p>
                      <div className="space-y-3">
                        <Button
                          onClick={() => setShowOfferForm(true)}
                          disabled={myVehicles.length === 0}
                          className="w-full bg-amber-400 hover:bg-amber-500 text-gray-900 rounded-xl py-6"
                        >
                          <Send className="w-5 h-5 mr-2" />
                          Make an Offer
                        </Button>
                        <StartConversationButton
                          currentUserEmail={user?.email}
                          otherUserEmail={vehicle?.created_by}
                          vehicleId={vehicleId}
                          offerType="swap"
                          buttonText="Message Owner"
                          buttonVariant="outline"
                          className="w-full py-6"
                        />
                      </div>
                      {myVehicles.length === 0 && (
                        <p className="text-sm text-slate-500 mt-3 text-center">
                          You need to list a vehicle first to make an offer
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ) : isOwner ? (
                  <Card className="border-none shadow-lg sticky top-8">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold text-slate-900 mb-4">Your Vehicle</h3>
                      <p className="text-slate-600 mb-6">
                        This is your vehicle listing. You can add an inspection report to increase buyer confidence.
                      </p>
                      <Dialog open={showInspectionForm} onOpenChange={setShowInspectionForm}>
                        <DialogTrigger asChild>
                          <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-xl py-6">
                            <FileText className="w-5 h-5 mr-2" />
                            Add Inspection Report
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Create Inspection Report</DialogTitle>
                          </DialogHeader>
                          <InspectionReportForm
                            vehicle={vehicle}
                            vehiclePlatform="exchange"
                            onComplete={(data) => createInspectionMutation.mutate(data)}
                            onCancel={() => setShowInspectionForm(false)}
                            disabled={createInspectionMutation.isPending}
                          />
                        </DialogContent>
                      </Dialog>
                    </CardContent>
                  </Card>
                ) : showOfferForm ? (
                  <Card className="border-none shadow-lg sticky top-8">
                    <CardContent className="p-6 space-y-4">
                      <h3 className="text-xl font-bold text-slate-900">Make Your Offer</h3>
                      
                      <div>
                        <Label>Select Your Vehicle</Label>
                        <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Choose a vehicle to offer" />
                          </SelectTrigger>
                          <SelectContent>
                            {myVehicles.map((v) => (
                              <SelectItem key={v.id} value={v.id}>
                                {v.year} {v.make} {v.model}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Message to Owner</Label>
                        <Textarea
                          placeholder="Introduce yourself and explain why you're interested in this swap..."
                          value={offerMessage}
                          onChange={(e) => setOfferMessage(e.target.value)}
                          rows={5}
                          className="mt-1"
                        />
                      </div>

                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setShowOfferForm(false);
                            setError(null);
                          }}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSubmitOffer}
                          disabled={createOfferMutation.isPending}
                          className="flex-1 bg-amber-400 hover:bg-amber-500 text-gray-900"
                        >
                          {createOfferMutation.isPending ? 'Sending...' : 'Send Offer'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : null}

                {vehicle.carfax_report_url && (
                  <Card className="border-none shadow-lg">
                    <CardContent className="p-6">
                      <h3 className="text-lg font-bold text-slate-900 mb-3">Vehicle Report</h3>
                      <a
                        href={vehicle.carfax_report_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-amber-600 hover:text-amber-700 underline"
                      >
                        View Carfax Report
                      </a>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="videos">
            <div className="grid md:grid-cols-2 gap-6">
              {vehicle.videos?.promotional_video && (
                <Card className="border-none shadow-lg">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-3">📹 Promotional Video</h3>
                    <video 
                      src={vehicle.videos.promotional_video} 
                      controls 
                      className="w-full rounded-lg"
                      poster={vehicle.photos?.exterior_front?.[0]}
                    />
                  </CardContent>
                </Card>
              )}

              {vehicle.videos?.full_walkthrough && (
                <Card className="border-none shadow-lg">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-3">🎥 Full Walkthrough</h3>
                    <video 
                      src={vehicle.videos.full_walkthrough} 
                      controls 
                      className="w-full rounded-lg"
                      poster={vehicle.photos?.exterior_front?.[0]}
                    />
                  </CardContent>
                </Card>
              )}

              {vehicle.videos?.interior_video && (
                <Card className="border-none shadow-lg">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-3">🚗 Interior Showcase</h3>
                    <video 
                      src={vehicle.videos.interior_video} 
                      controls 
                      className="w-full rounded-lg"
                      poster={vehicle.photos?.interior_front?.[0]}
                    />
                  </CardContent>
                </Card>
              )}

              {vehicle.videos?.test_drive && (
                <Card className="border-none shadow-lg">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-3">🏁 Test Drive</h3>
                    <video 
                      src={vehicle.videos.test_drive} 
                      controls 
                      className="w-full rounded-lg"
                      poster={vehicle.photos?.exterior_front?.[0]}
                    />
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="valuation">
            <div className="grid md:grid-cols-2 gap-6">
              <VehicleValuationCard vehicle={vehicle} />
              <VinAuditReport vin={vehicle.vin} />
            </div>
          </TabsContent>

          <TabsContent value="inspections">
            {inspectionReports.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">No Inspection Reports</h3>
                  <p className="text-slate-600 mb-6">
                    {isOwner 
                      ? 'Add an inspection report to build trust with potential swap partners.'
                      : 'No inspection reports have been added for this vehicle yet.'}
                  </p>
                  {isOwner && (
                    <Dialog open={showInspectionForm} onOpenChange={setShowInspectionForm}>
                      <DialogTrigger asChild>
                        <Button className="bg-blue-500 hover:bg-blue-600">
                          <FileText className="w-4 h-4 mr-2" />
                          Create First Report
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Create Inspection Report</DialogTitle>
                        </DialogHeader>
                        <InspectionReportForm
                          vehicle={vehicle}
                          vehiclePlatform="exchange"
                          onComplete={(data) => createInspectionMutation.mutate(data)}
                          onCancel={() => setShowInspectionForm(false)}
                          disabled={createInspectionMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {inspectionReports.map((report) => (
                  <Dialog key={report.id}>
                    <DialogTrigger asChild>
                      <Card className="border-none shadow-lg cursor-pointer hover:shadow-xl transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-lg font-bold text-slate-900 mb-2">
                                Inspection Report #{report.report_number}
                              </h3>
                              <p className="text-sm text-slate-600">
                                Conducted by {report.inspector_name || report.created_by}
                              </p>
                              <p className="text-sm text-slate-500">
                                {new Date(report.inspection_date).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge className={
                                report.overall_condition === 'excellent' ? 'bg-emerald-100 text-emerald-800' :
                                report.overall_condition === 'very_good' ? 'bg-green-100 text-green-800' :
                                report.overall_condition === 'good' ? 'bg-blue-100 text-blue-800' :
                                report.overall_condition === 'fair' ? 'bg-orange-100 text-orange-800' :
                                'bg-red-100 text-red-800'
                              }>
                                {report.overall_condition?.replace('_', ' ').toUpperCase()}
                              </Badge>
                              <Button variant="ghost" size="sm" className="mt-2">
                                <Eye className="w-4 h-4 mr-2" />
                                View Full Report
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </DialogTrigger>
                    <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Inspection Report Details</DialogTitle>
                      </DialogHeader>
                      <InspectionReportView report={report} />
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}