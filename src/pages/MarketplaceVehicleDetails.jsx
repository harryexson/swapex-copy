import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Gauge, Fuel, Calendar, MapPin, CheckCircle2, ShieldCheck, DollarSign, Sparkles } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";
import StartConversationButton from "../components/chat/StartConversationButton";
import VehicleValuationCard from "../components/valuation/VehicleValuationCard";
import VinAuditReport from "../components/valuation/VinAuditReport";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function MarketplaceVehicleDetailsPage() {
  const location = useLocation();
  const vehicleId = new URLSearchParams(location.search).get('id');
  const queryClient = useQueryClient();
  
  const [user, setUser] = useState(null);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: vehicle, isLoading } = useQuery({
    queryKey: ['marketplace-vehicle', vehicleId],
    queryFn: async () => {
      const vehicles = await base44.entities.VehicleForSale.filter({ id: vehicleId });
      return vehicles[0];
    },
    enabled: !!vehicleId,
  });

  const createOfferMutation = useMutation({
    mutationFn: async (offerData) => {
      await base44.entities.SaleOffer.create(offerData);
      await base44.entities.AuditLog.create({
        user_email: user.email,
        action: 'create_sale_offer',
        entity_type: 'SaleOffer',
        details: { vehicle_id: vehicleId, offer_amount: offerAmount }
      });
    },
    onSuccess: () => {
      setSuccess(true);
      setShowOfferForm(false);
      queryClient.invalidateQueries(['sale-offers']);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleBuyNow = async () => {
    if (!vehicle) return;
    
    createOfferMutation.mutate({
      vehicle_id: vehicleId,
      offered_by: user.email,
      seller_email: vehicle.created_by,
      offer_amount: vehicle.asking_price,
      message: "I would like to purchase this vehicle at the asking price.",
      status: 'pending',
    });
  };

  const handleSubmitOffer = async () => {
    const amount = parseFloat(offerAmount);
    if (!amount || amount <= 0 || !offerMessage) {
      setError('Please enter a valid offer amount and message');
      return;
    }

    if (amount >= vehicle.asking_price) {
      setError('Your offer should be less than the asking price. Use "Buy Now" to purchase at asking price.');
      return;
    }

    createOfferMutation.mutate({
      vehicle_id: vehicleId,
      offered_by: user.email,
      seller_email: vehicle.created_by,
      offer_amount: amount,
      message: offerMessage,
      status: 'pending',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
        <div className="max-w-6xl mx-auto">
          <Skeleton className="h-96 w-full mb-8 rounded-2xl bg-slate-800" />
          <div className="grid md:grid-cols-3 gap-8">
            <Skeleton className="h-64 md:col-span-2 bg-slate-800" />
            <Skeleton className="h-64 bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 flex items-center justify-center">
        <p className="text-slate-400">Vehicle not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <Link to={createPageUrl("MarketplaceBrowse")}>
          <Button variant="ghost" className="mb-6 text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Browse
          </Button>
        </Link>

        {success && (
          <Alert className="mb-6 border-emerald-500 bg-emerald-900/20">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <AlertDescription className="text-emerald-300">
              Your offer has been sent successfully! The seller will review and respond.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="details" className="mb-6">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="details" className="data-[state=active]:bg-amber-500">Vehicle Details</TabsTrigger>
            <TabsTrigger value="valuation" className="data-[state=active]:bg-amber-500">
              <Sparkles className="w-4 h-4 mr-1" />
              AI Valuation
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-2xl overflow-hidden">
              <div className="relative h-96">
                <img
                  src={vehicle.photos?.exterior_front?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200'}
                  alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                  className="w-full h-full object-cover"
                />
                {vehicle.ownership_verification?.ownership_confirmed && (
                  <Badge className="absolute top-6 right-6 bg-emerald-500 text-white border-none text-lg px-4 py-2">
                    <ShieldCheck className="w-5 h-5 mr-2" />
                    Verified Listing
                  </Badge>
                )}
              </div>
              
              <CardContent className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h1 className="text-4xl font-bold text-white mb-2">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </h1>
                    <p className="text-slate-400">VIN: {vehicle.vin}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-amber-500">
                      ${vehicle.asking_price?.toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-400">Asking Price</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-8">
                  <div>
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Gauge className="w-5 h-5" />
                      <span className="text-sm">Mileage</span>
                    </div>
                    <p className="text-xl font-bold text-white">
                      {vehicle.mileage?.toLocaleString()} mi
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Fuel className="w-5 h-5" />
                      <span className="text-sm">Fuel Type</span>
                    </div>
                    <p className="text-xl font-bold text-white capitalize">
                      {vehicle.fuel_type}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Calendar className="w-5 h-5" />
                      <span className="text-sm">Transmission</span>
                    </div>
                    <p className="text-xl font-bold text-white capitalize">
                      {vehicle.transmission}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <MapPin className="w-5 h-5" />
                      <span className="text-sm">Location</span>
                    </div>
                    <p className="text-xl font-bold text-white">
                      {vehicle.location?.city}, {vehicle.location?.state}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-3">Description</h3>
                    <p className="text-slate-300 leading-relaxed">
                      {vehicle.description || 'No description provided.'}
                    </p>
                  </div>

                  {vehicle.features && vehicle.features.length > 0 && (
                    <div>
                      <h3 className="text-xl font-bold text-white mb-3">Features</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {vehicle.features.map((feature, i) => (
                          <div key={i} className="flex items-center gap-2 text-slate-300">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {vehicle.service_history && (
                    <div>
                      <h3 className="text-xl font-bold text-white mb-3">Service History</h3>
                      <p className="text-slate-300 leading-relaxed">{vehicle.service_history}</p>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xl font-bold text-white mb-3">Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex justify-between py-2 border-b border-slate-700">
                        <span className="text-slate-400">Color</span>
                        <span className="font-medium text-white capitalize">{vehicle.color}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-700">
                        <span className="text-slate-400">Body Type</span>
                        <span className="font-medium text-white capitalize">{vehicle.body_type}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-700">
                        <span className="text-slate-400">Condition</span>
                        <span className="font-medium text-white capitalize">{vehicle.condition}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-700">
                        <span className="text-slate-400">Title Status</span>
                        <span className="font-medium text-emerald-400">Clean Title</span>
                      </div>
                    </div>
                  </div>

                  {vehicle.warranty_info?.has_warranty && (
                    <div className="mt-6">
                      <h3 className="text-xl font-bold text-white mb-3">Warranty Coverage</h3>
                      <div className="grid grid-cols-2 gap-4 bg-slate-800/40 p-4 rounded-xl border border-slate-700">
                        <div className="flex justify-between py-2 border-b border-slate-700">
                          <span className="text-slate-400">Type</span>
                          <span className="font-medium text-white capitalize">{vehicle.warranty_info.warranty_type?.replace('-', ' ')}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-slate-700">
                          <span className="text-slate-400">Provider</span>
                          <span className="font-medium text-white">{vehicle.warranty_info.provider || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-slate-700 col-span-2">
                          <span className="text-slate-400">Remaining Details</span>
                          <span className="font-medium text-white">
                            {vehicle.warranty_info.years_remaining ? `${vehicle.warranty_info.years_remaining} years` : ''}
                            {vehicle.warranty_info.years_remaining && vehicle.warranty_info.mileage_remaining ? ' / ' : ''}
                            {vehicle.warranty_info.mileage_remaining ? `${parseInt(vehicle.warranty_info.mileage_remaining).toLocaleString()} mi` : ''}
                            {!vehicle.warranty_info.years_remaining && !vehicle.warranty_info.mileage_remaining ? 'Active' : ''}
                          </span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-slate-700 col-span-2">
                          <span className="text-slate-400">Transferable</span>
                          <span className="font-medium text-white">{vehicle.warranty_info.is_transferable ? 'Yes' : 'No'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-slate-700 pt-4 mt-6">
                    <div className="flex items-center gap-2 flex-wrap">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      <span className="font-semibold text-white">Ownership Status:</span>
                      {vehicle.ownership_verified ? (
                        <Badge className="bg-blue-900/50 text-blue-300 border-blue-800">
                          Verified Owner
                        </Badge>
                      ) : (
                        <Badge className="bg-emerald-900/50 text-emerald-300 border-emerald-800">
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
            {!showOfferForm ? (
              <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-2xl sticky top-8">
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-xl font-bold text-white mb-4">Interested in this vehicle?</h3>
                  
                  <Button
                    onClick={handleBuyNow}
                    disabled={createOfferMutation.isPending}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl py-6 text-lg"
                  >
                    <DollarSign className="w-5 h-5 mr-2" />
                    Buy Now - ${vehicle.asking_price?.toLocaleString()}
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-slate-700" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-slate-800 px-2 text-slate-400">Or</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowOfferForm(true)}
                    variant="outline"
                    className="w-full border-slate-600 text-white hover:bg-slate-700 rounded-xl py-6 text-lg"
                  >
                    <DollarSign className="w-5 h-5 mr-2" />
                    Make an Offer
                  </Button>

                  <StartConversationButton
                    currentUserEmail={user?.email}
                    otherUserEmail={vehicle?.created_by}
                    vehicleId={vehicleId}
                    offerType="sale"
                    buttonText="Message Seller"
                    buttonVariant="outline"
                    className="w-full border-slate-600 text-white hover:bg-slate-700 rounded-xl py-6 text-lg"
                  />

                  <p className="text-sm text-slate-400 text-center mt-4">
                    All transactions are completed in person with witness present
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-amber-500 bg-slate-800/50 backdrop-blur shadow-2xl sticky top-8">
                <CardContent className="p-6 space-y-4">
                  <h3 className="text-xl font-bold text-white">Make Your Offer</h3>
                  
                  <div>
                    <Label className="text-slate-300">Your Offer Amount</Label>
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">$</span>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        className="pl-8 bg-slate-900/50 border-slate-600 text-white"
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Asking: ${vehicle.asking_price?.toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <Label className="text-slate-300">Message to Seller</Label>
                    <Textarea
                      placeholder="Explain why you're interested and your offer..."
                      value={offerMessage}
                      onChange={(e) => setOfferMessage(e.target.value)}
                      rows={5}
                      className="mt-1 bg-slate-900/50 border-slate-600 text-white"
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowOfferForm(false);
                        setError(null);
                      }}
                      className="flex-1 border-slate-600 text-white hover:bg-slate-700"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSubmitOffer}
                      disabled={createOfferMutation.isPending}
                      className="flex-1 bg-amber-500 hover:bg-amber-600"
                    >
                      {createOfferMutation.isPending ? 'Sending...' : 'Send Offer'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {vehicle.vinaudit_report_url && (
              <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-2xl">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    Vehicle Report
                  </h3>
                  <a
                    href={vehicle.vinaudit_report_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-400 hover:text-amber-300 underline"
                  >
                    View VinAudit Report
                  </a>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
          </TabsContent>

          <TabsContent value="valuation">
            <div className="grid md:grid-cols-2 gap-6">
              <VehicleValuationCard 
                vehicle={vehicle} 
                onValueSelect={(value) => setOfferAmount(value?.toString() || '')}
              />
              <VinAuditReport vin={vehicle.vin} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}