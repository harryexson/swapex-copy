import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

export default function AgreementsPage() {
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: agreements = [], isLoading } = useQuery({
    queryKey: ['my-agreements', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const party1 = await base44.entities.SwapAgreement.filter({ party_1_email: user.email });
      const party2 = await base44.entities.SwapAgreement.filter({ party_2_email: user.email });
      return [...party1, ...party2].sort((a, b) => 
        new Date(b.created_date).getTime() - new Date(a.created_date).getTime()
      );
    },
    enabled: !!user?.email,
  });

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Swap Agreements</h1>
          <p className="text-slate-600 text-lg">View and manage your vehicle swap contracts and bills of sale</p>
        </div>

        {agreements.length === 0 ? (
          <Card className="border-none shadow-lg">
            <CardContent className="p-16 text-center">
              <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">No Agreements Yet</h3>
              <p className="text-slate-600 mb-6">
                Once you accept a swap offer, legal agreements will be generated here
              </p>
              <Link to={createPageUrl("Browse")}>
                <Button className="bg-amber-500 hover:bg-amber-600">
                  Browse Vehicles
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {agreements.map((agreement) => (
              <Card key={agreement.id} className="border-none shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl mb-2">
                        Swap Agreement #{agreement.id.slice(0, 8)}
                      </CardTitle>
                      <p className="text-sm text-slate-500">
                        Created {format(new Date(agreement.created_date), 'MMMM d, yyyy')}
                      </p>
                    </div>
                    <Badge className={
                      agreement.completed ? 'bg-emerald-100 text-emerald-800' :
                      agreement.party_1_signed && agreement.party_2_signed ? 'bg-blue-100 text-blue-800' :
                      'bg-amber-100 text-amber-800'
                    }>
                      {agreement.completed ? 'Completed' :
                       agreement.party_1_signed && agreement.party_2_signed ? 'Signed' :
                       'Pending Signatures'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Party 1</h4>
                      <p className="text-slate-700">{agreement.party_1_name}</p>
                      <p className="text-sm text-slate-500">{agreement.party_1_email}</p>
                      {agreement.party_1_signed && (
                        <Badge variant="outline" className="mt-2 text-emerald-700 border-emerald-200">
                          Signed {format(new Date(agreement.party_1_signed_at), 'MMM d, yyyy')}
                        </Badge>
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Party 2</h4>
                      <p className="text-slate-700">{agreement.party_2_name}</p>
                      <p className="text-sm text-slate-500">{agreement.party_2_email}</p>
                      {agreement.party_2_signed && (
                        <Badge variant="outline" className="mt-2 text-emerald-700 border-emerald-200">
                          Signed {format(new Date(agreement.party_2_signed_at), 'MMM d, yyyy')}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t">
                    <Link to={`${createPageUrl("AgreementDetails")}?id=${agreement.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </Link>
                    {agreement.contract_pdf_url && (
                      <Button variant="outline" asChild>
                        <a href={agreement.contract_pdf_url} target="_blank" rel="noopener noreferrer">
                          <Download className="w-4 h-4 mr-2" />
                          Contract
                        </a>
                      </Button>
                    )}
                    {agreement.bill_of_sale_pdf_url && (
                      <Button variant="outline" asChild>
                        <a href={agreement.bill_of_sale_pdf_url} target="_blank" rel="noopener noreferrer">
                          <Download className="w-4 h-4 mr-2" />
                          Bill of Sale
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}