import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

export default function SaleTransactionsPage() {
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['sale-transactions', user?.email],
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

  const TransactionCard = ({ transaction }) => {
    const [vehicle, setVehicle] = useState(null);
    const isSeller = transaction.seller_email === user?.email;

    React.useEffect(() => {
      const fetchVehicle = async () => {
        const vehicles = await base44.entities.VehicleForSale.filter({ id: transaction.vehicle_id });
        setVehicle(vehicles[0]);
      };
      fetchVehicle();
    }, [transaction]);

    const isComplete = transaction.seller_signed && transaction.buyer_signed;

    return (
      <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-white">
                {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Loading...'}
              </CardTitle>
              <p className="text-slate-400 text-sm mt-1">
                {isSeller ? 'Selling to' : 'Buying from'} {isSeller ? transaction.buyer_name || transaction.buyer_email : transaction.seller_name || transaction.seller_email}
              </p>
            </div>
            <Badge className={isComplete ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}>
              {isComplete ? (
                <>
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Complete
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 mr-1" />
                  Pending
                </>
              )}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-slate-900/50 rounded-lg p-4">
            <p className="text-slate-400 text-sm mb-1">Sale Price</p>
            <p className="text-3xl font-bold text-amber-400">
              ${transaction.sale_price?.toLocaleString()}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-slate-400 text-sm mb-1">Seller Status</p>
              {transaction.seller_signed ? (
                <Badge variant="outline" className="text-emerald-400 border-emerald-400">
                  ✓ Signed
                </Badge>
              ) : (
                <Badge variant="outline" className="text-amber-400 border-amber-400">
                  Pending
                </Badge>
              )}
            </div>
            <div>
              <p className="text-slate-400 text-sm mb-1">Buyer Status</p>
              {transaction.buyer_signed ? (
                <Badge variant="outline" className="text-emerald-400 border-emerald-400">
                  ✓ Signed
                </Badge>
              ) : (
                <Badge variant="outline" className="text-amber-400 border-amber-400">
                  Pending
                </Badge>
              )}
            </div>
          </div>

          {transaction.sale_date && (
            <div>
              <p className="text-slate-400 text-sm mb-1">Scheduled Date</p>
              <p className="text-white">{format(new Date(transaction.sale_date), 'MMMM d, yyyy')}</p>
            </div>
          )}

          {transaction.sale_location && (
            <div>
              <p className="text-slate-400 text-sm mb-1">Meeting Location</p>
              <p className="text-white">{transaction.sale_location}</p>
            </div>
          )}

          <Link to={`${createPageUrl("SaleAgreementDetails")}?id=${transaction.id}`}>
            <Button variant="outline" className="w-full border-slate-600 text-white hover:bg-slate-700">
              <FileText className="w-4 h-4 mr-2" />
              View Agreement Details
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Sale Transactions</h1>
          <p className="text-slate-300 text-lg">Track your ongoing vehicle sales</p>
        </div>

        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-slate-400">Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur shadow-lg">
            <CardContent className="p-16 text-center">
              <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Transactions Yet</h3>
              <p className="text-slate-400">When you accept an offer, it will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {transactions.map((transaction) => (
              <TransactionCard key={transaction.id} transaction={transaction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}