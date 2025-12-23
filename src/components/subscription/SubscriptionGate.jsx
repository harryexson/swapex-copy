import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Lock, ArrowRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function SubscriptionGate({ 
  platform, // 'exchange' or 'marketplace'
  action, // 'list_exchange_vehicle', 'list_marketplace_vehicle', 'access_exchange', 'access_marketplace'
  children,
  fallbackMessage
}) {
  const [accessInfo, setAccessInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, [platform, action]);

  const checkAccess = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('checkSubscriptionAccess', {
        platform,
        action
      });
      setAccessInfo(response.data);
    } catch (error) {
      console.error('Access check failed:', error);
      setAccessInfo({ canPerformAction: false, reason: 'Unable to verify subscription status.' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (accessInfo?.canPerformAction) {
    return <>{children}</>;
  }

  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardContent className="p-6 text-center">
        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6 text-amber-600" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          {platform === 'exchange' ? 'Exchange Access Required' : 'Marketplace Access Required'}
        </h3>
        <p className="text-slate-600 mb-4">
          {accessInfo?.reason || fallbackMessage || 'You need an active subscription to access this feature.'}
        </p>
        {accessInfo?.currentCounts && (
          <p className="text-sm text-slate-500 mb-4">
            Current usage: {accessInfo.currentCounts[platform]} / {accessInfo.limits[platform]} vehicles
          </p>
        )}
        <Link to={createPageUrl("Pricing")}>
          <Button className="bg-amber-500 hover:bg-amber-600">
            View Plans
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// Hook for checking subscription access
export function useSubscriptionAccess(action) {
  const [accessInfo, setAccessInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, [action]);

  const checkAccess = async () => {
    try {
      setLoading(true);
      const response = await base44.functions.invoke('checkSubscriptionAccess', {
        action
      });
      setAccessInfo(response.data);
    } catch (error) {
      console.error('Access check failed:', error);
      setAccessInfo({ canPerformAction: false, reason: 'Unable to verify subscription.' });
    } finally {
      setLoading(false);
    }
  };

  return { ...accessInfo, loading, refetch: checkAccess };
}