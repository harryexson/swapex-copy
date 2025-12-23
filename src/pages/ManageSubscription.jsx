import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  XCircle
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function ManageSubscriptionPage() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ['user-subscriptions', user?.email],
    queryFn: () => base44.entities.Subscription.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('manageSubscription', {
        action: 'get_portal_url'
      });
      return response.data;
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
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
    },
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-800';
      case 'trialing': return 'bg-blue-100 text-blue-800';
      case 'past_due': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-slate-100 text-slate-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getPlatformLabel = (platform) => {
    switch (platform) {
      case 'exchange': return 'Vehicle Exchange';
      case 'marketplace': return 'Premium Marketplace';
      case 'bundle': return 'Bundle (Exchange + Marketplace)';
      default: return platform;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        </div>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-slate-900 mb-8">Manage Subscription</h1>
          <Card className="border-none shadow-lg">
            <CardContent className="p-16 text-center">
              <CreditCard className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No Active Subscription</h3>
              <p className="text-slate-600 mb-6">
                You don't have any active subscriptions. Choose a plan to get started.
              </p>
              <Link to={createPageUrl("Pricing")}>
                <Button className="bg-amber-500 hover:bg-amber-600">
                  View Plans
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Manage Subscriptions</h1>
          <Button
            onClick={() => portalMutation.mutate()}
            disabled={portalMutation.isPending}
            variant="outline"
          >
            {portalMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <ExternalLink className="w-4 h-4 mr-2" />
            )}
            Billing Portal
          </Button>
        </div>

        <div className="space-y-6">
          {subscriptions.map((subscription) => (
            <Card key={subscription.id} className="border-none shadow-lg">
              <CardHeader className="bg-gradient-to-r from-slate-900 to-slate-800 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl mb-1">
                      {getPlatformLabel(subscription.platform)}
                    </CardTitle>
                    <p className="text-slate-300 text-sm">Plan ID: {subscription.plan_id}</p>
                  </div>
                  <Badge className={getStatusColor(subscription.status)}>
                    {subscription.status}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="p-6 space-y-6">
                {/* Billing Info */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <DollarSign className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Billing Cycle</p>
                      <p className="font-semibold text-slate-900 capitalize">
                        {subscription.billing_cycle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Current Period Ends</p>
                      <p className="font-semibold text-slate-900">
                        {format(new Date(subscription.current_period_end), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Status</p>
                      <p className="font-semibold text-slate-900 capitalize">
                        {subscription.cancel_at_period_end ? 'Cancelling' : 'Active'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Cancellation Warning */}
                {subscription.cancel_at_period_end && (
                  <Alert className="border-amber-200 bg-amber-50">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <AlertDescription className="text-amber-800">
                      Your subscription will be cancelled on{' '}
                      {format(new Date(subscription.current_period_end), 'MMMM d, yyyy')}.
                      You can reactivate it anytime before then.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Success Status */}
                {subscription.status === 'active' && !subscription.cancel_at_period_end && (
                  <Alert className="border-emerald-200 bg-emerald-50">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <AlertDescription className="text-emerald-800">
                      Your subscription is active. Next billing date:{' '}
                      {format(new Date(subscription.current_period_end), 'MMMM d, yyyy')}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Past Due Warning */}
                {subscription.status === 'past_due' && (
                  <Alert variant="destructive">
                    <XCircle className="w-4 h-4" />
                    <AlertDescription>
                      Your payment is past due. Please update your payment method to continue your subscription.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t">
                  {subscription.cancel_at_period_end ? (
                    <Button
                      onClick={() => reactivateMutation.mutate(subscription.stripe_subscription_id)}
                      disabled={reactivateMutation.isPending}
                      className="bg-emerald-500 hover:bg-emerald-600"
                    >
                      {reactivateMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                      )}
                      Reactivate Subscription
                    </Button>
                  ) : (
                    <Button
                      onClick={() => cancelMutation.mutate(subscription.stripe_subscription_id)}
                      disabled={cancelMutation.isPending}
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      {cancelMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-2" />
                      )}
                      Cancel Subscription
                    </Button>
                  )}
                  
                  <Link to={createPageUrl("Pricing")}>
                    <Button variant="outline">
                      View Other Plans
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-none shadow-lg mt-6">
          <CardContent className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Need Help?</h3>
            <p className="text-slate-600 mb-4">
              For billing questions or to make changes to your subscription, you can access the full Stripe billing portal.
            </p>
            <Button
              onClick={() => portalMutation.mutate()}
              disabled={portalMutation.isPending}
              className="bg-slate-900 hover:bg-slate-800"
            >
              {portalMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <ExternalLink className="w-4 h-4 mr-2" />
              )}
              Open Billing Portal
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}