import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, Save, DollarSign, Calendar, Percent } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function FinancingCalculator({ vehiclePrice = 0, vehicleInfo = "" }) {
  const [price, setPrice] = useState(vehiclePrice || 25000);
  const [downPayment, setDownPayment] = useState(5000);
  const [loanTerm, setLoanTerm] = useState(60);
  const [interestRate, setInterestRate] = useState(6.5);
  const [result, setResult] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (vehiclePrice > 0) {
      setPrice(vehiclePrice);
      setDownPayment(Math.round(vehiclePrice * 0.2)); // Default 20% down
    }
  }, [vehiclePrice]);

  const calculatePayment = () => {
    const principal = price - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = loanTerm;

    if (principal <= 0 || monthlyRate <= 0 || numberOfPayments <= 0) {
      setResult(null);
      return;
    }

    // Monthly payment formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
    const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
                          (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    
    const totalPaid = monthlyPayment * numberOfPayments;
    const totalInterest = totalPaid - principal;
    const totalCost = totalPaid + downPayment;

    setResult({
      monthlyPayment: monthlyPayment.toFixed(2),
      totalInterest: totalInterest.toFixed(2),
      totalCost: totalCost.toFixed(2),
      principal: principal.toFixed(2),
    });
  };

  const saveEstimateMutation = useMutation({
    mutationFn: async () => {
      const user = await base44.auth.me();
      const savedEstimates = user.saved_financing_estimates || [];
      
      const newEstimate = {
        id: Date.now().toString(),
        vehicle_info: vehicleInfo || `${price} Vehicle`,
        vehicle_price: price,
        down_payment: downPayment,
        loan_term_months: loanTerm,
        interest_rate: interestRate,
        monthly_payment: parseFloat(result.monthlyPayment),
        total_interest: parseFloat(result.totalInterest),
        total_cost: parseFloat(result.totalCost),
        created_at: new Date().toISOString(),
      };

      await base44.auth.updateMe({
        saved_financing_estimates: [...savedEstimates, newEstimate]
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user']);
      toast.success('Financing estimate saved to your profile!');
    },
  });

  useEffect(() => {
    if (price > 0 && downPayment >= 0 && loanTerm > 0 && interestRate > 0) {
      calculatePayment();
    }
  }, [price, downPayment, loanTerm, interestRate]);

  const downPaymentPercent = ((downPayment / price) * 100).toFixed(1);

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-emerald-50 to-blue-50">
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-6 h-6 text-emerald-600" />
          Financing Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-slate-500" />
                Vehicle Price
              </Label>
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                min="0"
                step="100"
                className="text-lg"
              />
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-slate-500" />
                Down Payment ({downPaymentPercent}%)
              </Label>
              <Input
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(parseFloat(e.target.value) || 0)}
                min="0"
                step="100"
                className="text-lg"
              />
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                Loan Term
              </Label>
              <Select value={loanTerm.toString()} onValueChange={(value) => setLoanTerm(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24">24 months (2 years)</SelectItem>
                  <SelectItem value="36">36 months (3 years)</SelectItem>
                  <SelectItem value="48">48 months (4 years)</SelectItem>
                  <SelectItem value="60">60 months (5 years)</SelectItem>
                  <SelectItem value="72">72 months (6 years)</SelectItem>
                  <SelectItem value="84">84 months (7 years)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Percent className="w-4 h-4 text-slate-500" />
                Interest Rate (APR)
              </Label>
              <Input
                type="number"
                value={interestRate}
                onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
                min="0"
                max="30"
                step="0.1"
                className="text-lg"
              />
            </div>
          </div>

          {result && (
            <div className="space-y-4 pt-6 border-t">
              <div className="bg-gradient-to-r from-emerald-500 to-blue-500 text-white p-6 rounded-2xl">
                <p className="text-sm opacity-90 mb-1">Estimated Monthly Payment</p>
                <p className="text-4xl font-bold">${parseFloat(result.monthlyPayment).toLocaleString()}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-xs text-slate-600 mb-1">Principal Amount</p>
                  <p className="text-xl font-bold text-slate-900">${parseFloat(result.principal).toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-xs text-slate-600 mb-1">Total Interest</p>
                  <p className="text-xl font-bold text-orange-600">${parseFloat(result.totalInterest).toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-xs text-slate-600 mb-1">Total Cost</p>
                  <p className="text-xl font-bold text-slate-900">${parseFloat(result.totalCost).toLocaleString()}</p>
                </div>
              </div>

              <Button
                onClick={() => saveEstimateMutation.mutate()}
                disabled={saveEstimateMutation.isPending}
                className="w-full bg-emerald-600 hover:bg-emerald-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {saveEstimateMutation.isPending ? 'Saving...' : 'Save This Estimate'}
              </Button>

              <p className="text-xs text-slate-500 text-center">
                This is an estimate. Actual rates may vary based on credit score and lender.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}