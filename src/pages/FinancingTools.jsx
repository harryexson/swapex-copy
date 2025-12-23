import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FinancingCalculator from "../components/financing/FinancingCalculator";
import { Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function FinancingToolsPage() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const deleteSavedEstimate = useMutation({
    mutationFn: async (estimateId) => {
      const savedEstimates = user.saved_financing_estimates || [];
      const updated = savedEstimates.filter(e => e.id !== estimateId);
      await base44.auth.updateMe({ saved_financing_estimates: updated });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user']);
      base44.auth.me().then(setUser);
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const savedEstimates = user.saved_financing_estimates || [];

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Financing Calculator</h1>
          <p className="text-slate-600 text-lg">Estimate your monthly car payments</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <FinancingCalculator />
          </div>

          <div>
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>Saved Estimates ({savedEstimates.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {savedEstimates.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500 text-sm">No saved estimates yet</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {savedEstimates.map((estimate) => (
                      <Card key={estimate.id} className="border-slate-200">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <p className="font-semibold text-slate-900 text-sm mb-1">
                                {estimate.vehicle_info}
                              </p>
                              <p className="text-xs text-slate-500">
                                {new Date(estimate.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteSavedEstimate.mutate(estimate.id)}
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="bg-gradient-to-r from-emerald-500 to-blue-500 text-white p-3 rounded-lg mb-3">
                            <p className="text-xs opacity-90">Monthly Payment</p>
                            <p className="text-2xl font-bold">${estimate.monthly_payment.toLocaleString()}</p>
                          </div>

                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span className="text-slate-600">Vehicle Price:</span>
                              <span className="font-medium text-slate-900">${estimate.vehicle_price.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Down Payment:</span>
                              <span className="font-medium text-slate-900">${estimate.down_payment.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Loan Term:</span>
                              <span className="font-medium text-slate-900">{estimate.loan_term_months} months</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Interest Rate:</span>
                              <span className="font-medium text-slate-900">{estimate.interest_rate}%</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t">
                              <span className="text-slate-600">Total Interest:</span>
                              <span className="font-medium text-orange-600">${estimate.total_interest.toLocaleString()}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}