import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Calculator, 
  Save, 
  DollarSign, 
  Calendar, 
  Percent, 
  Trash2, 
  ShieldCheck, 
  Scale, 
  ArrowRightLeft, 
  CreditCard, 
  Sparkles, 
  Building,
  ArrowUpRight,
  TrendingUp,
  Briefcase
} from "lucide-react";
import { toast } from "sonner";

export default function FinancingToolsPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("calculator");
  const queryClient = useQueryClient();

  // Load user profile
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  // --- Tab 1: Auto Loan Calculator State & Calculation ---
  const [loanPrice, setLoanPrice] = useState(45000);
  const [loanDownPayment, setLoanDownPayment] = useState(9000);
  const [loanTerm, setLoanTerm] = useState(60);
  const [loanApr, setLoanApr] = useState(6.2);
  const [loanResult, setLoanResult] = useState(null);

  const calculateLoan = () => {
    const principal = loanPrice - loanDownPayment;
    const monthlyRate = loanApr / 100 / 12;
    const numberOfPayments = loanTerm;

    if (principal <= 0 || monthlyRate <= 0 || numberOfPayments <= 0) {
      setLoanResult(null);
      return;
    }

    const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
                          (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    const totalPaid = monthlyPayment * numberOfPayments;
    const totalInterest = totalPaid - principal;
    const totalCost = totalPaid + loanDownPayment;

    setLoanResult({
      monthlyPayment: Math.round(monthlyPayment),
      totalInterest: Math.round(totalInterest),
      totalCost: Math.round(totalCost),
      principal: Math.round(principal)
    });
  };

  useEffect(() => {
    calculateLoan();
  }, [loanPrice, loanDownPayment, loanTerm, loanApr]);

  // --- Tab 2: Affordability Estimator State & Calculation ---
  const [targetMonthly, setTargetMonthly] = useState(600);
  const [affordDownPayment, setAffordDownPayment] = useState(5000);
  const [affordTerm, setAffordTerm] = useState(60);
  const [affordApr, setAffordApr] = useState(6.5);
  const [affordResult, setAffordResult] = useState(null);

  const calculateAffordability = () => {
    const monthlyRate = affordApr / 100 / 12;
    const numberOfPayments = affordTerm;

    if (targetMonthly <= 0 || monthlyRate <= 0 || numberOfPayments <= 0) {
      setAffordResult(null);
      return;
    }

    // Principal = M * [(1+r)^n - 1] / [r(1+r)^n]
    const maxPrincipal = targetMonthly * (Math.pow(1 + monthlyRate, numberOfPayments) - 1) / 
                        (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments));
    const maxPrice = maxPrincipal + affordDownPayment;
    const totalPayments = targetMonthly * numberOfPayments;
    const totalInterest = totalPayments - maxPrincipal;

    setAffordResult({
      maxPrice: Math.round(maxPrice),
      maxPrincipal: Math.round(maxPrincipal),
      totalInterest: Math.round(totalInterest),
      totalPayments: Math.round(totalPayments)
    });
  };

  useEffect(() => {
    calculateAffordability();
  }, [targetMonthly, affordDownPayment, affordTerm, affordApr]);

  // --- Tab 3: Trade Parity State & Calculation ---
  const [userCarValue, setUserCarValue] = useState(25000);
  const [targetCarValue, setTargetCarValue] = useState(32000);
  const [deliveryRequired, setDeliveryRequired] = useState(true);
  const [parityResult, setParityResult] = useState(null);

  const calculateParity = () => {
    const difference = targetCarValue - userCarValue;
    const isPaying = difference > 0;
    const bootAmount = Math.abs(difference);

    // Escrow fees typically 1.5% of parity amount, min $150
    const escrowFee = Math.max(150, Math.round(bootAmount * 0.015));
    const deliveryFee = deliveryRequired ? 450 : 0;
    const totalBalance = bootAmount + escrowFee + deliveryFee;

    setParityResult({
      difference,
      isPaying,
      bootAmount,
      escrowFee,
      deliveryFee,
      totalBalance
    });
  };

  useEffect(() => {
    calculateParity();
  }, [userCarValue, targetCarValue, deliveryRequired]);

  // --- Tab 4: Pre-Qualification State & Verification ---
  const [creditScore, setCreditScore] = useState("720");
  const [income, setIncome] = useState(75000);
  const [employment, setEmployment] = useState("employed");
  const [preQualApproved, setPreQualApproved] = useState(false);
  const [preQualRate, setPreQualRate] = useState(null);
  const [submittingPreQual, setSubmittingPreQual] = useState(false);

  const handlePreQualSubmit = (e) => {
    e.preventDefault();
    setSubmittingPreQual(true);
    setTimeout(() => {
      setSubmittingPreQual(false);
      setPreQualApproved(true);
      const scoreNum = parseInt(creditScore);
      if (scoreNum >= 750) setPreQualRate(5.2);
      else if (scoreNum >= 680) setPreQualRate(6.1);
      else if (scoreNum >= 600) setPreQualRate(7.9);
      else setPreQualRate(10.5);
      toast.success("Pre-Qualification Approved!");
    }, 1000);
  };

  // --- Saved estimates mutations ---
  const saveEstimateMutation = useMutation({
    mutationFn: async () => {
      const savedEstimates = user.saved_financing_estimates || [];
      const newEstimate = {
        id: Date.now().toString(),
        vehicle_info: `${loanPrice.toLocaleString()} Auto Loan`,
        vehicle_price: loanPrice,
        down_payment: loanDownPayment,
        loan_term_months: loanTerm,
        interest_rate: loanApr,
        monthly_payment: loanResult.monthlyPayment,
        total_interest: loanResult.totalInterest,
        total_cost: loanResult.totalCost,
        created_at: new Date().toISOString(),
      };

      await base44.auth.updateMe({
        saved_financing_estimates: [...savedEstimates, newEstimate]
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user']);
      base44.auth.me().then(setUser);
      toast.success('Loan estimate saved to your profile!');
    },
  });

  const deleteSavedEstimate = useMutation({
    mutationFn: async (estimateId) => {
      const savedEstimates = user.saved_financing_estimates || [];
      const updated = savedEstimates.filter(e => e.id !== estimateId);
      await base44.auth.updateMe({ saved_financing_estimates: updated });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user']);
      base44.auth.me().then(setUser);
      toast.success('Estimate deleted.');
    },
  });

  if (!user) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#08090c]">
        <div className="w-8 h-8 border-4 border-white/10 border-t-amber-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  const savedEstimates = user.saved_financing_estimates || [];

  return (
    <div className="min-h-screen bg-[#08090c] p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">Financial Center</h1>
            <p className="text-neutral-500 font-medium">Estimate monthly auto loans, check trade valuations, and secure escrow transfers.</p>
          </div>
          <Badge className="bg-amber-100 text-amber-800 border-none font-bold px-3.5 py-1.5 rounded-full text-xs">
            Verified Stripe Escrow Partner
          </Badge>
        </div>

        {/* Financial Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 bg-white/[0.05] rounded-2xl w-full md:w-auto overflow-x-auto scrollbar-none">
          {[
            { id: "calculator", label: "Auto Loan Calculator", icon: Calculator },
            { id: "affordability", label: "Affordability Estimator", icon: TrendingUp },
            { id: "parity", label: "Swap Parity & Escrow", icon: ArrowRightLeft },
            { id: "prequal", label: "Mock Pre-Qualification", icon: ShieldCheck },
            { id: "accounts", label: "Stripe & Direct Links", icon: CreditCard },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 text-xs md:text-sm font-bold px-5 py-2.5 rounded-xl whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-amber-400 text-black shadow-md scale-[1.02]"
                    : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tab 1: Loan Calculator */}
            {activeTab === "calculator" && (
              <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white/[0.04]">
                <CardHeader className="bg-gradient-to-r from-amber-500/10 to-orange-500/10">
                  <CardTitle className="text-xl font-extrabold text-white">Auto Loan Payment Calculator</CardTitle>
                  <CardDescription>Determine your exact monthly auto payments based on price, interest, and terms.</CardDescription>
                </CardHeader>
                <CardContent className="p-6 md:p-8 space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <DollarSign className="w-4 h-4 text-neutral-500" />
                        Vehicle Value / Price
                      </Label>
                      <Input
                        type="number"
                        value={loanPrice}
                        onChange={(e) => setLoanPrice(Math.max(0, parseInt(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-amber-500 font-bold"
                      />
                    </div>
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <DollarSign className="w-4 h-4 text-neutral-500" />
                        Down Payment
                      </Label>
                      <Input
                        type="number"
                        value={loanDownPayment}
                        onChange={(e) => setLoanDownPayment(Math.max(0, parseInt(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-amber-500 font-bold"
                      />
                    </div>
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <Calendar className="w-4 h-4 text-neutral-500" />
                        Loan Term (Months)
                      </Label>
                      <Select value={loanTerm.toString()} onValueChange={(val) => setLoanTerm(parseInt(val))}>
                        <SelectTrigger className="rounded-xl border-white/10 font-bold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-white/10">
                          <SelectItem value="24">24 Months (2 years)</SelectItem>
                          <SelectItem value="36">36 Months (3 years)</SelectItem>
                          <SelectItem value="48">48 Months (4 years)</SelectItem>
                          <SelectItem value="60">60 Months (5 years)</SelectItem>
                          <SelectItem value="72">72 Months (6 years)</SelectItem>
                          <SelectItem value="84">84 Months (7 years)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <Percent className="w-4 h-4 text-neutral-500" />
                        Annual Interest Rate (APR %)
                      </Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={loanApr}
                        onChange={(e) => setLoanApr(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-amber-500 font-bold"
                      />
                    </div>
                  </div>

                  {loanResult && (
                    <div className="space-y-6 pt-6 border-t border-white/10">
                      <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white p-6 rounded-2xl shadow-lg shadow-orange-500/10">
                        <p className="text-sm font-semibold opacity-95">Estimated Monthly Payment</p>
                        <p className="text-4xl font-extrabold mt-1">${loanResult.monthlyPayment.toLocaleString()}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="bg-[#08090c] p-4 rounded-xl border border-white/10">
                          <p className="text-xs text-neutral-500 font-semibold mb-1">Principal</p>
                          <p className="text-lg font-bold text-white">${loanResult.principal.toLocaleString()}</p>
                        </div>
                        <div className="bg-[#08090c] p-4 rounded-xl border border-white/10">
                          <p className="text-xs text-neutral-500 font-semibold mb-1">Interest</p>
                          <p className="text-lg font-bold text-orange-600">${loanResult.totalInterest.toLocaleString()}</p>
                        </div>
                        <div className="bg-[#08090c] p-4 rounded-xl border border-white/10">
                          <p className="text-xs text-neutral-500 font-semibold mb-1">Total Cost</p>
                          <p className="text-lg font-bold text-white">${loanResult.totalCost.toLocaleString()}</p>
                        </div>
                      </div>

                      <Button
                        onClick={() => saveEstimateMutation.mutate()}
                        disabled={saveEstimateMutation.isPending}
                        className="w-full bg-amber-400 hover:bg-amber-300 text-black rounded-xl py-5 font-bold shadow-md hover:shadow-lg transition-all"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {saveEstimateMutation.isPending ? "Saving..." : "Save This Estimate to Profile"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab 2: Affordability Estimator */}
            {activeTab === "affordability" && (
              <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white/[0.04]">
                <CardHeader className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10">
                  <CardTitle className="text-xl font-extrabold text-white">Affordability Estimator</CardTitle>
                  <CardDescription>Determine the maximum vehicle value you can afford based on a target monthly budget.</CardDescription>
                </CardHeader>
                <CardContent className="p-6 md:p-8 space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <DollarSign className="w-4 h-4 text-neutral-500" />
                        Target Monthly Budget
                      </Label>
                      <Input
                        type="number"
                        value={targetMonthly}
                        onChange={(e) => setTargetMonthly(Math.max(0, parseInt(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-blue-500 font-bold"
                      />
                    </div>
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <DollarSign className="w-4 h-4 text-neutral-500" />
                        Available Down Payment
                      </Label>
                      <Input
                        type="number"
                        value={affordDownPayment}
                        onChange={(e) => setAffordDownPayment(Math.max(0, parseInt(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-blue-500 font-bold"
                      />
                    </div>
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <Calendar className="w-4 h-4 text-neutral-500" />
                        Desired Term
                      </Label>
                      <Select value={affordTerm.toString()} onValueChange={(val) => setAffordTerm(parseInt(val))}>
                        <SelectTrigger className="rounded-xl border-white/10 font-bold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-white/10">
                          <SelectItem value="24">24 Months (2 years)</SelectItem>
                          <SelectItem value="36">36 Months (3 years)</SelectItem>
                          <SelectItem value="48">48 Months (4 years)</SelectItem>
                          <SelectItem value="60">60 Months (5 years)</SelectItem>
                          <SelectItem value="72">72 Months (6 years)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <Percent className="w-4 h-4 text-neutral-500" />
                        Estimated APR %
                      </Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={affordApr}
                        onChange={(e) => setAffordApr(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-blue-500 font-bold"
                      />
                    </div>
                  </div>

                  {affordResult && (
                    <div className="space-y-6 pt-6 border-t border-white/10">
                      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-6 rounded-2xl shadow-lg">
                        <p className="text-sm font-semibold opacity-95">Affordable Vehicle Value Range</p>
                        <p className="text-4xl font-extrabold mt-1">${affordResult.maxPrice.toLocaleString()}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="bg-[#08090c] p-4 rounded-xl border border-white/10">
                          <p className="text-xs text-neutral-500 font-semibold mb-1">Max Loan Amount</p>
                          <p className="text-lg font-bold text-white">${affordResult.maxPrincipal.toLocaleString()}</p>
                        </div>
                        <div className="bg-[#08090c] p-4 rounded-xl border border-white/10">
                          <p className="text-xs text-neutral-500 font-semibold mb-1">Total Loan Interest</p>
                          <p className="text-lg font-bold text-orange-600">${affordResult.totalInterest.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab 3: Trade Parity */}
            {activeTab === "parity" && (
              <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white/[0.04]">
                <CardHeader className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10">
                  <CardTitle className="text-xl font-extrabold text-white">Trade Parity & Escrow Calculator</CardTitle>
                  <CardDescription>Determine transaction balance, Stripe escrow fees, and logistics matching between swap cars.</CardDescription>
                </CardHeader>
                <CardContent className="p-6 md:p-8 space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <DollarSign className="w-4 h-4 text-neutral-500" />
                        Your Vehicle Value
                      </Label>
                      <Input
                        type="number"
                        value={userCarValue}
                        onChange={(e) => setUserCarValue(Math.max(0, parseInt(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-emerald-500 font-bold"
                      />
                    </div>
                    <div>
                      <Label className="flex items-center gap-1.5 font-bold mb-2 text-neutral-300">
                        <DollarSign className="w-4 h-4 text-neutral-500" />
                        Target Vehicle Value
                      </Label>
                      <Input
                        type="number"
                        value={targetCarValue}
                        onChange={(e) => setTargetCarValue(Math.max(0, parseInt(e.target.value) || 0))}
                        className="rounded-xl border-white/10 focus:ring-emerald-500 font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-[#08090c] border rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-white">Include Safe Delivery logistics?</p>
                      <p className="text-xs text-neutral-500">Auto-calculate secure flatbed delivery to client address.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={deliveryRequired}
                      onChange={(e) => setDeliveryRequired(e.target.checked)}
                      className="w-5 h-5 accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  {parityResult && (
                    <div className="space-y-6 pt-6 border-t border-white/10">
                      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-6 rounded-2xl shadow-lg">
                        <p className="text-sm font-semibold opacity-95">
                          {parityResult.isPaying ? "Pay to Target Owner (Cash Boot)" : "Receive from Target Owner (Cash Boot)"}
                        </p>
                        <p className="text-4xl font-extrabold mt-1">${parityResult.bootAmount.toLocaleString()}</p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between text-sm py-1">
                          <span className="text-neutral-500">Stripe Escrow Fee (1.5%):</span>
                          <span className="font-bold text-white">${parityResult.escrowFee}</span>
                        </div>
                        <div className="flex justify-between text-sm py-1">
                          <span className="text-neutral-500">Flatbed Shipping & Parity Inspection:</span>
                          <span className="font-bold text-white">${parityResult.deliveryFee}</span>
                        </div>
                        <div className="flex justify-between text-base font-extrabold pt-3 border-t">
                          <span className="text-white">Total Transaction Balance:</span>
                          <span className="text-emerald-600">${parityResult.totalBalance.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab 4: Pre-Qualification */}
            {activeTab === "prequal" && (
              <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white/[0.04]">
                <CardHeader className="bg-gradient-to-r from-purple-500/10 to-fuchsia-500/10">
                  <CardTitle className="text-xl font-extrabold text-white">Instant Pre-Qualification Checker</CardTitle>
                  <CardDescription>Enter basic details to check pre-qualified rates instantly. No impact on credit score.</CardDescription>
                </CardHeader>
                <CardContent className="p-6 md:p-8">
                  {preQualApproved ? (
                    <div className="text-center py-10 space-y-6">
                      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                        <ShieldCheck className="w-10 h-10" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-extrabold text-white">Congratulations! You're Pre-Qualified!</h3>
                        <p className="text-neutral-500">Your mock profile is pre-approved for tier-1 automotive lending.</p>
                      </div>
                      <div className="bg-[#08090c] p-6 rounded-2xl inline-block border border-white/10">
                        <p className="text-xs text-neutral-500 font-semibold uppercase">Pre-Approved Interest Rate (APR)</p>
                        <p className="text-5xl font-black text-slate-950 mt-1">{preQualRate}%</p>
                      </div>
                      <div className="grid md:grid-cols-3 gap-4 text-xs font-bold text-neutral-400">
                        <div className="bg-white/[0.04] p-3 border rounded-xl">Chase Auto (5.2% APR)</div>
                        <div className="bg-white/[0.04] p-3 border rounded-xl">Capital One Auto (6.1% APR)</div>
                        <div className="bg-white/[0.04] p-3 border rounded-xl">SwapEx Direct Finance (5.9% APR)</div>
                      </div>
                      <Button 
                        variant="ghost" 
                        onClick={() => setPreQualApproved(false)}
                        className="text-amber-600"
                      >
                        Reset Check
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handlePreQualSubmit} className="space-y-6">
                      <div className="grid sm:grid-cols-2 gap-6">
                        <div>
                          <Label className="flex items-center gap-1.5 font-bold mb-2">
                            Estimated Credit Score
                          </Label>
                          <Select value={creditScore} onValueChange={setCreditScore}>
                            <SelectTrigger className="rounded-xl border-white/10 font-bold">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-white/10">
                              <SelectItem value="780">Excellent (750 - 850)</SelectItem>
                              <SelectItem value="720">Good (690 - 749)</SelectItem>
                              <SelectItem value="640">Fair (620 - 689)</SelectItem>
                              <SelectItem value="550">Rebuilding (Under 620)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="flex items-center gap-1.5 font-bold mb-2">
                            Annual Gross Income ($)
                          </Label>
                          <Input
                            type="number"
                            value={income}
                            onChange={(e) => setIncome(parseInt(e.target.value) || 0)}
                            className="rounded-xl border-white/10 font-bold"
                          />
                        </div>
                        <div>
                          <Label className="flex items-center gap-1.5 font-bold mb-2">
                            Employment Status
                          </Label>
                          <Select value={employment} onValueChange={setEmployment}>
                            <SelectTrigger className="rounded-xl border-white/10 font-bold">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-white/10">
                              <SelectItem value="employed">Full-Time Employed</SelectItem>
                              <SelectItem value="self_employed">Self-Employed / Business</SelectItem>
                              <SelectItem value="retired">Retired / Other Income</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={submittingPreQual}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-xl py-5 font-bold shadow-md hover:shadow-lg transition-all"
                      >
                        {submittingPreQual ? "Submitting Check..." : "Apply Pre-Qualification"}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tab 5: Linked Accounts & Stripe */}
            {activeTab === "accounts" && (
              <div className="space-y-6">
                <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white/[0.04]">
                  <CardHeader className="bg-gradient-to-r from-indigo-500/10 to-blue-500/10">
                    <CardTitle className="text-xl font-extrabold text-white">Connected Accounts & Stripe Status</CardTitle>
                    <CardDescription>Manage your direct bank accounts, Stripe billing integrations, and payout credentials.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 md:p-8 space-y-6">
                    <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center">
                          ✓
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-950">Stripe Escrow Connected</p>
                          <p className="text-xs text-neutral-500">Donna Freeman (Verified Account)</p>
                        </div>
                      </div>
                      <Badge className="bg-emerald-500 text-white border-none">Active</Badge>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#08090c] border border-white/10 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-400 text-black rounded-xl flex items-center justify-center text-xs font-black">
                          PLAID
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-950">Chase Savings - **** 9283</p>
                          <p className="text-xs text-neutral-500">Balance: $45,820 USD (Pre-Approved)</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-neutral-400">Primary Payout</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Visual Direct Navigation Links Section */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <Link to="/SaleTransactions" className="block group">
                    <Card className="border border-white/10 rounded-2xl hover:border-amber-500 transition-all p-5 flex items-center justify-between shadow-sm hover:shadow-md bg-white/[0.04]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-amber-400/10 rounded-xl flex items-center justify-center text-amber-600 group-hover:bg-amber-400 group-hover:text-black transition-all">
                          💸
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-white">Sale Transactions</h4>
                          <p className="text-xs text-neutral-500">Track pending or past sales</p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-amber-600 transition-colors" />
                    </Card>
                  </Link>

                  <Link to="/Agreements" className="block group">
                    <Card className="border border-white/10 rounded-2xl hover:border-amber-500 transition-all p-5 flex items-center justify-between shadow-sm hover:shadow-md bg-white/[0.04]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-all">
                          📄
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-white">Swap Agreements</h4>
                          <p className="text-xs text-neutral-500">View and sign swap contracts</p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-blue-600 transition-colors" />
                    </Card>
                  </Link>

                  <Link to="/SaleAgreements" className="block group">
                    <Card className="border border-white/10 rounded-2xl hover:border-amber-500 transition-all p-5 flex items-center justify-between shadow-sm hover:shadow-md bg-white/[0.04]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 group-hover:bg-purple-500 group-hover:text-white transition-all">
                          ✍️
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-white">Purchase Agreements</h4>
                          <p className="text-xs text-neutral-500">Review bills of sale contracts</p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-purple-600 transition-colors" />
                    </Card>
                  </Link>

                  <Link to="/ManageSubscription" className="block group">
                    <Card className="border border-white/10 rounded-2xl hover:border-amber-500 transition-all p-5 flex items-center justify-between shadow-sm hover:shadow-md bg-white/[0.04]">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                          ⚙️
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-white">Manage Subscription</h4>
                          <p className="text-xs text-neutral-500">Change plan tiers or bills</p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-emerald-600 transition-colors" />
                    </Card>
                  </Link>
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Saved Estimates */}
          <div>
            <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white/[0.04] sticky top-28">
              <CardHeader className="border-b border-white/10">
                <CardTitle className="text-lg font-extrabold text-white">Saved Estimates ({savedEstimates.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4 max-h-[620px] overflow-y-auto">
                {savedEstimates.length === 0 ? (
                  <div className="text-center py-12 text-neutral-500">
                    <Calculator className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">No saved estimates yet</p>
                    <p className="text-xs mt-1">Calculated payments can be saved here for instant garage estimates.</p>
                  </div>
                ) : (
                  savedEstimates.map((estimate) => (
                    <Card key={estimate.id} className="border border-white/10/90 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="font-extrabold text-white text-sm">{estimate.vehicle_info}</p>
                          <p className="text-[10px] text-neutral-500 mt-0.5">{new Date(estimate.created_at).toLocaleDateString()}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteSavedEstimate.mutate(estimate.id)}
                          className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-3 rounded-xl my-3 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-neutral-500 block font-bold leading-none">Est. Monthly</span>
                          <span className="text-xl font-extrabold">${estimate.monthly_payment.toLocaleString()}</span>
                        </div>
                        <span className="text-[10px] text-neutral-500 font-bold">{estimate.loan_term_months} Months</span>
                      </div>

                      <div className="space-y-1 text-xs text-neutral-400 font-medium">
                        <div className="flex justify-between">
                          <span>Amount Borrowed:</span>
                          <span className="text-white font-bold">${estimate.vehicle_price?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Interest APR:</span>
                          <span className="text-white font-bold">{estimate.interest_rate}%</span>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

        </div>

      </div>
    </div>
  );
}