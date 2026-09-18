import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertTriangle, Loader2, Package } from "lucide-react";

export default function AdminStripeSetupPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const initializeStripeProducts = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await base44.functions.invoke('createStripeProducts');
      setResult(response.data);
    } catch (err) {
      setError(err.message || 'Failed to initialize Stripe products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#161616] p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Stripe Setup</h1>

        <Card className="border-none shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Initialize SWAPEX Subscription Products
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-neutral-400">
              This will create all SWAPEX subscription plans in your Stripe account:
            </p>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>• Exchange Basic ($45/mo, $450/yr) - 1 vehicle</li>
              <li>• Exchange Plus ($75/mo, $750/yr) - 2 vehicles</li>
              <li>• Marketplace Basic ($45/mo, $450/yr) - 1 vehicle</li>
              <li>• Marketplace Plus ($75/mo, $750/yr) - 2 vehicles</li>
              <li>• Bundle Basic ($75/mo, $780/yr) - 1 vehicle each platform</li>
              <li>• Bundle Plus ($125/mo, $1260/yr) - 2 vehicles each platform</li>
            </ul>

            <Alert>
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>
                Only run this once. It will create products and update the SubscriptionPlan database.
              </AlertDescription>
            </Alert>

            <Button
              onClick={initializeStripeProducts}
              disabled={loading || result?.success}
              className="w-full bg-[#26C090] hover:bg-[#1FA87C]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Products...
                </>
              ) : result?.success ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Products Created
                </>
              ) : (
                'Initialize Stripe Products'
              )}
            </Button>
          </CardContent>
        </Card>

        {result?.success && (
          <Alert className="border-emerald-200 bg-emerald-50">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <AlertDescription className="text-emerald-800">
              <p className="font-semibold mb-2">Successfully created {result.products?.length} products!</p>
              <div className="space-y-1 text-sm">
                {result.products?.map((p, i) => (
                  <div key={i}>
                    ✓ {p.name} - Product ID: {p.productId}
                  </div>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}