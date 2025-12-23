import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, DollarSign, Clock } from "lucide-react";

export default function SaleNegotiationsPage() {
  const [user, setUser] = useState(null);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [counterAmount, setCounterAmount] = useState('');
  const [message, setMessage] = useState('');
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: activeNegotiations = [], isLoading } = useQuery({
    queryKey: ['active-negotiations', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const sent = await base44.entities.SaleOffer.filter({ 
        offered_by: user.email, 
        status: 'pending' 
      });
      const received = await base44.entities.SaleOffer.filter({ 
        seller_email: user.email, 
        status: 'pending' 
      });
      return [...sent, ...received].sort((a, b) => 
        new Date(b.created_date).getTime() - new Date(a.created_date).getTime()
      );
    },
    enabled: !!user?.email,
  });

  const updateOfferMutation = useMutation({
    mutationFn: async ({ offerId, updates }) => {
      await base44.entities.SaleOffer.update(offerId, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['active-negotiations']);
      setSelectedOffer(null);
      setCounterAmount('');
      setMessage('');
    },
  });

  const handleCounterOffer = async (offer) => {
    const amount = parseFloat(counterAmount);
    if (!amount || !message) {
      alert('Please enter counter offer amount and message');
      return;
    }

    await updateOfferMutation.mutateAsync({
      offerId: offer.id,
      updates: {
        offer_amount: amount,
        response_message: message,
        responded_at: new Date().toISOString(),
      },
    });
  };

  const NegotiationCard = ({ offer }) => {
    const [vehicle, setVehicle] = useState(null);
    const isSeller = offer.seller_email === user?.email;

    React.useEffect(() => {
      const fetchVehicle = async () => {
        const vehicles = await base44.entities.VehicleForSale.filter({ id: offer.vehicle_id });
        setVehicle(vehicles[0]);
      };
      fetchVehicle();
    }, [offer]);

    return (
      <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-white">
                {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Loading...'}
              </CardTitle>
              <p className="text-slate-400 text-sm mt-1">
                {isSeller ? 'Offer from buyer' : 'Your offer'}
              </p>
            </div>
            <Badge className="bg-amber-500 text-white">
              <Clock className="w-3 h-3 mr-1" />
              Pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm mb-1">Current Offer</p>
            <p className="text-3xl font-bold text-amber-400">
              ${offer.offer_amount?.toLocaleString()}
            </p>
            {vehicle?.asking_price && (
              <p className="text-slate-500 text-sm mt-1">
                Asking: ${vehicle.asking_price.toLocaleString()}
              </p>
            )}
          </div>

          {offer.message && (
            <div>
              <p className="text-slate-400 text-sm mb-2">Message:</p>
              <p className="text-slate-300">{offer.message}</p>
            </div>
          )}

          {offer.response_message && (
            <div>
              <p className="text-slate-400 text-sm mb-2">Response:</p>
              <p className="text-slate-300">{offer.response_message}</p>
            </div>
          )}

          {isSeller && selectedOffer?.id === offer.id ? (
            <div className="space-y-4 pt-4 border-t border-slate-700">
              <div>
                <Label className="text-slate-300">Counter Offer Amount</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">$</span>
                  <Input
                    type="number"
                    value={counterAmount}
                    onChange={(e) => setCounterAmount(e.target.value)}
                    className="pl-8 bg-slate-900/50 border-slate-600 text-white"
                  />
                </div>
              </div>
              <div>
                <Label className="text-slate-300">Message</Label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="mt-1 bg-slate-900/50 border-slate-600 text-white"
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
                  disabled={updateOfferMutation.isPending}
                  className="flex-1 bg-amber-500 hover:bg-amber-600"
                >
                  Send Counter
                </Button>
              </div>
            </div>
          ) : isSeller ? (
            <Button
              variant="outline"
              onClick={() => setSelectedOffer(offer)}
              className="w-full border-slate-600 text-white hover:bg-slate-700"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Make Counter Offer
            </Button>
          ) : (
            <p className="text-slate-400 text-sm text-center py-4">
              Waiting for seller's response...
            </p>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Active Negotiations</h1>
          <p className="text-slate-300 text-lg">Manage your ongoing price discussions</p>
        </div>

        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-slate-400">Loading negotiations...</p>
          </div>
        ) : activeNegotiations.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
            <CardContent className="p-16 text-center">
              <MessageSquare className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Active Negotiations</h3>
              <p className="text-slate-400">Make an offer on a vehicle to start negotiating</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {activeNegotiations.map((offer) => (
              <NegotiationCard key={offer.id} offer={offer} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}