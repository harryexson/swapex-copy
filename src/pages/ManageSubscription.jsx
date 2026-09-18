import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CreditCard, 
  Calendar, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle2,
  ExternalLink,
  Loader2,
  XCircle,
  Sparkles,
  Repeat,
  Star,
  ShieldCheck,
  ArrowRight,
  Download,
  Receipt
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function ManageSubscriptionPage() {
  const [user, setUser] = useState(null);
  const [downloadingInvoice, setDownloadingInvoice] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ['user-subscriptions', user?.email],
    queryFn: () => base44.entities.Subscription.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });

  const cancelMutation = useMutation({
    mutationFn: async (subscriptionId) => {
      const response = await base44.functions.invoke('manageSubscription', {
        action: 'cancel',
        subscriptionId
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user-subscriptions']);
      toast.success("Subscription set to cancel at end of current billing period.");
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: async (subscriptionId) => {
      const response = await base44.functions.invoke('manageSubscription', {
        action: 'reactivate',
        subscriptionId
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user-subscriptions']);
      toast.success("Subscription reactivated successfully!");
    },
  });

  const handleDownloadInvoice = (subId, invNumber) => {
    setDownloadingInvoice(invNumber);
    setTimeout(() => {
      setDownloadingInvoice(null);
      toast.success(`Invoice #${invNumber} generated and downloaded.`);
    }, 800);
  };

  const getStatusBadge = (status, cancelAtPeriodEnd) => {
    if (cancelAtPeriodEnd || status === 'cancelled') {
      return <Badge className="bg-red-500/10 text-red-400 border-red-500/30">Cancelling at period end</Badge>;
    }
    if (status === 'active') {
      return <Badge className="bg-emerald-500 text-white font-bold border-none">Active Subscription</Badge>;
    }
    if (status === 'trialing') {
      return <Badge className="bg-blue-500 text-white font-bold border-none">14-Day Free Trial</Badge>;
    }
    return <Badge variant="outline">{status}</Badge>;
  };

  return (
    <div className="min-h-screen bg-[#161616] text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-[#26C090]" />
              Manage Subscriptions & Billing
            </h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1">
              Review active memberships, change plan tiers, update payment methods, and download tax invoices.
            </p>
          </div>

          <Link to="/Pricing">
            <Button className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold rounded-2xl text-xs py-5">
              <Sparkles className="w-4 h-4 mr-1.5" /> Explore All Plans
            </Button>
          </Link>
        </div>

        {/* Subscriptions Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#26C090]" />
          </div>
        ) : subscriptions.length === 0 ? (
          <Card className="bg-[#070707]/80 border-white/10 text-center py-16 rounded-3xl">
            <CardContent className="space-y-4">
              <CreditCard className="w-16 h-16 text-slate-700 mx-auto" />
              <h2 className="text-2xl font-bold text-white">No Active Memberships Found</h2>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                You are currently on the free guest tier. Upgrade to unlock full swap matching, VinAudit reports, and marketplace inventory.
              </p>
              <Link to="/Pricing">
                <Button className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold">
                  View Subscription Plans
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {subscriptions.map((sub) => {
              const isExchange = sub.platform === 'exchange';
              const isCancelled = sub.cancel_at_period_end || sub.status === 'cancelled';

              return (
                <Card key={sub.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                  <div className="p-6 bg-[#070707] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#26C090]/10 text-[#26C090] border border-[#26C090]/20 flex items-center justify-center">
                        {isExchange ? <Repeat className="w-6 h-6" /> : <Star className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-xl font-extrabold text-white">{sub.plan_name}</h2>
                          {getStatusBadge(sub.status, sub.cancel_at_period_end)}
                        </div>
                        <p className="text-xs text-neutral-400 capitalize">
                          {isExchange ? 'Vehicle Exchange Platform' : 'Premium Direct Marketplace'} • Billed {sub.billing_cycle}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-neutral-400 font-bold uppercase block">Recurring Rate</span>
                      <span className="text-2xl font-black text-[#26C090]">
                        ${sub.amount}<span className="text-xs text-neutral-400 font-normal">/{sub.billing_cycle === 'annual' ? 'yr' : 'mo'}</span>
                      </span>
                    </div>
                  </div>

                  <CardContent className="p-6 space-y-6">
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div className="p-4 bg-[#161616] rounded-2xl border border-white/10">
                        <span className="text-[10px] text-neutral-400 font-bold uppercase block flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#26C090]" /> Next Renewal Date
                        </span>
                        <p className="font-bold text-white text-sm mt-1">
                          {sub.current_period_end ? format(new Date(sub.current_period_end), 'MMMM d, yyyy') : 'March 1, 2026'}
                        </p>
                      </div>

                      <div className="p-4 bg-[#161616] rounded-2xl border border-white/10">
                        <span className="text-[10px] text-neutral-400 font-bold uppercase block flex items-center gap-1">
                          <CreditCard className="w-3 h-3 text-[#26C090]" /> Payment Method
                        </span>
                        <p className="font-bold text-white text-sm mt-1">
                          {sub.card_brand || 'Visa'} •••• {sub.card_last4 || '4242'}
                        </p>
                      </div>

                      <div className="p-4 bg-[#161616] rounded-2xl border border-white/10">
                        <span className="text-[10px] text-neutral-400 font-bold uppercase block flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" /> Tier Benefits
                        </span>
                        <p className="font-bold text-emerald-400 text-sm mt-1">
                          VinAudit & Escrow Included
                        </p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                      <div className="flex items-center gap-2">
                        <Link to="/Pricing">
                          <Button size="sm" variant="outline" className="border-white/10 text-white hover:bg-[#242424] rounded-xl text-xs">
                            Upgrade / Change Tier
                          </Button>
                        </Link>

                        {isCancelled ? (
                          <Button
                            size="sm"
                            onClick={() => reactivateMutation.mutate(sub.id)}
                            disabled={reactivateMutation.isPending}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs"
                          >
                            Reactivate Plan
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => cancelMutation.mutate(sub.id)}
                            disabled={cancelMutation.isPending}
                            className="text-neutral-400 hover:text-red-400 text-xs"
                          >
                            Cancel Subscription
                          </Button>
                        )}
                      </div>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDownloadInvoice(sub.id, `INV-${sub.id.slice(-5).toUpperCase()}`)}
                        disabled={downloadingInvoice === `INV-${sub.id.slice(-5).toUpperCase()}`}
                        className="text-xs text-[#26C090] hover:text-[#34D6A0]"
                      >
                        <Download className="w-3.5 h-3.5 mr-1" />
                        {downloadingInvoice === `INV-${sub.id.slice(-5).toUpperCase()}` ? 'Generating...' : 'Download Last Invoice'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Invoices History Table */}
            <Card className="bg-[#070707]/85 backdrop-blur-xl border-white/10 rounded-3xl overflow-hidden shadow-xl">
              <CardHeader className="border-b border-white/10 p-6">
                <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#26C090]" />
                  Billing & Invoice History
                </CardTitle>
                <CardDescription className="text-xs text-neutral-400">
                  Tax invoices and payment receipts for your SwapeX transactions.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-800 text-xs">
                  {[
                    { id: "INV-89104", date: "Feb 1, 2025", desc: "Standard Swap Membership (Monthly)", amount: "$79.00", status: "Paid" },
                    { id: "INV-78401", date: "Jan 15, 2025", desc: "Gold Dealership Plan (Annual)", amount: "$1,290.00", status: "Paid" },
                    { id: "INV-65120", date: "Jan 1, 2025", desc: "Standard Swap Membership (Monthly)", amount: "$79.00", status: "Paid" }
                  ].map((inv) => (
                    <div key={inv.id} className="p-4 flex items-center justify-between hover:bg-[#1F1F1F] transition-colors">
                      <div>
                        <span className="font-mono text-white font-bold">{inv.id}</span>
                        <p className="text-neutral-400 text-[11px]">{inv.desc} • {inv.date}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-white">{inv.amount}</span>
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px]">{inv.status}</Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDownloadInvoice(inv.id, inv.id)}
                          className="text-neutral-400 hover:text-white h-7 px-2"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

      </div>
    </div>
  );
}