import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, CheckCircle2, XCircle, Clock, FileSignature, Ban, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AgreementWizard from "../components/agreements/AgreementWizard";
import { sendNotification } from "@/functions/sendNotification";

export default function OffersPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("received");
  const [showWizard, setShowWizard] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [wizardVehicles, setWizardVehicles] = useState({ vehicle1: null, vehicle2: null });
  const [showCounterDialog, setShowCounterDialog] = useState(false);
  const [counterOffer, setCounterOffer] = useState({ cashAdjustment: '', message: '' });
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [declineMessage, setDeclineMessage] = useState('');
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: receivedOffers = [], isLoading: receivedLoading } = useQuery({
    queryKey: ['received-offers', user?.email],
    queryFn: () => base44.entities.Offer.filter({ offered_to: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  const { data: sentOffers = [], isLoading: sentLoading } = useQuery({
    queryKey: ['sent-offers', user?.email],
    queryFn: () => base44.entities.Offer.filter({ offered_by: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  const respondToOfferMutation = useMutation({
    mutationFn: async ({ offerId, status, message, terms, notifyEmail, notifyData }) => {
      await base44.entities.Offer.update(offerId, {
        status,
        response_message: message,
        responded_at: new Date().toISOString(),
        ...(terms && { terms }),
      });
      
      // Send notification to the other party
      if (notifyEmail && notifyData) {
        try {
          await sendNotification({
            user_email: notifyEmail,
            type: 'offer_status',
            title: notifyData.title,
            message: notifyData.message,
            link: '/Offers',
            related_entity_type: 'Offer',
            related_entity_id: offerId
          });
        } catch (e) {
          console.log('Notification failed:', e);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['received-offers']);
      queryClient.invalidateQueries(['sent-offers']);
      setShowDeclineDialog(false);
      setShowCounterDialog(false);
      setShowCancelDialog(false);
      setSelectedOffer(null);
      setDeclineMessage('');
      setCounterOffer({ cashAdjustment: '', message: '' });
    },
  });

  const createAgreementMutation = useMutation({
    mutationFn: async ({ offerId, agreementData, terms }) => {
      // Create the agreement
      const agreement = await base44.entities.SwapAgreement.create({
        offer_id: offerId,
        vehicle_1_id: agreementData.vehicle_1_id,
        vehicle_2_id: agreementData.vehicle_2_id,
        party_1_email: agreementData.party_1_email,
        party_2_email: agreementData.party_2_email,
        party_1_name: agreementData.party_1_name,
        party_2_name: agreementData.party_2_name,
        party_1_address: `${agreementData.party_1_address}, ${agreementData.party_1_city}, ${agreementData.party_1_state} ${agreementData.party_1_zip}`,
        party_2_address: `${agreementData.party_2_address}, ${agreementData.party_2_city}, ${agreementData.party_2_state} ${agreementData.party_2_zip}`,
        party_1_signed: agreementData.party_1_signature ? true : false,
        party_2_signed: agreementData.party_2_signature ? true : false,
        party_1_signature: agreementData.party_1_signature,
        party_2_signature: agreementData.party_2_signature,
        party_1_signed_at: agreementData.party_1_signature ? new Date().toISOString() : null,
        party_2_signed_at: agreementData.party_2_signature ? new Date().toISOString() : null,
        terms: terms,
        status: 'pending_signatures',
      });

      // Update the offer status to accepted
      await base44.entities.Offer.update(offerId, {
        status: 'accepted',
        terms: terms,
      });

      return agreement;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['received-offers']);
      queryClient.invalidateQueries(['sent-offers']);
      queryClient.invalidateQueries(['my-agreements']); // Invalidate agreements query as well
      setShowWizard(false);
      setSelectedOffer(null);
    },
  });

  const handleAcceptWithWizard = async (offer) => {
    // Fetch vehicles for the wizard
    const [vehicle1, vehicle2] = await Promise.all([
      base44.entities.Vehicle.filter({ id: offer.vehicle_offered_id }).then(v => v[0]),
      base44.entities.Vehicle.filter({ id: offer.vehicle_requested_id }).then(v => v[0]),
    ]);
    
    setWizardVehicles({ vehicle1, vehicle2 });
    setSelectedOffer(offer);
    setShowWizard(true);
  };

  const handleWizardComplete = async (agreementData, terms) => {
    await createAgreementMutation.mutateAsync({
      offerId: selectedOffer.id,
      agreementData,
      terms,
    });
  };

  const handleDecline = async () => {
    if (!selectedOffer) return;
    await respondToOfferMutation.mutateAsync({
      offerId: selectedOffer.id,
      status: 'declined',
      message: declineMessage || 'Thank you for your interest, but I\'m declining this offer.',
      notifyEmail: selectedOffer.offered_by,
      notifyData: {
        title: 'Offer Declined',
        message: `Your swap offer has been declined. ${declineMessage ? 'Message: ' + declineMessage : ''}`,
      }
    });
  };

  const handleCounter = async () => {
    if (!selectedOffer) return;
    const terms = {
      cash_adjustment: parseFloat(counterOffer.cashAdjustment) || 0,
      counter_message: counterOffer.message,
      countered_at: new Date().toISOString(),
    };
    await respondToOfferMutation.mutateAsync({
      offerId: selectedOffer.id,
      status: 'countered',
      message: counterOffer.message,
      terms,
      notifyEmail: selectedOffer.offered_by,
      notifyData: {
        title: 'Counter Offer Received!',
        message: `Your swap offer has been countered. ${counterOffer.cashAdjustment ? 'Cash adjustment requested: $' + counterOffer.cashAdjustment : ''} Check it out!`,
      }
    });
  };

  const handleCancel = async () => {
    if (!selectedOffer) return;
    await respondToOfferMutation.mutateAsync({
      offerId: selectedOffer.id,
      status: 'withdrawn',
      message: 'Offer cancelled by sender.',
      notifyEmail: selectedOffer.offered_to,
      notifyData: {
        title: 'Offer Withdrawn',
        message: 'A swap offer you received has been withdrawn by the sender.',
      }
    });
  };

  const handleAcceptCounter = async (offer) => {
    await respondToOfferMutation.mutateAsync({
      offerId: offer.id,
      status: 'pending',
      message: 'Counter offer accepted, ready to proceed.',
      notifyEmail: offer.offered_to,
      notifyData: {
        title: 'Counter Offer Accepted!',
        message: 'Your counter offer has been accepted! You can now create the swap agreement.',
      }
    });
  };

  const OfferCard = ({ offer, isReceived }) => {
    const [vehicles, setVehicles] = useState({ offered: null, requested: null });

    React.useEffect(() => {
      const fetchVehicles = async () => {
        const [offered, requested] = await Promise.all([
          base44.entities.Vehicle.filter({ id: offer.vehicle_offered_id }),
          base44.entities.Vehicle.filter({ id: offer.vehicle_requested_id }),
        ]);
        setVehicles({ offered: offered[0], requested: requested[0] });
      };
      fetchVehicles();
    }, [offer]);

    const getStatusBadge = () => {
      const statusConfig = {
        pending: { className: 'bg-amber-100 text-amber-800', icon: Clock },
        accepted: { className: 'bg-emerald-100 text-emerald-800', icon: CheckCircle2 },
        declined: { className: 'bg-red-100 text-red-800', icon: XCircle },
        countered: { className: 'bg-blue-100 text-blue-800', icon: RefreshCw },
        withdrawn: { className: 'bg-white/[0.05] text-neutral-200', icon: Ban },
        completed: { className: 'bg-emerald-100 text-emerald-800', icon: CheckCircle2 },
      };
      return statusConfig[offer.status] || statusConfig.pending;
    };

    const statusConfig = getStatusBadge();
    const StatusIcon = statusConfig.icon;

    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <Badge className={statusConfig.className}>
                {offer.status === 'countered' ? 'Counter Offer' : offer.status}
              </Badge>
              <p className="text-sm text-neutral-500 mt-2">
                {new Date(offer.created_date).toLocaleDateString()}
              </p>
            </div>
            <StatusIcon className={`w-5 h-5 ${
              offer.status === 'pending' ? 'text-amber-500' :
              offer.status === 'accepted' ? 'text-emerald-500' :
              offer.status === 'countered' ? 'text-blue-500' :
              offer.status === 'declined' ? 'text-red-500' :
              'text-neutral-500'
            }`} />
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-neutral-400 mb-1">
                {isReceived ? 'They offer:' : 'You offered:'}
              </p>
              {vehicles.offered && (
                <div>
                  <p className="font-bold text-white">
                    {vehicles.offered.year} {vehicles.offered.make} {vehicles.offered.model}
                  </p>
                  {vehicles.offered.estimated_value && (
                    <p className="text-sm text-neutral-400">
                      Estimated value: ${vehicles.offered.estimated_value.toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="text-sm font-medium text-neutral-400 mb-1">
                {isReceived ? 'For your:' : 'For their:'}
              </p>
              {vehicles.requested && (
                <div>
                  <p className="font-bold text-white">
                    {vehicles.requested.year} {vehicles.requested.make} {vehicles.requested.model}
                  </p>
                  {vehicles.requested.estimated_value && (
                    <p className="text-sm text-neutral-400">
                      Estimated value: ${vehicles.requested.estimated_value.toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Counter offer terms display */}
            {offer.status === 'countered' && offer.terms?.cash_adjustment && (
              <div className="border-t border-white/10 pt-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-blue-800 mb-1">Counter Offer Terms:</p>
                  <p className="text-lg font-bold text-blue-900">
                    Cash Adjustment: ${Math.abs(offer.terms.cash_adjustment).toLocaleString()}
                    <span className="text-sm font-normal ml-2">
                      ({offer.terms.cash_adjustment > 0 ? 'You pay' : 'You receive'})
                    </span>
                  </p>
                </div>
              </div>
            )}

            <div className="border-t border-white/10 pt-4">
              <p className="text-sm font-medium text-neutral-400 mb-2">Message:</p>
              <p className="text-neutral-300">{offer.message}</p>
            </div>

            {offer.response_message && (
              <div className="border-t border-white/10 pt-4">
                <p className="text-sm font-medium text-neutral-400 mb-2">Response:</p>
                <p className="text-neutral-300">{offer.response_message}</p>
              </div>
            )}

            {/* Received offer actions */}
            {isReceived && offer.status === 'pending' && (
              <div className="space-y-3 pt-4">
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedOffer(offer);
                      setShowDeclineDialog(true);
                    }}
                    disabled={respondToOfferMutation.isPending}
                    className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Decline
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedOffer(offer);
                      setShowCounterDialog(true);
                    }}
                    disabled={respondToOfferMutation.isPending}
                    className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Counter
                  </Button>
                </div>
                <Button
                  onClick={() => handleAcceptWithWizard(offer)}
                  disabled={createAgreementMutation.isPending}
                  className="w-full bg-emerald-500 hover:bg-emerald-600"
                >
                  <FileSignature className="w-4 h-4 mr-2" />
                  Accept & Create Agreement
                </Button>
              </div>
            )}

            {/* Sent offer actions - can cancel if pending */}
            {!isReceived && offer.status === 'pending' && (
              <div className="pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedOffer(offer);
                    setShowCancelDialog(true);
                  }}
                  disabled={respondToOfferMutation.isPending}
                  className="w-full border-white/15 text-neutral-400 hover:bg-[#08090c]"
                >
                  <Ban className="w-4 h-4 mr-2" />
                  Cancel Offer
                </Button>
              </div>
            )}

            {/* Sent offer with counter - can accept counter */}
            {!isReceived && offer.status === 'countered' && (
              <div className="space-y-3 pt-4">
                <Button
                  onClick={() => handleAcceptCounter(offer)}
                  disabled={respondToOfferMutation.isPending}
                  className="w-full bg-blue-500 hover:bg-blue-600"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Accept Counter Offer
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedOffer(offer);
                    setShowCancelDialog(true);
                  }}
                  disabled={respondToOfferMutation.isPending}
                  className="w-full border-white/15 text-neutral-400 hover:bg-[#08090c]"
                >
                  <Ban className="w-4 h-4 mr-2" />
                  Withdraw Offer
                </Button>
              </div>
            )}

            {offer.status === 'accepted' && (
              <Link to={createPageUrl("Agreements")}>
                <Button variant="outline" className="w-full mt-4">
                  View Agreement
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Swap Offers</h1>
          <p className="text-neutral-400 text-lg">Manage incoming and outgoing swap proposals</p>
        </div>

        {/* Agreement Wizard Dialog */}
        <Dialog open={showWizard} onOpenChange={setShowWizard}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Swap Agreement</DialogTitle>
            </DialogHeader>
            {selectedOffer && wizardVehicles.vehicle1 && wizardVehicles.vehicle2 && (
              <AgreementWizard
                offer={selectedOffer}
                vehicle1={wizardVehicles.vehicle1}
                vehicle2={wizardVehicles.vehicle2}
                currentUser={user}
                onComplete={handleWizardComplete}
                onCancel={() => {
                  setShowWizard(false);
                  setSelectedOffer(null);
                }}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Decline Dialog */}
        <Dialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Decline Offer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-neutral-400">
                Are you sure you want to decline this offer? You can optionally provide a reason.
              </p>
              <div>
                <Label>Message (optional)</Label>
                <Textarea
                  value={declineMessage}
                  onChange={(e) => setDeclineMessage(e.target.value)}
                  placeholder="Thank you for your interest, but..."
                  rows={3}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeclineDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleDecline}
                disabled={respondToOfferMutation.isPending}
                className="bg-red-500 hover:bg-red-600"
              >
                {respondToOfferMutation.isPending ? 'Declining...' : 'Decline Offer'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Counter Offer Dialog */}
        <Dialog open={showCounterDialog} onOpenChange={setShowCounterDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Make a Counter Offer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-neutral-400">
                Propose different terms for this swap. You can request a cash adjustment if the values don't match.
              </p>
              <div>
                <Label>Cash Adjustment (USD)</Label>
                <Input
                  type="number"
                  value={counterOffer.cashAdjustment}
                  onChange={(e) => setCounterOffer({...counterOffer, cashAdjustment: e.target.value})}
                  placeholder="e.g., 2000 (positive = they pay you)"
                  className="mt-1"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Enter a positive number if they should pay you, negative if you'll pay them
                </p>
              </div>
              <div>
                <Label>Message *</Label>
                <Textarea
                  value={counterOffer.message}
                  onChange={(e) => setCounterOffer({...counterOffer, message: e.target.value})}
                  placeholder="Explain your counter offer..."
                  rows={3}
                  className="mt-1"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCounterDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCounter}
                disabled={respondToOfferMutation.isPending || !counterOffer.message}
                className="bg-blue-500 hover:bg-blue-600"
              >
                {respondToOfferMutation.isPending ? 'Sending...' : 'Send Counter Offer'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Cancel Offer Dialog */}
        <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel Offer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-neutral-400">
                Are you sure you want to withdraw this offer? This action cannot be undone.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
                Keep Offer
              </Button>
              <Button 
                onClick={handleCancel}
                disabled={respondToOfferMutation.isPending}
                variant="destructive"
              >
                {respondToOfferMutation.isPending ? 'Cancelling...' : 'Withdraw Offer'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8 bg-white/[0.04] shadow-md">
            <TabsTrigger value="received" className="px-8">
              Received ({receivedOffers.length})
            </TabsTrigger>
            <TabsTrigger value="sent" className="px-8">
              Sent ({sentOffers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="received">
            {receivedLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map(i => <Skeleton key={i} className="h-96" />)}
              </div>
            ) : receivedOffers.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <FileText className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Offers Received</h3>
                  <p className="text-neutral-400">When someone is interested in your vehicles, offers will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {receivedOffers.map(offer => (
                  <OfferCard key={offer.id} offer={offer} isReceived={true} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sent">
            {sentLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map(i => <Skeleton key={i} className="h-96" />)}
              </div>
            ) : sentOffers.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <FileText className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Offers Sent</h3>
                  <p className="text-neutral-400">Browse vehicles and make your first swap offer</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {sentOffers.map(offer => (
                  <OfferCard key={offer.id} offer={offer} isReceived={false} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}