
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
// Kept for other potential uses, though signing input removed
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, CheckCircle2, AlertCircle, Download, Star, FileSignature } from "lucide-react";
import { format } from "date-fns";
import ReviewForm from "../components/reviews/ReviewForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import SignaturePad from "../components/agreements/SignaturePad";
import { Checkbox } from "@/components/ui/checkbox";

export default function AgreementDetailsPage() {
  const location = useLocation();
  const agreementId = new URLSearchParams(location.search).get('id');
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showSignDialog, setShowSignDialog] = useState(false);
  const [signature, setSignature] = useState(''); // Keep signature state, but it's set by SignaturePad
  const [acknowledgments, setAcknowledgments] = useState({
    as_is: false,
    title_transfer: false,
    liability: false,
    inspection: false,
  });

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: agreement, isLoading } = useQuery({
    queryKey: ['agreement', agreementId],
    queryFn: async () => {
      const agreements = await base44.entities.SwapAgreement.filter({ id: agreementId });
      return agreements[0];
    },
    enabled: !!agreementId,
  });

  const { data: vehicles } = useQuery({
    queryKey: ['agreement-vehicles', agreement?.vehicle_1_id, agreement?.vehicle_2_id],
    queryFn: async () => {
      if (!agreement) return null;
      const v1 = await base44.entities.Vehicle.filter({ id: agreement.vehicle_1_id });
      const v2 = await base44.entities.Vehicle.filter({ id: agreement.vehicle_2_id });
      return { vehicle1: v1[0], vehicle2: v2[0] };
    },
    enabled: !!agreement,
  });

  // Check if user has already reviewed
  const { data: existingReview } = useQuery({
    queryKey: ['my-review', agreementId, user?.email],
    queryFn: async () => {
      if (!user?.email || !agreement) return null;
      const reviews = await base44.entities.Review.filter({
        reviewer_email: user.email,
        agreement_id: agreementId,
      });
      return reviews[0] || null;
    },
    enabled: !!user?.email && !!agreement && agreement.completed,
  });

  const signAgreementMutation = useMutation({
    mutationFn: async () => {
      const isParty1 = agreement.party_1_email === user.email;
      const updateData = isParty1 ? {
        party_1_signed: true,
        party_1_signed_at: new Date().toISOString(),
        party_1_signature: signature
      } : {
        party_2_signed: true,
        party_2_signed_at: new Date().toISOString(),
        party_2_signature: signature
      };
      
      await base44.entities.SwapAgreement.update(agreementId, updateData);
      
      // Check if both parties have now signed
      // This logic should ideally be based on the *updated* agreement status,
      // but since we're updating and then immediately checking, it's fine for client-side display.
      // For backend, a server-side trigger would be more robust.
      const bothSigned = (isParty1 && agreement.party_2_signed) || (!isParty1 && agreement.party_1_signed);
      
      if (bothSigned) {
        // Generate documents (in real implementation, call backend function)
        await generateDocuments();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['agreement']);
      setSignature('');
      setShowSignDialog(false); // Close the dialog on successful sign
      setAcknowledgments({ // Reset acknowledgments
        as_is: false,
        title_transfer: false,
        liability: false,
        inspection: false,
      });
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (reviewData) => {
      const counterpartyEmail = agreement.party_1_email === user.email 
        ? agreement.party_2_email 
        : agreement.party_1_email;

      await base44.entities.Review.create({
        reviewer_email: user.email,
        reviewed_user_email: counterpartyEmail,
        transaction_type: 'swap',
        agreement_id: agreementId,
        ...reviewData,
        verified_transaction: true,
      });

      // Update user's trading stats
      const counterparty = await base44.entities.User.filter({ email: counterpartyEmail });
      if (counterparty[0]) {
        const reviews = await base44.entities.Review.filter({ reviewed_user_email: counterpartyEmail });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        
        await base44.asServiceRole.entities.User.update(counterparty[0].id, {
          trading_stats: {
            ...counterparty[0].trading_stats,
            rating: avgRating,
            reviews_count: reviews.length,
          }
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-review']);
      setShowReviewDialog(false);
    },
  });

  const generateDocuments = async () => {
    // In a real implementation, this would call a backend function to generate PDFs
    // For now, we'll just create placeholder text documents
    const contractText = generateContractText();
    const billOfSaleText = generateBillOfSaleText();
    
    // These would be actual PDF generation calls in production
    console.log('Contract:', contractText);
    console.log('Bill of Sale:', billOfSaleText);
  };

  const generateContractText = () => {
    if (!agreement || !vehicles) return '';
    
    return `
VEHICLE SWAP AGREEMENT

This Vehicle Swap Agreement ("Agreement") is entered into on ${format(new Date(), 'MMMM d, yyyy')}, by and between:

PARTY 1: ${agreement.party_1_name}
Address: ${agreement.party_1_address}
Email: ${agreement.party_1_email}

PARTY 2: ${agreement.party_2_name}
Address: ${agreement.party_2_address}
Email: ${agreement.party_2_email}

WHEREAS, Party 1 is the lawful owner of:
${vehicles.vehicle1.year} ${vehicles.vehicle1.make} ${vehicles.vehicle1.model}
VIN: ${vehicles.vehicle1.vin}
Estimated Value: $${agreement.terms?.vehicle_1_value?.toLocaleString()}

WHEREAS, Party 2 is the lawful owner of:
${vehicles.vehicle2.year} ${vehicles.vehicle2.make} ${vehicles.vehicle2.model}
VIN: ${vehicles.vehicle2.vin}
Estimated Value: $${agreement.terms?.vehicle_2_value?.toLocaleString()}

NOW, THEREFORE, in consideration of the mutual covenants and agreements herein contained, the parties agree as follows:

1. EXCHANGE OF VEHICLES
The parties agree to exchange ownership of the above-described vehicles.

2. CASH ADJUSTMENT
${agreement.terms?.cash_adjustment ? 
  `${agreement.terms.cash_payer === 'offerer' ? 'Party 1' : 'Party 2'} shall pay $${agreement.terms.cash_adjustment.toLocaleString()} to the other party.` :
  'No cash adjustment required for this exchange.'}

3. CONDITION AND REPRESENTATIONS
Each party represents and warrants that:
- They are the legal owner of their respective vehicle
- The vehicle is free and clear of all liens and encumbrances
- All disclosures provided are true and accurate
- The vehicle is in the condition as described

4. SWAP LOCATION AND DATE
Location: ${agreement.terms?.swap_location || 'To be determined'}
Date: ${agreement.terms?.swap_date ? format(new Date(agreement.terms.swap_date), 'MMMM d, yyyy') : 'To be determined'}

5. AS-IS CONDITION
Both vehicles are being exchanged in "AS-IS" condition. Each party acknowledges they have had the opportunity to inspect the other vehicle.

6. INDEMNIFICATION
Each party agrees to indemnify and hold harmless the other party from any claims arising from their vehicle after the date of exchange.

SIGNATURES:

Party 1: ${agreement.party_1_signature ? '[Digitally Signed]' : '____________________'}
Date: ${agreement.party_1_signed_at ? format(new Date(agreement.party_1_signed_at), 'MMMM d, yyyy') : '____________________'}

Party 2: ${agreement.party_2_signature ? '[Digitally Signed]' : '____________________'}
Date: ${agreement.party_2_signed_at ? format(new Date(agreement.party_2_signed_at), 'MMMM d, yyyy') : '____________________'}

Witness: ${agreement.witness_signature || '____________________'}
Name: ${agreement.witness_name || '____________________'}
`;
  };

  const generateBillOfSaleText = () => {
    if (!agreement || !vehicles) return '';
    
    return `
BILL OF SALE FOR MOTOR VEHICLE

VEHICLE 1 - SOLD BY PARTY 1 TO PARTY 2:
Make: ${vehicles.vehicle1.make}
Model: ${vehicles.vehicle1.model}
Year: ${vehicles.vehicle1.year}
VIN: ${vehicles.vehicle1.vin}
Mileage: ${vehicles.vehicle1.mileage}
Agreed Value: $${agreement.terms?.vehicle_1_value?.toLocaleString()}

SELLER (Party 1):
Name: ${agreement.party_1_name}
Address: ${agreement.party_1_address}

BUYER (Party 2):
Name: ${agreement.party_2_name}
Address: ${agreement.party_2_address}

---

VEHICLE 2 - SOLD BY PARTY 2 TO PARTY 1:
Make: ${vehicles.vehicle2.make}
Model: ${vehicles.vehicle2.model}
Year: ${vehicles.vehicle2.year}
VIN: ${vehicles.vehicle2.vin}
Mileage: ${vehicles.vehicle2.mileage}
Agreed Value: $${agreement.terms?.vehicle_2_value?.toLocaleString()}

SELLER (Party 2):
Name: ${agreement.party_2_name}
Address: ${agreement.party_2_address}

BUYER (Party 1):
Name: ${agreement.party_1_name}
Address: ${agreement.party_1_address}

---

TERMS OF SALE:
This is an exchange transaction with ${agreement.terms?.cash_adjustment ? 
  `a cash adjustment of $${agreement.terms.cash_adjustment.toLocaleString()} paid by ${agreement.terms.cash_payer === 'offerer' ? 'Party 1' : 'Party 2'}` :
  'no cash adjustment'}.

Each vehicle is sold "AS-IS, WHERE-IS" with no warranties expressed or implied.

Date: ${format(new Date(), 'MMMM d, yyyy')}

Signatures:
Party 1: ${agreement.party_1_signature ? '[Digitally Signed]' : '____________________'}
Party 2: ${agreement.party_2_signature ? '[Digitally Signed]' : '____________________'}
`;
  };

  const canSign = user && agreement && 
    ((agreement.party_1_email === user.email && !agreement.party_1_signed) ||
     (agreement.party_2_email === user.email && !agreement.party_2_signed));

  const allAcknowledged = Object.values(acknowledgments).every(v => v === true);

  const canReview = user && agreement && agreement.completed && !existingReview;
  const counterpartyName = agreement?.party_1_email === user?.email 
    ? agreement.party_2_name 
    : agreement?.party_1_name;

  if (isLoading) {
    return <div className="min-h-screen bg-[#08090c] p-8">Loading...</div>;
  }

  if (!agreement) {
    return (
      <div className="min-h-screen bg-[#08090c] p-8 flex items-center justify-center">
        <p className="text-neutral-500">Agreement not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-4xl mx-auto">
        <Link to={createPageUrl("Agreements")}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Agreements
          </Button>
        </Link>

        <Card className="border-none shadow-xl mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">Swap Agreement Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {vehicles && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#08090c] p-6 rounded-xl">
                  <h3 className="font-semibold text-lg mb-4">Vehicle 1</h3>
                  <div className="space-y-2">
                    <p className="font-medium text-white">
                      {vehicles.vehicle1.year} {vehicles.vehicle1.make} {vehicles.vehicle1.model}
                    </p>
                    <p className="text-sm text-neutral-400">VIN: {vehicles.vehicle1.vin}</p>
                    <p className="text-sm text-neutral-400">Mileage: {vehicles.vehicle1.mileage.toLocaleString()}</p>
                    <p className="text-lg font-bold text-white mt-4">
                      ${agreement.terms?.vehicle_1_value?.toLocaleString()}
                    </p>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm font-medium text-neutral-300">Owner: {agreement.party_1_name}</p>
                    {agreement.party_1_signed && (
                      <div className="flex items-center gap-2 mt-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm text-emerald-700">Signed Digitally</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-[#08090c] p-6 rounded-xl">
                  <h3 className="font-semibold text-lg mb-4">Vehicle 2</h3>
                  <div className="space-y-2">
                    <p className="font-medium text-white">
                      {vehicles.vehicle2.year} {vehicles.vehicle2.make} {vehicles.vehicle2.model}
                    </p>
                    <p className="text-sm text-neutral-400">VIN: {vehicles.vehicle2.vin}</p>
                    <p className="text-sm text-neutral-400">Mileage: {vehicles.vehicle2.mileage.toLocaleString()}</p>
                    <p className="text-lg font-bold text-white mt-4">
                      ${agreement.terms?.vehicle_2_value?.toLocaleString()}
                    </p>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm font-medium text-neutral-300">Owner: {agreement.party_2_name}</p>
                    {agreement.party_2_signed && (
                      <div className="flex items-center gap-2 mt-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm text-emerald-700">Signed Digitally</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {agreement.terms?.cash_adjustment && agreement.terms.cash_adjustment > 0 && (
              <Alert className="border-amber-400/20 bg-amber-400/10">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong>Cash Adjustment:</strong> ${agreement.terms.cash_adjustment.toLocaleString()} 
                  to be paid by {agreement.terms.cash_payer === 'offerer' ? agreement.party_1_name : agreement.party_2_name}
                </AlertDescription>
              </Alert>
            )}

            {agreement.terms?.swap_date && (
              <div>
                <Label>Swap Date</Label>
                <p className="text-white font-medium mt-1">
                  {format(new Date(agreement.terms.swap_date), 'MMMM d, yyyy')}
                </p>
              </div>
            )}

            {agreement.terms?.swap_location && (
              <div>
                <Label>Swap Location</Label>
                <p className="text-white font-medium mt-1">{agreement.terms.swap_location}</p>
              </div>
            )}

            {canSign && (
              <Dialog open={showSignDialog} onOpenChange={setShowSignDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-amber-500 hover:bg-amber-600 py-6">
                    <FileSignature className="w-5 h-5 mr-2" />
                    Sign Agreement Digitally
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Sign Swap Agreement</DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-6">
                    <Alert>
                      <AlertCircle className="w-4 h-4" />
                      <AlertDescription>
                        By signing, you agree to all terms and conditions of this vehicle swap agreement. 
                        This is a legally binding contract.
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-3">
                      <h3 className="font-semibold text-white">Required Acknowledgments</h3>
                      
                      <label htmlFor="acknowledgment-as-is" className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-[#08090c]">
                        <Checkbox
                          id="acknowledgment-as-is"
                          checked={acknowledgments.as_is}
                          onCheckedChange={(checked) => setAcknowledgments(prev => ({ ...prev, as_is: checked }))}
                        />
                        <div>
                          <p className="font-medium text-sm">AS-IS Condition</p>
                          <p className="text-xs text-neutral-400">
                            I acknowledge that both vehicles are exchanged in "AS-IS" condition with no warranties.
                          </p>
                        </div>
                      </label>

                      <label htmlFor="acknowledgment-title-transfer" className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-[#08090c]">
                        <Checkbox
                          id="acknowledgment-title-transfer"
                          checked={acknowledgments.title_transfer}
                          onCheckedChange={(checked) => setAcknowledgments(prev => ({ ...prev, title_transfer: checked }))}
                        />
                        <div>
                          <p className="font-medium text-sm">Title Transfer</p>
                          <p className="text-xs text-neutral-400">
                            I acknowledge my responsibility to properly transfer the vehicle title according to state law.
                          </p>
                        </div>
                      </label>

                      <label htmlFor="acknowledgment-liability" className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-[#08090c]">
                        <Checkbox
                          id="acknowledgment-liability"
                          checked={acknowledgments.liability}
                          onCheckedChange={(checked) => setAcknowledgments(prev => ({ ...prev, liability: checked }))}
                        />
                        <div>
                          <p className="font-medium text-sm">Liability</p>
                          <p className="text-xs text-neutral-400">
                            I agree to indemnify and hold harmless the other party from any claims arising after the swap date.
                          </p>
                        </div>
                      </label>

                      <label htmlFor="acknowledgment-inspection" className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-[#08090c]">
                        <Checkbox
                          id="acknowledgment-inspection"
                          checked={acknowledgments.inspection}
                          onCheckedChange={(checked) => setAcknowledgments(prev => ({ ...prev, inspection: checked }))}
                        />
                        <div>
                          <p className="font-medium text-sm">Inspection Opportunity</p>
                          <p className="text-xs text-neutral-400">
                            I acknowledge that I had the opportunity to inspect the other vehicle before signing this agreement.
                          </p>
                        </div>
                      </label>
                    </div>

                    <div>
                      <h3 className="font-semibold text-white mb-3">Your Digital Signature</h3>
                      <SignaturePad
                        onSave={setSignature}
                        existingSignature={signature}
                      />
                    </div>

                    <div className="flex gap-3 pt-4 border-t">
                      <Button
                        variant="outline"
                        onClick={() => setShowSignDialog(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() => signAgreementMutation.mutate()}
                        disabled={!allAcknowledged || !signature || signAgreementMutation.isPending}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                      >
                        {signAgreementMutation.isPending ? 'Signing...' : 'Sign Agreement'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {agreement.party_1_signed && agreement.party_2_signed && (
              <Alert className="border-emerald-200 bg-emerald-50">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <AlertDescription className="text-emerald-800">
                  <strong>Agreement Fully Executed</strong> - All parties have signed digitally. Documents are ready for download.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3 pt-4 border-t">
              <Button variant="outline" className="flex-1" onClick={() => {
                const text = generateContractText();
                const blob = new Blob([text], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `swap-agreement-${agreementId}.txt`;
                a.click();
              }}>
                <Download className="w-4 h-4 mr-2" />
                Download Contract
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => {
                const text = generateBillOfSaleText();
                const blob = new Blob([text], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `bill-of-sale-${agreementId}.txt`;
                a.click();
              }}>
                <Download className="w-4 h-4 mr-2" />
                Download Bill of Sale
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Review Section */}
        {agreement.completed && (
          <Card className="border-none shadow-xl mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" />
                Transaction Review
              </CardTitle>
            </CardHeader>
            <CardContent>
              {existingReview ? (
                <Alert className="border-emerald-200 bg-emerald-50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <AlertDescription className="text-emerald-800">
                    You've already reviewed this transaction. Thank you for your feedback!
                  </AlertDescription>
                </Alert>
              ) : canReview ? (
                <div>
                  <p className="text-neutral-400 mb-4">
                    Help build trust in our community by reviewing your experience with {counterpartyName}
                  </p>
                  <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
                    <DialogTrigger asChild>
                      <Button className="bg-amber-500 hover:bg-amber-600">
                        <Star className="w-4 h-4 mr-2" />
                        Write a Review
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Review Your Experience</DialogTitle>
                      </DialogHeader>
                      <ReviewForm
                        onSubmit={(data) => submitReviewMutation.mutate(data)}
                        reviewedUserName={counterpartyName}
                        transactionType="swap"
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              ) : (
                <p className="text-neutral-400">
                  Reviews can be submitted after the swap is completed.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
