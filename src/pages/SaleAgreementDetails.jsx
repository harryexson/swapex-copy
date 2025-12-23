import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, CheckCircle2, AlertCircle, Download } from "lucide-react";
import { format } from "date-fns";

export default function SaleAgreementDetailsPage() {
  const location = useLocation();
  const agreementId = new URLSearchParams(location.search).get('id');
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [signature, setSignature] = useState('');
  const [error, setError] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: agreement, isLoading } = useQuery({
    queryKey: ['sale-agreement', agreementId],
    queryFn: async () => {
      const agreements = await base44.entities.SaleAgreement.filter({ id: agreementId });
      return agreements[0];
    },
    enabled: !!agreementId,
  });

  const { data: vehicle } = useQuery({
    queryKey: ['agreement-vehicle', agreement?.vehicle_id],
    queryFn: async () => {
      if (!agreement) return null;
      const v = await base44.entities.VehicleForSale.filter({ id: agreement.vehicle_id });
      return v[0];
    },
    enabled: !!agreement,
  });

  const signAgreementMutation = useMutation({
    mutationFn: async () => {
      const isSeller = agreement.seller_email === user.email;
      const updateData = isSeller ? {
        seller_signed: true,
        seller_signed_at: new Date().toISOString(),
        seller_signature: signature
      } : {
        buyer_signed: true,
        buyer_signed_at: new Date().toISOString(),
        buyer_signature: signature
      };
      
      await base44.entities.SaleAgreement.update(agreementId, updateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['sale-agreement']);
      setSignature('');
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const canSign = user && agreement && 
    ((agreement.seller_email === user.email && !agreement.seller_signed) ||
     (agreement.buyer_email === user.email && !agreement.buyer_signed));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-slate-400 text-center">Loading...</p>
        </div>
      </div>
    );
  }

  if (!agreement) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 flex items-center justify-center">
        <p className="text-slate-400">Agreement not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <Link to={createPageUrl("SaleAgreements")}>
          <Button variant="ghost" className="mb-6 text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Agreements
          </Button>
        </Link>

        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-xl mb-6">
          <CardHeader>
            <CardTitle className="text-2xl text-white">Sale Agreement Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {vehicle && (
              <div className="bg-slate-900/50 rounded-xl p-6">
                <h3 className="font-semibold text-lg mb-4 text-white">Vehicle</h3>
                <div className="space-y-2">
                  <p className="font-medium text-white text-xl">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </p>
                  <p className="text-sm text-slate-400">VIN: {vehicle.vin}</p>
                  <p className="text-sm text-slate-400">Mileage: {vehicle.mileage.toLocaleString()}</p>
                  <p className="text-2xl font-bold text-amber-400 mt-4">
                    ${agreement.sale_price?.toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-slate-900/50 rounded-xl p-6">
                <h3 className="font-semibold text-lg mb-4 text-white">Seller</h3>
                <div className="space-y-2">
                  <p className="text-slate-300">{agreement.seller_name}</p>
                  <p className="text-sm text-slate-400">{agreement.seller_email}</p>
                  {agreement.seller_signed && (
                    <div className="flex items-center gap-2 mt-4">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm text-emerald-400">Signed</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-6">
                <h3 className="font-semibold text-lg mb-4 text-white">Buyer</h3>
                <div className="space-y-2">
                  <p className="text-slate-300">{agreement.buyer_name}</p>
                  <p className="text-sm text-slate-400">{agreement.buyer_email}</p>
                  {agreement.buyer_signed && (
                    <div className="flex items-center gap-2 mt-4">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm text-emerald-400">Signed</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {agreement.sale_date && (
              <div>
                <Label className="text-slate-300">Sale Date</Label>
                <p className="text-white font-medium mt-1">
                  {format(new Date(agreement.sale_date), 'MMMM d, yyyy')}
                </p>
              </div>
            )}

            {agreement.sale_location && (
              <div>
                <Label className="text-slate-300">Meeting Location</Label>
                <p className="text-white font-medium mt-1">{agreement.sale_location}</p>
              </div>
            )}

            {canSign && (
              <Card className="border-2 border-amber-500 bg-slate-900/50">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-4 text-white">Sign Agreement</h3>
                  <Alert className="mb-4 bg-slate-800 border-slate-700">
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                    <AlertDescription className="text-slate-300">
                      By signing, you agree to all terms and conditions of this vehicle sale agreement. 
                      This is a legally binding contract.
                    </AlertDescription>
                  </Alert>
                  <div>
                    <Label className="text-slate-300">Type Your Full Name to Sign</Label>
                    <Input
                      value={signature}
                      onChange={(e) => setSignature(e.target.value)}
                      placeholder="Type your full legal name"
                      className="mt-1 mb-4 bg-slate-900/50 border-slate-600 text-white"
                    />
                  </div>
                  <Button
                    onClick={() => signAgreementMutation.mutate()}
                    disabled={!signature || signAgreementMutation.isPending}
                    className="w-full bg-amber-500 hover:bg-amber-600"
                  >
                    {signAgreementMutation.isPending ? 'Signing...' : 'Sign Agreement'}
                  </Button>
                </CardContent>
              </Card>
            )}

            {agreement.seller_signed && agreement.buyer_signed && (
              <Alert className="border-emerald-500 bg-emerald-900/20">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <AlertDescription className="text-emerald-300">
                  <strong>Agreement Fully Executed</strong> - All parties have signed. Documents are ready for download.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3 pt-4 border-t border-slate-700">
              <Button variant="outline" className="flex-1 border-slate-600 text-white hover:bg-slate-700">
                <Download className="w-4 h-4 mr-2" />
                Download Contract
              </Button>
              <Button variant="outline" className="flex-1 border-slate-600 text-white hover:bg-slate-700">
                <Download className="w-4 h-4 mr-2" />
                Download Bill of Sale
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}