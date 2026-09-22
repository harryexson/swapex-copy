import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Check, 
  Car, 
  Star, 
  Shield, 
  FileText, 
  MessageSquare,
  Sparkles,
  Loader2,
  Calculator
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { formatPrice } from "@/utils/locationData";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";

export default function PricingPage() {
  const [user, setUser] = useState(null);
  const [isAnnual, setIsAnnual] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [platform, setPlatform] = useState("exchange");
  const [currency, setCurrency] = useState("USD");

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: plans = [] } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => base44.entities.SubscriptionPlan.filter({ is_active: true }),
  });

  const exchangePlans = plans.filter(p => p.platform === 'exchange');
  const marketplacePlans = plans.filter(p => p.platform === 'marketplace');

  const handleSubscribe = async (plan) => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }

    setLoadingPlan(plan.plan_id);

    try {
      const priceId = isAnnual ? plan.stripe_price_id_annual : plan.stripe_price_id_monthly;
      
      if (!priceId) {
        throw new Error('Price ID not found for this plan. Please contact support.');
      }

      const response = await base44.functions.invoke('createSubscriptionCheckout', {
        priceId,
        platform: plan.platform,
        planId: plan.plan_id,
        billingCycle: isAnnual ? 'annual' : 'monthly',
        successUrl: `${window.location.origin}/SubscriptionSuccess?platform=${plan.platform}`,
        cancelUrl: `${window.location.origin}/Pricing`
      });

      if (response.data?.url) {
        window.location.href = response.data.url;
      } else if (response.data?.error) {
        throw new Error(response.data.error);
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert(`Checkout Error: ${error.message || 'Failed to start checkout. Please try again.'}`);
    } finally {
      setLoadingPlan(null);
    }
  };

  const getAnnualSavings = (monthly, annual) => {
    const monthlyTotal = monthly * 12;
    const savings = monthlyTotal - annual;
    const percent = Math.round((savings / monthlyTotal) * 100);
    return { savings, percent };
  };

  const PlanCard = ({ plan, featured = false }) => {
    const price = isAnnual ? plan.price_annual : plan.price_monthly;
    const priceDisplay = isAnnual ? Math.round(plan.price_annual / 12) : plan.price_monthly;
    const { savings, percent } = getAnnualSavings(plan.price_monthly, plan.price_annual);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className={`border-2 relative h-full ${featured ? 'border-[#26C090] shadow-xl bg-gradient-to-b from-[#1B100A] via-[#281D17] to-[#382E29]' : 'border-white/10'}`}>
          {featured && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <Badge className="bg-[#26C090] text-black px-4 py-1">
                <Star className="w-3 h-3 mr-1" />
                Most Popular
              </Badge>
            </div>
          )}
          
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-bold text-white">{plan.name}</CardTitle>
            <p className="text-neutral-400">{plan.description}</p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-5xl font-bold text-white">{formatPrice(priceDisplay, currency)}</span>
                <span className="text-neutral-400">/mo</span>
              </div>
              {isAnnual && (
                <div className="mt-2">
                  <Badge className="bg-emerald-100 text-emerald-800">
                    Save {formatPrice(savings, currency)}/year ({percent}% off)
                  </Badge>
                  <p className="text-sm text-neutral-500 mt-1">
                    Billed annually at {formatPrice(plan.price_annual, currency)}
                  </p>
                </div>
              )}
              {!isAnnual && (
                <p className="text-sm text-neutral-500 mt-2">Billed monthly</p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 py-4 bg-[#161616] rounded-lg">
              <Car className="w-5 h-5 text-[#1FA87C]" />
              <span className="font-semibold text-white">
                {plan.vehicle_limit === '∞' ? 'Unlimited Vehicles' : 
                 plan.vehicle_limit === 5 ? '3-5 Vehicles' : 
                 `${plan.vehicle_limit} Vehicle${plan.vehicle_limit > 1 ? 's' : ''}`}
              </span>
            </div>

            <ul className="space-y-3">
              {plan.features?.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="text-neutral-400">{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              className={`w-full py-6 text-lg ${featured ? 'bg-[#26C090] hover:bg-[#34D6A0] text-black' : 'bg-[#242424] hover:bg-[#2E2E2E] text-white'}`}
              onClick={() => handleSubscribe(plan)}
              disabled={loadingPlan === plan.plan_id}
            >
              {loadingPlan === plan.plan_id ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                'Get Started'
              )}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-[#161616] py-16 px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <img 
            src={SWAPEX_LOGO_URL}
            alt={BRAND_NAME}
            className="w-24 h-24 object-contain mx-auto mb-6"
          />
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
            Choose the plan that fits your needs. All {BRAND_NAME} plans include our full suite of features.
          </p>
        </div>

        {/* Billing & Currency Toggle */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-12">
          <div className="flex items-center gap-4">
            <span className={`font-medium ${!isAnnual ? 'text-white' : 'text-neutral-500'}`}>
              Monthly
            </span>
            <Switch 
              checked={isAnnual} 
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-[#26C090]"
            />
            <span className={`font-medium ${isAnnual ? 'text-white' : 'text-neutral-500'}`}>
              Annual
            </span>
            {isAnnual && (
              <Badge className="bg-emerald-100 text-emerald-800 ml-2">
                Save up to 17%
              </Badge>
            )}
          </div>

          <div className="hidden md:block w-px h-6 bg-white/10" />

          <div className="flex items-center gap-2 bg-[#242424] p-1 rounded-xl border border-white/10">
            <Button
              variant={currency === "USD" ? "default" : "ghost"}
              size="sm"
              onClick={() => setCurrency("USD")}
              className={`rounded-lg px-4 ${currency === "USD" ? "bg-[#1F1F1F] text-white shadow-sm hover:bg-[#1F1F1F]" : "text-neutral-400 hover:bg-white/10"}`}
            >
              USD ($)
            </Button>
            <Button
              variant={currency === "CAD" ? "default" : "ghost"}
              size="sm"
              onClick={() => setCurrency("CAD")}
              className={`rounded-lg px-4 ${currency === "CAD" ? "bg-[#1F1F1F] text-white shadow-sm hover:bg-[#1F1F1F]" : "text-neutral-400 hover:bg-white/10"}`}
            >
              CAD (CA$)
            </Button>
          </div>
        </div>

        {/* Platform Selection */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            Choose the Vehicle Exchange or the Marketplace or the Bundle Plans
          </h2>
          <p className="text-neutral-400">Select your platform to view available subscription options</p>
        </div>

        {/* Platform Tabs */}
        <Tabs value={platform} onValueChange={setPlatform} className="mb-8">
          <TabsList className="grid w-full max-w-5xl mx-auto grid-cols-3 h-auto p-2 bg-[#242424] shadow-xl border-2 border-white/10 rounded-2xl">
            <TabsTrigger 
              value="exchange" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:bg-[#1F1F1F] data-[state=inactive]:text-neutral-400 data-[state=inactive]:border data-[state=inactive]:border-white/10 gap-2 py-4 px-6 rounded-xl transition-all duration-200 hover:shadow-md"
            >
              <Car className="w-5 h-5" />
              <div className="text-left">
                <div className="font-bold">Vehicle Exchange</div>
                <div className="text-xs opacity-90">Swap vehicles directly</div>
              </div>
            </TabsTrigger>
            <TabsTrigger 
              value="marketplace" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-[#26C090] data-[state=active]:to-[#1FA87C] data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:bg-[#1F1F1F] data-[state=inactive]:text-neutral-400 data-[state=inactive]:border data-[state=inactive]:border-white/10 gap-2 py-4 px-6 rounded-xl transition-all duration-200 hover:shadow-md"
            >
              <Star className="w-5 h-5" />
              <div className="text-left">
                <div className="font-bold">Premium Marketplace</div>
                <div className="text-xs opacity-90">Buy & sell vehicles</div>
              </div>
            </TabsTrigger>
            <TabsTrigger 
              value="bundle" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-purple-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:bg-[#1F1F1F] data-[state=inactive]:text-neutral-400 data-[state=inactive]:border data-[state=inactive]:border-white/10 gap-2 py-4 px-6 rounded-xl transition-all duration-200 hover:shadow-md"
            >
              <Sparkles className="w-5 h-5" />
              <div className="text-left">
                <div className="font-bold">Bundle & Save</div>
                <div className="text-xs opacity-90">Best value - both platforms</div>
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="exchange" className="mt-8">
            {exchangePlans.length === 0 ? (
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {/* Default Exchange Plans if none in DB */}
                <PlanCard 
                  plan={{
                    plan_id: 'exchange_1',
                    platform: 'exchange',
                    name: 'Basic',
                    description: 'Perfect for individual swappers',
                    vehicle_limit: 1,
                    price_monthly: 45,
                    price_annual: 450,
                    stripe_price_id_monthly: 'price_1Sfb6GEmNtS0X4tObjSGY1sU',
                    stripe_price_id_annual: 'price_1Sfb6GEmNtS0X4tOAOm8mkWc',
                    features: [
                      'List 1 vehicle for swap',
                      'VinAudit vehicle history report',
                      'Secure messaging',
                      'Digital swap agreements',
                      'Ownership verification',
                      'Match suggestions'
                    ]
                  }}
                />
                <PlanCard 
                  plan={{
                    plan_id: 'exchange_2',
                    platform: 'exchange',
                    name: 'Plus',
                    description: 'For enthusiasts',
                    vehicle_limit: 2,
                    price_monthly: 75,
                    price_annual: 750,
                    stripe_price_id_monthly: 'price_1Sfb6GEmNtS0X4tOJkW3hrNN',
                    stripe_price_id_annual: 'price_1Sfb6GEmNtS0X4tOgISnQev3',
                    features: [
                      'List up to 2 vehicles',
                      'VinAudit reports for all vehicles',
                      'Priority matching',
                      'Secure messaging',
                      'Digital swap agreements',
                      'Ownership verification',
                      'Premium support'
                    ]
                  }}
                  featured
                />
                <PlanCard 
                  plan={{
                    plan_id: 'exchange_pro',
                    platform: 'exchange',
                    name: 'Pro',
                    description: 'Multiple vehicles',
                    vehicle_limit: 5,
                    price_monthly: 125,
                    price_annual: 1250,
                    stripe_price_id_monthly: 'price_1Sfb5TEmNtS0X4tOe6QjQqyd',
                    stripe_price_id_annual: 'price_1Sfb5TEmNtS0X4tO6Nfiyluv',
                    features: [
                      'List up to 5 vehicles',
                      'VinAudit reports included',
                      'Top priority matching',
                      'Advanced search alerts',
                      'Digital agreements',
                      'Dedicated support',
                      'Pro seller badge'
                    ]
                  }}
                />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                {exchangePlans
                  .sort((a, b) => a.price_monthly - b.price_monthly)
                  .map((plan, idx) => (
                    <PlanCard 
                      key={plan.id} 
                      plan={{
                        ...plan,
                        vehicle_limit: plan.vehicle_limit === 999 ? '∞' : plan.vehicle_limit
                      }} 
                      featured={idx === 1} 
                    />
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="marketplace" className="mt-8">
            {marketplacePlans.length === 0 ? (
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {/* Default Marketplace Plans if none in DB */}
                <PlanCard 
                  plan={{
                    plan_id: 'marketplace_1',
                    platform: 'marketplace',
                    name: 'Seller Basic',
                    description: 'List your vehicle for sale',
                    vehicle_limit: 1,
                    price_monthly: 30,
                    price_annual: 300,
                    stripe_price_id_monthly: 'price_1Sfb5REmNtS0X4tOL6xyw9H7',
                    stripe_price_id_annual: 'price_1Sfb5REmNtS0X4tOAMJL3DU4',
                    features: [
                      'List 1 vehicle for sale',
                      'VinAudit vehicle history report',
                      'Secure buyer messaging',
                      'Digital sales agreements',
                      'Bill of sale generation',
                      'Featured in search results'
                    ]
                  }}
                />
                <PlanCard 
                  plan={{
                    plan_id: 'marketplace_2',
                    platform: 'marketplace',
                    name: 'Seller Plus',
                    description: 'For multi-vehicle sellers',
                    vehicle_limit: 2,
                    price_monthly: 60,
                    price_annual: 600,
                    stripe_price_id_monthly: 'price_1Sfb5SEmNtS0X4tO3nB3hyGp',
                    stripe_price_id_annual: 'price_1Sfb5SEmNtS0X4tOIPm5Sacw',
                    features: [
                      'List up to 2 vehicles',
                      'VinAudit reports included',
                      'Priority listing placement',
                      'Secure buyer messaging',
                      'Digital sales agreements',
                      'Bill of sale generation',
                      'Premium seller badge',
                      'Dedicated support'
                    ]
                  }}
                  featured
                />
                <PlanCard 
                  plan={{
                    plan_id: 'marketplace_pro',
                    platform: 'marketplace',
                    name: 'Seller Pro',
                    description: 'For dealers',
                    vehicle_limit: 5,
                    price_monthly: 100,
                    price_annual: 1000,
                    stripe_price_id_monthly: 'price_1Sfb5SEmNtS0X4tOJPkWM6l8',
                    stripe_price_id_annual: 'price_1Sfb5SEmNtS0X4tONwcHlHFi',
                    features: [
                      'List 3-5 vehicles',
                      'All VinAudit reports included',
                      'Top listing placement',
                      'Priority buyer messaging',
                      'Digital agreements',
                      'Advanced analytics',
                      'Pro seller badge',
                      'White-glove support'
                    ]
                  }}
                />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                {marketplacePlans
                  .sort((a, b) => a.price_monthly - b.price_monthly)
                  .map((plan, idx) => (
                    <PlanCard 
                      key={plan.id} 
                      plan={{
                        ...plan,
                        vehicle_limit: plan.vehicle_limit === 999 ? '∞' : plan.vehicle_limit
                      }} 
                      featured={idx === 1} 
                    />
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bundle" className="mt-8">
            <div className="max-w-7xl mx-auto">
              {/* Bundle Value Proposition */}
              <div className="text-center mb-8">
                <Badge className="bg-gradient-to-r from-[#26C090] to-[#1FA87C] text-white mb-4 px-4 py-1.5">
                  <Sparkles className="w-4 h-4 mr-1" />
                  Best Value - Save Up To 30%
                </Badge>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Full Access Bundle: Exchange + Marketplace
                </h3>
                <p className="text-neutral-400">
                  Complete vehicle trading solution - swap AND sell from one account
                </p>
                <p className="text-sm text-neutral-500 mt-2">
                  All vehicles must be registered and titled in your name or your spouse's name
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Bundle Starter - 1 Vehicle */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="border-2 border-white/10 h-full">
                    <CardHeader className="text-center pb-4">
                      <CardTitle className="text-xl font-bold text-white">Starter</CardTitle>
                      <p className="text-sm text-neutral-400">Both platforms</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-4xl font-bold text-white">${isAnnual ? '65' : '75'}</span>
                          <span className="text-neutral-400">/mo</span>
                        </div>
                        {isAnnual && <p className="text-xs text-neutral-500 mt-1">$780/year - Save $120</p>}
                      </div>
                      <div className="text-center py-3 bg-gradient-to-r from-blue-500/10 to-[#26C090]/10 rounded-lg">
                        <p className="font-semibold text-white">1 Vehicle Total</p>
                        <p className="text-xs text-neutral-400">Exchange + Marketplace</p>
                      </div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">List 1 vehicle on both platforms</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">VinAudit reports</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Secure messaging</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Digital agreements</span>
                        </li>
                      </ul>
                      <Button 
                        className="w-full py-4 bg-[#242424] hover:bg-[#2E2E2E] text-white"
                        onClick={() => handleSubscribe({
                          plan_id: 'bundle_1',
                          platform: 'bundle',
                          price_monthly: 75,
                          price_annual: 780,
                          stripe_price_id_monthly: 'price_1SfdY1EmNtS0X4tOh7HmSN8s',
                          stripe_price_id_annual: 'price_1SfbTZEmNtS0X4tO1UfPwSBB'
                        })}
                        disabled={loadingPlan === 'bundle_1'}
                      >
                        {loadingPlan === 'bundle_1' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Get Started
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Bundle Plus - 2 Vehicles */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Card className="border-2 border-[#26C090] shadow-xl relative h-full">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-[#26C090] text-black px-3 py-0.5 text-xs">Popular</Badge>
                    </div>
                    <CardHeader className="text-center pb-4">
                      <CardTitle className="text-xl font-bold text-white">Plus</CardTitle>
                      <p className="text-sm text-neutral-400">Both platforms</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-4xl font-bold text-white">${isAnnual ? '105' : '125'}</span>
                          <span className="text-neutral-400">/mo</span>
                        </div>
                        {isAnnual && <p className="text-xs text-neutral-500 mt-1">$1,260/year - Save $240</p>}
                      </div>
                      <div className="text-center py-3 bg-gradient-to-r from-blue-500/10 to-[#26C090]/10 rounded-lg">
                        <p className="font-semibold text-white">2 Vehicles Total</p>
                        <p className="text-xs text-neutral-400">Exchange + Marketplace</p>
                      </div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">List 2 vehicles on both platforms</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">VinAudit reports</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Priority matching</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Premium support</span>
                        </li>
                      </ul>
                      <Button 
                        className="w-full py-4 bg-[#26C090] hover:bg-[#1FA87C]"
                        onClick={() => handleSubscribe({
                          plan_id: 'bundle_2',
                          platform: 'bundle',
                          price_monthly: 125,
                          price_annual: 1260,
                          stripe_price_id_monthly: 'price_1SfbTZEmNtS0X4tOhAP6QD3x',
                          stripe_price_id_annual: 'price_1SfbTaEmNtS0X4tOQMdlH9Xg'
                        })}
                        disabled={loadingPlan === 'bundle_2'}
                      >
                        {loadingPlan === 'bundle_2' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Get Plus
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Bundle Pro - 3-5 Vehicles */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card className="border-2 border-white/10 h-full">
                    <CardHeader className="text-center pb-4">
                      <CardTitle className="text-xl font-bold text-white">Pro</CardTitle>
                      <p className="text-sm text-neutral-400">Both platforms</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-4xl font-bold text-white">${isAnnual ? '165' : '195'}</span>
                          <span className="text-neutral-400">/mo</span>
                        </div>
                        {isAnnual && <p className="text-xs text-neutral-500 mt-1">$1,980/year - Save $360</p>}
                      </div>
                      <div className="text-center py-3 bg-gradient-to-r from-blue-500/10 to-[#26C090]/10 rounded-lg">
                        <p className="font-semibold text-white">3-5 Vehicles</p>
                        <p className="text-xs text-neutral-400">Exchange + Marketplace</p>
                      </div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">List 3-5 vehicles total</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">All VinAudit reports</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Priority placement</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Dedicated support</span>
                        </li>
                      </ul>
                      <Button 
                        className="w-full py-4 bg-[#242424] hover:bg-[#2E2E2E] text-white"
                        onClick={() => handleSubscribe({
                          plan_id: 'bundle_pro',
                          platform: 'bundle',
                          price_monthly: 195,
                          price_annual: 1980,
                          stripe_price_id_monthly: 'price_1SfbTaEmNtS0X4tO0SYXk3wb',
                          stripe_price_id_annual: 'price_1SfbTaEmNtS0X4tO9AzCAPYO'
                        })}
                        disabled={loadingPlan === 'bundle_pro'}
                      >
                        {loadingPlan === 'bundle_pro' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Get Pro
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Bundle Unlimited */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <Card className="border-2 border-purple-500 shadow-xl relative h-full">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-3 py-0.5 text-xs">
                        <Sparkles className="w-3 h-3 mr-1" />
                        Unlimited
                      </Badge>
                    </div>
                    <CardHeader className="text-center pb-4">
                      <CardTitle className="text-xl font-bold text-white">Enterprise</CardTitle>
                      <p className="text-sm text-neutral-400">Both platforms</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center">
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-4xl font-bold text-white">${isAnnual ? '330' : '395'}</span>
                          <span className="text-neutral-400">/mo</span>
                        </div>
                        {isAnnual && <p className="text-xs text-neutral-500 mt-1">$3,960/year - Save $780</p>}
                      </div>
                      <div className="text-center py-3 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                        <p className="font-semibold text-white">Unlimited Vehicles</p>
                        <p className="text-xs text-neutral-400">Exchange + Marketplace</p>
                      </div>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Unlimited vehicle listings</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">All VinAudit reports included</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">Top priority placement</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-neutral-400">White-glove support</span>
                        </li>
                      </ul>
                      <Button 
                        className="w-full py-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white"
                        onClick={() => handleSubscribe({
                          plan_id: 'bundle_unlimited',
                          platform: 'bundle',
                          price_monthly: 395,
                          price_annual: 3960,
                          stripe_price_id_monthly: 'price_1SfbTaEmNtS0X4tOxU2bIlLa',
                          stripe_price_id_annual: 'price_1SfbTbEmNtS0X4tOOy8iAjz1'
                        })}
                        disabled={loadingPlan === 'bundle_unlimited'}
                      >
                        {loadingPlan === 'bundle_unlimited' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Get Enterprise
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Important Notes */}
              <div className="mt-8 space-y-4">
                <Card className="border-[#26C090]/20 bg-[#26C090]/10">
                  <CardContent className="p-6">
                    <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#1FA87C]" />
                      Ownership Requirement
                    </h4>
                    <p className="text-sm text-neutral-400">
                      All vehicles must be registered and titled in your name or your spouse's name. 
                      You cannot list vehicles that don't belong to you. Verification is required for all listings.
                    </p>
                  </CardContent>
                </Card>
                <div className="text-center">
                  <p className="text-neutral-400 text-sm">
                    Bundle subscriptions give you full access to both the Vehicle Exchange and Premium Marketplace platforms.
                    <br />
                    Manage everything from one account with unified billing.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Features Grid */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Everything You Need
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-7 h-7 text-[#1FA87C]" />
              </div>
              <h3 className="font-bold text-white mb-2">Verified Listings</h3>
              <p className="text-neutral-400 text-sm">Every vehicle verified for ownership and history</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="font-bold text-white mb-2">Legal Documents</h3>
              <p className="text-neutral-400 text-sm">Professional agreements and bills of sale</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-7 h-7 text-emerald-600" />
              </div>
              <h3 className="font-bold text-white mb-2">Secure Messaging</h3>
              <p className="text-neutral-400 text-sm">Communicate safely with verified users</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-7 h-7 text-purple-600" />
              </div>
              <h3 className="font-bold text-white mb-2">Smart Matching</h3>
              <p className="text-neutral-400 text-sm">AI-powered swap partner suggestions</p>
            </div>
          </div>
        </div>

        {/* Financing Calculator CTA */}
        <div className="mt-20">
          <Card className="border-none shadow-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white max-w-4xl mx-auto">
            <CardContent className="p-8 text-center">
              <Calculator className="w-16 h-16 mx-auto mb-4 opacity-90" />
              <h3 className="text-3xl font-bold mb-3">Need Financing?</h3>
              <p className="text-lg opacity-90 mb-6">
                Use our free financing calculator to estimate your monthly payments
              </p>
              <Link to={createPageUrl("FinancingTools")}>
                <Button size="lg" className="bg-[#1F1F1F] text-emerald-600 hover:bg-[#242424]">
                  <Calculator className="w-5 h-5 mr-2" />
                  Calculate Payments
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* FAQ or Guarantee */}
        <div className="mt-8 text-center">
          <Card className="border-none shadow-lg bg-[#242424] text-white border border-white/10 max-w-3xl mx-auto">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4">14-Day Free Trial</h3>
              <p className="text-slate-300 mb-6">
                Try any plan risk-free. Cancel anytime during your trial and you won't be charged.
              </p>
              <div className="flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>No credit card required to start</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Cancel anytime</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}