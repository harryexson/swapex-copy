import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowRight, Car } from "lucide-react";
import { motion } from "framer-motion";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";

export default function SubscriptionSuccessPage() {
  const [platform, setPlatform] = useState('exchange');
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);

  useEffect(() => {
    // Get platform and session from URL
    const urlParams = new URLSearchParams(window.location.search);
    const platformParam = urlParams.get('platform');
    const sessionId = urlParams.get('session_id');
    
    if (platformParam) {
      setPlatform(platformParam);
    }

    // Sync subscription if session_id exists
    if (sessionId) {
      syncSubscription(sessionId);
    } else {
      // Just refresh user data
      base44.auth.me().then(() => {
        // User data refreshed
      });
    }
  }, []);

  const syncSubscription = async (sessionId) => {
    setSyncing(true);
    setSyncError(null);
    
    try {
      const response = await base44.functions.invoke('syncStripeSubscription', { sessionId });
      
      if (response.data?.success) {
        console.log('Subscription synced successfully');
        // Refresh user data
        await base44.auth.me();
      } else {
        setSyncError(response.data?.error || 'Failed to sync subscription');
      }
    } catch (error) {
      console.error('Sync error:', error);
      setSyncError(error.message || 'Failed to sync subscription');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg w-full"
      >
        <Card className="border-none shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-8 text-center text-white">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              <img 
                src={SWAPEX_LOGO_URL} 
                alt={BRAND_NAME} 
                className="w-16 h-16 object-contain mx-auto mb-4 bg-white rounded-xl p-2"
              />
            </motion.div>
            <h1 className="text-3xl font-bold mb-2">Welcome to {BRAND_NAME}!</h1>
            <p className="text-emerald-100">Your subscription is now active</p>
          </div>

          <CardContent className="p-8 text-center space-y-6">
            {syncing && (
              <div className="flex items-center justify-center gap-2 text-[#1FA87C]">
                <div className="w-5 h-5 border-2 border-[#26C090] border-t-transparent rounded-full animate-spin"></div>
                <span>Setting up your subscription...</span>
              </div>
            )}
            
            {syncError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
                {syncError}
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">
                You're All Set!
              </h2>
              <p className="text-slate-600">
                {platform === 'bundle' 
                  ? "You now have access to both Vehicle Exchange and Premium Marketplace!"
                  : platform === 'exchange' 
                    ? "Start browsing vehicles and find your perfect swap match."
                    : "List your vehicle and connect with serious buyers."
                }
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="font-semibold text-slate-900 mb-4">What's Next?</h3>
              <ul className="space-y-3 text-left">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#26C090]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-[#1FA87C] font-bold text-sm">1</span>
                  </div>
                  <span className="text-slate-700">
                    {platform === 'bundle'
                      ? "List vehicles on both Exchange and Marketplace"
                      : platform === 'exchange' 
                        ? "List your vehicle with photos and details"
                        : "Create your first vehicle listing"
                    }
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#26C090]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-[#1FA87C] font-bold text-sm">2</span>
                  </div>
                  <span className="text-slate-700">
                    {platform === 'bundle'
                      ? "Browse and list across both platforms"
                      : platform === 'exchange'
                        ? "Browse available vehicles for swap"
                        : "Wait for interested buyers to reach out"
                    }
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#26C090]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-[#1FA87C] font-bold text-sm">3</span>
                  </div>
                  <span className="text-slate-700">
                    {platform === 'bundle'
                      ? "Make offers, negotiate, and close deals"
                      : platform === 'exchange'
                        ? "Make offers and negotiate with other members"
                        : "Negotiate and finalize with digital agreements"
                    }
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <Link to={platform === 'bundle' ? createPageUrl("AllMyListings") : platform === 'exchange' ? createPageUrl("MyVehicles") : createPageUrl("MyListings")}>
                <Button className="w-full bg-[#26C090] hover:bg-[#1FA87C] py-6 text-lg">
                  <Car className="w-5 h-5 mr-2" />
                  {platform === 'bundle' ? 'Manage All Listings' : 'List Your First Vehicle'}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl("Dashboard")}>
                <Button variant="outline" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}