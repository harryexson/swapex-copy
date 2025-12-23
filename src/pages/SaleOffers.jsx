import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, CheckCircle2, XCircle, Clock, DollarSign } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function SaleOffersPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("received");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [counterOffer, setCounterOffer] = useState('');
  const [responseMessage, setResponseMessage] = useState('');
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: receivedOffers = [], isLoading: receivedLoading } = useQuery({
    queryKey: ['received-sale-offers', user?.email],
    queryFn: () => base44.entities.SaleOffer.filter({ seller_email: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  const { data: sentOffers = [], isLoading: sentLoading } = useQuery({
    queryKey: ['sent-sale-offers', user?.email],
    queryFn: () => base44.entities.SaleOffer.filter({ offered_by: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  const respondToOfferMutation = useMutation({
    mutationFn: async ({ offerId, status, message, agreedPrice }) => {
      await base44.entities.SaleOffer.update(offerId, {
        status,
        response_message: message,
        responded_at: new Date().toISOString(),
        agreed_price: agreedPrice,
      });

      if (status === 'accepted' && agreedPrice) {
        const offer = receivedOffers.find(o => o.id === offerId);
        const vehicle = await base44.entities.VehicleForSale.filter({ id: offer.vehicle_id });
        
        // Update vehicle status
        await base44.entities.VehicleForSale.update(offer.vehicle_id, {
          status: 'pending_sale'
        });

        // Create sale agreement
        await base44.entities.SaleAgreement.create({
          offer_id: offerId,
          vehicle_id: offer.vehicle_id,
          seller_email: offer.seller_email,
          buyer_email: offer.offered_by,
          sale_price: agreedPrice,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['received-sale-offers']);
      queryClient.invalidateQueries(['sent-sale-offers']);
      setSelectedOffer(null);
      setCounterOffer('');
      setResponseMessage('');
    },
  });

  const handleAccept = async (offer) => {
    await respondToOfferMutation.mutateAsync({
      offerId: offer.id,
      status: 'accepted',
      message: 'Offer accepted! Let\'s arrange a meeting to complete the transaction.',
      agreedPrice: offer.offer_amount,
    });
  };

  const handleCounterOffer = async (offer) => {
    const amount = parseFloat(counterOffer);
    if (!amount || !responseMessage) {
      alert('Please enter counter offer amount and message');
      return;
    }

    await respondToOfferMutation.mutateAsync({
      offerId: offer.id,
      status: 'pending',
      message: `Counter offer: $${amount.toLocaleString()}. ${responseMessage}`,
      agreedPrice: null,
    });
  };

  const handleDecline = async (offer) => {
    await respondToOfferMutation.mutateAsync({
      offerId: offer.id,
      status: 'declined',
      message: responseMessage || 'Thank you for your interest, but I\'m declining this offer.',
      agreedPrice: null,
    });
  };

  const OfferCard = ({ offer, isSeller }) => {
    const [vehicle, setVehicle] = useState(null);

    React.useEffect(() => {
      const fetchVehicle = async () => {
        const vehicles = await base44.entities.VehicleForSale.filter({ id: offer.vehicle_id });
        setVehicle(vehicles[0]);
      };
      fetchVehicle();
    }, [offer]);

    return (
      <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <Badge className={
                offer.status === 'pending' ? 'bg-amber-500 text-white' :
                offer.status === 'accepted' ? 'bg-emerald-500 text-white' :
                'bg-slate-600 text-white'
              }>
                {offer.status}
              </Badge>
              <p className="text-sm text-slate-400 mt-2">
                {new Date(offer.created_date).toLocaleDateString()}
              </p>
            </div>
            {offer.status === 'pending' ? (
              <Clock className="w-5 h-5 text-amber-400" />
            ) : offer.status === 'accepted' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <XCircle className="w-5 h-5 text-slate-400" />
            )}
          </div>

          <div className="space-y-4">
            {vehicle && (
              <div>
                <p className="font-bold text-white text-lg">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </p>
                <p className="text-slate-400">Asking: ${vehicle.asking_price?.toLocaleString()}</p>
              </div>
            )}

            <div className="border-t border-slate-700 pt-4">
              <p className="text-sm font-medium text-slate-400 mb-1">Offer Amount:</p>
              <p className="text-2xl font-bold text-amber-400">
                ${offer.offer_amount?.toLocaleString()}
              </p>
            </div>

            <div className="border-t border-slate-700 pt-4">
              <p className="text-sm font-medium text-slate-400 mb-2">Message:</p>
              <p className="text-slate-300">{offer.message}</p>
            </div>

            {offer.response_message && (
              <div className="border-t border-slate-700 pt-4">
                <p className="text-sm font-medium text-slate-400 mb-2">Response:</p>
                <p className="text-slate-300">{offer.response_message}</p>
              </div>
            )}

            {isSeller && offer.status === 'pending' && (
              selectedOffer?.id === offer.id ? (
                <div className="border-t border-slate-700 pt-4 space-y-4">
                  <div>
                    <Label className="text-slate-300">Counter Offer Amount</Label>
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">$</span>
                      <Input
                        type="number"
                        value={counterOffer}
                        onChange={(e) => setCounterOffer(e.target.value)}
                        placeholder="Enter amount"
                        className="pl-8 bg-slate-900/50 border-slate-600 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-slate-300">Response Message</Label>
                    <Textarea
                      value={responseMessage}
                      onChange={(e) => setResponseMessage(e.target.value)}
                      placeholder="Optional message..."
                      className="mt-1 bg-slate-900/50 border-slate-600 text-white"
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedOffer(null)}
                      className="flex-1 border-slate-600 text-white"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => handleCounterOffer(offer)}
                      disabled={respondToOfferMutation.isPending}
                      className="flex-1 bg-amber-500 hover:bg-amber-600"
                    >
                      Send Counter
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedOffer(offer);
                      setResponseMessage('');
                    }}
                    disabled={respondToOfferMutation.isPending}
                    className="flex-1 border-red-500 text-red-400 hover:bg-red-950"
                    onClickCapture={(e) => {
                      if (e.target.textContent.includes('Decline')) {
                        handleDecline(offer);
                      }
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Decline
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setSelectedOffer(offer)}
                    disabled={respondToOfferMutation.isPending}
                    className="flex-1 border-slate-600 text-white hover:bg-slate-700"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Counter Offer
                  </Button>
                  <Button
                    onClick={() => handleAccept(offer)}
                    disabled={respondToOfferMutation.isPending}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Accept
                  </Button>
                </div>
              )
            )}

            {offer.status === 'accepted' && (
              <Alert className="border-emerald-500 bg-emerald-900/20">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <AlertDescription className="text-emerald-300">
                  Offer accepted! Check Sale Agreements to complete the transaction.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Sale Offers</h1>
          <p className="text-slate-300 text-lg">Manage your buying and selling negotiations</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8 bg-slate-800/50 backdrop-blur shadow-lg">
            <TabsTrigger value="received" className="px-8 data-[state=active]:bg-amber-500 data-[state=active]:text-white">
              Received ({receivedOffers.length})
            </TabsTrigger>
            <TabsTrigger value="sent" className="px-8 data-[state=active]:bg-amber-500 data-[state=active]:text-white">
              Sent ({sentOffers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="received">
            {receivedLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map(i => <Skeleton key={i} className="h-96 bg-slate-800" />)}
              </div>
            ) : receivedOffers.length === 0 ? (
              <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
                <CardContent className="p-16 text-center">
                  <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Offers Received</h3>
                  <p className="text-slate-400">When buyers are interested in your vehicles, offers will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {receivedOffers.map(offer => (
                  <OfferCard key={offer.id} offer={offer} isSeller={true} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sent">
            {sentLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map(i => <Skeleton key={i} className="h-96 bg-slate-800" />)}
              </div>
            ) : sentOffers.length === 0 ? (
              <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
                <CardContent className="p-16 text-center">
                  <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Offers Sent</h3>
                  <p className="text-slate-400">Browse the marketplace and make your first offer</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {sentOffers.map(offer => (
                  <OfferCard key={offer.id} offer={offer} isSeller={false} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}