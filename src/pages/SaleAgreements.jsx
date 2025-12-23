import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

export default function SaleAgreementsPage() {
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: agreements = [], isLoading } = useQuery({
    queryKey: ['my-sale-agreements', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const asSeller = await base44.entities.SaleAgreement.filter({ seller_email: user.email });
      const asBuyer = await base44.entities.SaleAgreement.filter({ buyer_email: user.email });
      return [...asSeller, ...asBuyer].sort((a, b) => 
        new Date(b.created_date).getTime() - new Date(a.created_date).getTime()
      );
    },
    enabled: !!user?.email,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Sale Agreements</h1>
          <p className="text-slate-300 text-lg">View and manage your vehicle sale contracts</p>
        </div>

        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-slate-400">Loading agreements...</p>
          </div>
        ) : agreements.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
            <CardContent className="p-16 text-center">
              <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Agreements Yet</h3>
              <p className="text-slate-400 mb-6">
                Once you accept a sale offer, legal agreements will be generated here
              </p>
              <Link to={createPageUrl("MarketplaceBrowse")}>
                <Button className="bg-amber-500 hover:bg-amber-600">
                  Browse Marketplace
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {agreements.map((agreement) => {
              const isSeller = agreement.seller_email === user?.email;
              const isComplete = agreement.seller_signed && agreement.buyer_signed;
              
              return (
                <Card key={agreement.id} className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl text-white mb-2">
                          Sale Agreement #{agreement.id.slice(0, 8)}
                        </CardTitle>
                        <p className="text-sm text-slate-400">
                          Created {format(new Date(agreement.created_date), 'MMMM d, yyyy')}
                        </p>
                      </div>
                      <Badge className={
                        agreement.completed ? 'bg-emerald-500 text-white' :
                        isComplete ? 'bg-blue-500 text-white' :
                        'bg-amber-500 text-white'
                      }>
                        {agreement.completed ? 'Completed' :
                         isComplete ? 'Signed' :
                         'Pending Signatures'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-white mb-2">Seller</h4>
                        <p className="text-slate-300">{agreement.seller_name}</p>
                        <p className="text-sm text-slate-400">{agreement.seller_email}</p>
                        {agreement.seller_signed && (
                          <Badge variant="outline" className="mt-2 text-emerald-400 border-emerald-400">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Signed {format(new Date(agreement.seller_signed_at), 'MMM d, yyyy')}
                          </Badge>
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-white mb-2">Buyer</h4>
                        <p className="text-slate-300">{agreement.buyer_name}</p>
                        <p className="text-sm text-slate-400">{agreement.buyer_email}</p>
                        {agreement.buyer_signed && (
                          <Badge variant="outline" className="mt-2 text-emerald-400 border-emerald-400">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Signed {format(new Date(agreement.buyer_signed_at), 'MMM d, yyyy')}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-900/50 rounded-lg p-4">
                      <p className="text-slate-400 text-sm mb-1">Sale Price</p>
                      <p className="text-3xl font-bold text-amber-400">
                        ${agreement.sale_price?.toLocaleString()}
                      </p>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-slate-700">
                      <Link to={`${createPageUrl("SaleAgreementDetails")}?id=${agreement.id}`} className="flex-1">
                        <Button variant="outline" className="w-full border-slate-600 text-white hover:bg-slate-700">
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </Link>
                      {agreement.contract_pdf_url && (
                        <Button variant="outline" asChild className="border-slate-600 text-white hover:bg-slate-700">
                          <a href={agreement.contract_pdf_url} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4 mr-2" />
                            Contract
                          </a>
                        </Button>
                      )}
                      {agreement.bill_of_sale_pdf_url && (
                        <Button variant="outline" asChild className="border-slate-600 text-white hover:bg-slate-700">
                          <a href={agreement.bill_of_sale_pdf_url} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4 mr-2" />
                            Bill of Sale
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}