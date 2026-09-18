import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeftRight, ShoppingCart, DollarSign, Calendar, Star, Car } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function TransactionHistory({ 
  tradingHistory = [], 
  swapAgreements = [], 
  saleAgreements = [],
  isLoading 
}) {
  // Combine and categorize transactions
  const swaps = tradingHistory.filter(t => t.transaction_type === 'swap');
  const sales = tradingHistory.filter(t => t.transaction_type === 'sale');
  const purchases = tradingHistory.filter(t => t.transaction_type === 'purchase');

  const TransactionCard = ({ transaction }) => {
    const typeConfig = {
      swap: { icon: ArrowLeftRight, color: 'bg-blue-100 text-blue-800', label: 'Swap' },
      sale: { icon: DollarSign, color: 'bg-emerald-100 text-emerald-800', label: 'Sale' },
      purchase: { icon: ShoppingCart, color: 'bg-purple-100 text-purple-800', label: 'Purchase' },
    };
    const config = typeConfig[transaction.transaction_type] || typeConfig.swap;
    const Icon = config.icon;

    return (
      <Card className="border shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${config.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <Badge className={config.color}>{config.label}</Badge>
                <p className="text-sm text-slate-500 mt-1">
                  <Calendar className="w-3 h-3 inline mr-1" />
                  {new Date(transaction.completed_date).toLocaleDateString()}
                </p>
              </div>
            </div>
            {transaction.rating_received && (
              <div className="flex items-center gap-1 text-[#26C090]">
                <Star className="w-4 h-4 fill-[#26C090]" />
                <span className="font-bold">{transaction.rating_received.toFixed(1)}</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {transaction.vehicle_given && (
              <div className="flex items-center gap-2 text-sm">
                <Car className="w-4 h-4 text-slate-400" />
                <span className="text-slate-600">Gave:</span>
                <span className="font-medium text-slate-900">
                  {transaction.vehicle_given.year} {transaction.vehicle_given.make} {transaction.vehicle_given.model}
                </span>
              </div>
            )}
            {transaction.vehicle_received && (
              <div className="flex items-center gap-2 text-sm">
                <Car className="w-4 h-4 text-slate-400" />
                <span className="text-slate-600">Received:</span>
                <span className="font-medium text-slate-900">
                  {transaction.vehicle_received.year} {transaction.vehicle_received.make} {transaction.vehicle_received.model}
                </span>
              </div>
            )}
            {transaction.transaction_amount !== undefined && transaction.transaction_amount !== 0 && (
              <p className={`text-sm font-bold ${transaction.transaction_amount > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {transaction.transaction_amount > 0 ? '+' : ''}${Math.abs(transaction.transaction_amount).toLocaleString()}
              </p>
            )}
          </div>

          {transaction.review_received && (
            <div className="mt-3 p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 mb-1">Review:</p>
              <p className="text-sm text-slate-700 italic">"{transaction.review_received}"</p>
            </div>
          )}

          {transaction.counterparty_email && (
            <p className="text-xs text-slate-400 mt-3">
              With: {transaction.counterparty_email}
            </p>
          )}
        </CardContent>
      </Card>
    );
  };

  const EmptyState = ({ type }) => (
    <div className="text-center py-12">
      <Car className="w-12 h-12 text-slate-300 mx-auto mb-3" />
      <p className="text-slate-500">No {type} yet</p>
    </div>
  );

  if (isLoading) {
    return (
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
        </CardContent>
      </Card>
    );
  }

  const allTransactions = [...tradingHistory].sort((a, b) => 
    new Date(b.completed_date) - new Date(a.completed_date)
  );

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Transaction History</CardTitle>
          <div className="flex gap-2">
            <Badge variant="outline">{swaps.length} Swaps</Badge>
            <Badge variant="outline">{sales.length} Sales</Badge>
            <Badge variant="outline">{purchases.length} Purchases</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all">
          <TabsList className="mb-6">
            <TabsTrigger value="all">All ({allTransactions.length})</TabsTrigger>
            <TabsTrigger value="swaps">Swaps ({swaps.length})</TabsTrigger>
            <TabsTrigger value="sales">Sales ({sales.length})</TabsTrigger>
            <TabsTrigger value="purchases">Purchases ({purchases.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            {allTransactions.length === 0 ? (
              <EmptyState type="transactions" />
            ) : (
              <div className="space-y-4">
                {allTransactions.map(t => <TransactionCard key={t.id} transaction={t} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="swaps">
            {swaps.length === 0 ? (
              <EmptyState type="swaps" />
            ) : (
              <div className="space-y-4">
                {swaps.map(t => <TransactionCard key={t.id} transaction={t} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sales">
            {sales.length === 0 ? (
              <EmptyState type="sales" />
            ) : (
              <div className="space-y-4">
                {sales.map(t => <TransactionCard key={t.id} transaction={t} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="purchases">
            {purchases.length === 0 ? (
              <EmptyState type="purchases" />
            ) : (
              <div className="space-y-4">
                {purchases.map(t => <TransactionCard key={t.id} transaction={t} />)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}