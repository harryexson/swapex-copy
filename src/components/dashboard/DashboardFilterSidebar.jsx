import React, { useState } from "react";
import { 
  ChevronDown, 
  ChevronUp, 
  RotateCcw, 
  Info, 
  Sparkles, 
  Check,
  Search,
  Filter,
  DollarSign,
  ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function DashboardFilterSidebar({
  filters,
  onFilterChange,
  onReset,
  className = "",
  totalResults = 0
}) {
  // Accordion open/close states (default open for key ones like in the screenshot)
  const [openSections, setOpenSections] = useState({
    distance: true,
    condition: true,
    brand: true,
    bodyStyle: true,
    pricePayment: true,
    vehicleCondition: false,
    mileageYear: true,
  });

  // Payment Calculator state
  const [paymentMode, setPaymentMode] = useState("finance"); // 'finance' or 'cash'
  const [downPayment, setDownPayment] = useState(filters.downPayment || 2500);
  const [monthlyPayment, setMonthlyPayment] = useState(filters.monthlyPayment || 400);
  const [creditScore, setCreditScore] = useState(filters.creditScore || "very_good"); // 'excellent', 'very_good', 'good', 'fair'
  const [termLength, setTermLength] = useState(filters.termLength || 72); // months

  const toggleSection = (sectionKey) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  // Calculate dynamic buying power based on payment, down payment, term, and credit APR
  const calculateBuyingPower = () => {
    if (paymentMode === "cash") {
      return (filters.maxPrice || 35000);
    }
    const aprMap = {
      excellent: 0.052,
      very_good: 0.065,
      good: 0.089,
      fair: 0.125,
    };
    const apr = aprMap[creditScore] || 0.065;
    const monthlyRate = apr / 12;
    const n = termLength;
    
    // Principal supported by monthly payment: P = M * [(1 - (1+r)^-n) / r]
    const loanAmount = monthlyPayment * ((1 - Math.pow(1 + monthlyRate, -n)) / monthlyRate);
    const buyingPower = Math.round(loanAmount + downPayment);
    return Math.max(buyingPower, 5000);
  };

  const estBuyingPower = calculateBuyingPower();

  const handleBrandSelect = (brandName) => {
    const current = filters.selectedBrands || [];
    const updated = current.includes(brandName)
      ? current.filter((b) => b !== brandName)
      : [...current, brandName];
    onFilterChange("selectedBrands", updated);
  };

  const handleBodyStyleSelect = (style) => {
    const current = filters.selectedBodyStyles || [];
    const updated = current.includes(style)
      ? current.filter((s) => s !== style)
      : [...current, style];
    onFilterChange("selectedBodyStyles", updated);
  };

  const handleConditionSelect = (cond) => {
    const current = filters.selectedConditions || [];
    const updated = current.includes(cond)
      ? current.filter((c) => c !== cond)
      : [...current, cond];
    onFilterChange("selectedConditions", updated);
  };

  const popularBrands = [
    "Acura", "Audi", "BMW", "Cadillac", "Chevrolet", "Ford", 
    "Honda", "Hyundai", "Mazda", "Mercedes-Benz", "Porsche", "Tesla", "Toyota"
  ];

  const bodyStyles = [
    "Hatchback", "Sedan", "SUV", "Coupe", "Truck", "Electric", "Convertible", "Wagon"
  ];

  return (
    <div className={`w-full bg-white/[0.04] rounded-3xl p-5 border border-white/10 shadow-[0_4px_25px_rgba(0,0,0,0.03)] space-y-4 ${className}`}>
      
      {/* Sidebar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Filter className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white leading-none">Filters</h2>
            <span className="text-[11px] text-neutral-500 font-medium">Refine listings</span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-xs text-neutral-500 hover:text-white h-8 px-2"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          Reset
        </Button>
      </div>

      {/* Accordion Item 1: Distance */}
      <div className="border-b border-white/10 pb-3">
        <button
          onClick={() => toggleSection("distance")}
          className="w-full flex items-center justify-between py-2 text-sm font-semibold text-white hover:text-amber-600 transition-colors"
        >
          <span>Distance</span>
          {openSections.distance ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>

        {openSections.distance && (
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Radius:</span>
              <span className="font-bold text-white">
                {filters.distanceRadius === 500 ? "Nationwide" : `Within ${filters.distanceRadius || 50} miles`}
              </span>
            </div>
            <Slider
              value={[filters.distanceRadius || 50]}
              onValueChange={([val]) => onFilterChange("distanceRadius", val)}
              min={10}
              max={500}
              step={10}
              className="py-1"
            />
            <div className="flex items-center gap-1.5 justify-between">
              {[25, 50, 100, 500].map((r) => (
                <button
                  key={r}
                  onClick={() => onFilterChange("distanceRadius", r)}
                  className={`text-[11px] py-1 px-2 rounded-lg font-medium transition-all ${
                    (filters.distanceRadius || 50) === r
                      ? "bg-amber-400 text-black"
                      : "bg-white/[0.03] text-neutral-400 hover:bg-white/[0.06]"
                  }`}
                >
                  {r === 500 ? "All" : `${r}mi`}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Accordion Item 2: Car Condition */}
      <div className="border-b border-white/10 pb-3">
        <button
          onClick={() => toggleSection("condition")}
          className="w-full flex items-center justify-between py-2 text-sm font-semibold text-white hover:text-amber-600 transition-colors"
        >
          <span>Car Condition</span>
          {openSections.condition ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>

        {openSections.condition && (
          <div className="pt-2 space-y-2">
            {[
              { id: "new", label: "New Cars" },
              { id: "cpo", label: "Certified Pre-Owned" },
              { id: "used_excellent", label: "Used - Excellent" },
              { id: "used_good", label: "Used - Good Condition" },
            ].map((item) => {
              const checked = (filters.selectedConditions || []).includes(item.id);
              return (
                <label
                  key={item.id}
                  className="flex items-center gap-2.5 text-xs text-neutral-300 hover:text-white cursor-pointer select-none"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => handleConditionSelect(item.id)}
                    className="rounded-md"
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Accordion Item 3: Brand & Model */}
      <div className="border-b border-white/10 pb-3">
        <button
          onClick={() => toggleSection("brand")}
          className="w-full flex items-center justify-between py-2 text-sm font-semibold text-white hover:text-amber-600 transition-colors"
        >
          <span>Brand & Model</span>
          {openSections.brand ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>

        {openSections.brand && (
          <div className="pt-2 space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
              <Input
                placeholder="Search make or model..."
                value={filters.modelSearch || ""}
                onChange={(e) => onFilterChange("modelSearch", e.target.value)}
                className="h-8 pl-8 text-xs rounded-xl bg-white/[0.03] border-white/10"
              />
            </div>
            
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              {popularBrands.map((brand) => {
                const active = (filters.selectedBrands || []).includes(brand);
                return (
                  <button
                    key={brand}
                    onClick={() => handleBrandSelect(brand)}
                    className={`text-[11px] px-2.5 py-1 rounded-full font-medium transition-all ${
                      active
                        ? "bg-amber-400 text-black shadow-sm"
                        : "bg-white/[0.06] text-neutral-400 hover:bg-white/10"
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Accordion Item 4: Body Style */}
      <div className="border-b border-white/10 pb-3">
        <button
          onClick={() => toggleSection("bodyStyle")}
          className="w-full flex items-center justify-between py-2 text-sm font-semibold text-white hover:text-amber-600 transition-colors"
        >
          <span>Body Style</span>
          {openSections.bodyStyle ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>

        {openSections.bodyStyle && (
          <div className="pt-2 grid grid-cols-2 gap-1.5">
            {bodyStyles.map((style) => {
              const active = (filters.selectedBodyStyles || []).includes(style.toLowerCase());
              return (
                <button
                  key={style}
                  onClick={() => handleBodyStyleSelect(style.toLowerCase())}
                  className={`text-xs py-1.5 px-2 rounded-xl text-left font-medium transition-all flex items-center justify-between ${
                    active
                      ? "bg-amber-50 text-amber-900 border border-amber-200 font-semibold"
                      : "bg-white/[0.03] text-neutral-400 hover:bg-white/[0.06] border border-transparent"
                  }`}
                >
                  <span>{style}</span>
                  {active && <Check className="w-3 h-3 text-amber-600" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Accordion Item 5: Price & Payment (Inspiration centerpiece!) */}
      <div className="border-b border-white/10 pb-3">
        <button
          onClick={() => toggleSection("pricePayment")}
          className="w-full flex items-center justify-between py-2 text-sm font-semibold text-white hover:text-amber-600 transition-colors"
        >
          <span>Price & Payment</span>
          {openSections.pricePayment ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>

        {openSections.pricePayment && (
          <div className="pt-2 space-y-3.5">
            {/* Toggle: Finance vs Cash */}
            <div className="grid grid-cols-2 p-1 bg-white/[0.06] rounded-full">
              <button
                onClick={() => {
                  setPaymentMode("finance");
                  onFilterChange("paymentMode", "finance");
                }}
                className={`py-1.5 text-xs font-bold rounded-full transition-all ${
                  paymentMode === "finance"
                    ? "bg-[#C4F000] text-slate-950 shadow-sm"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                Finance
              </button>
              <button
                onClick={() => {
                  setPaymentMode("cash");
                  onFilterChange("paymentMode", "cash");
                }}
                className={`py-1.5 text-xs font-bold rounded-full transition-all ${
                  paymentMode === "cash"
                    ? "bg-[#C4F000] text-slate-950 shadow-sm"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                Cash
              </button>
            </div>

            {paymentMode === "finance" ? (
              <>
                {/* Down Payment Selector */}
                <div className="bg-white/[0.03] p-2.5 rounded-2xl border border-white/10">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-neutral-500 font-medium">Down Payment</span>
                    <span className="font-bold text-white">${downPayment.toLocaleString()}</span>
                  </div>
                  <Slider
                    value={[downPayment]}
                    onValueChange={([val]) => {
                      setDownPayment(val);
                      onFilterChange("downPayment", val);
                    }}
                    min={0}
                    max={15000}
                    step={250}
                  />
                  <div className="flex justify-between text-[10px] text-neutral-500 mt-1">
                    <span>$0</span>
                    <span>$5k</span>
                    <span>$10k</span>
                    <span>$15k</span>
                  </div>
                </div>

                {/* Monthly Payment Selector */}
                <div className="bg-white/[0.03] p-2.5 rounded-2xl border border-white/10">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-neutral-500 font-medium">Monthly Payment</span>
                    <span className="font-bold text-white">${monthlyPayment}/mo</span>
                  </div>
                  <Slider
                    value={[monthlyPayment]}
                    onValueChange={([val]) => {
                      setMonthlyPayment(val);
                      onFilterChange("monthlyPayment", val);
                    }}
                    min={150}
                    max={1500}
                    step={25}
                  />
                  <div className="flex justify-between text-[10px] text-neutral-500 mt-1">
                    <span>$150</span>
                    <span>$500</span>
                    <span>$1,000</span>
                    <span>$1,500</span>
                  </div>
                </div>

                {/* Credit Score Selector */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-neutral-400">Credit Score</label>
                  <select
                    value={creditScore}
                    onChange={(e) => {
                      setCreditScore(e.target.value);
                      onFilterChange("creditScore", e.target.value);
                    }}
                    className="w-full h-8 text-xs rounded-xl bg-white/[0.03] border border-white/10 px-2.5 text-white font-medium outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="excellent">Excellent (800+)</option>
                    <option value="very_good">Very Good (740 - 799)</option>
                    <option value="good">Good (670 - 739)</option>
                    <option value="fair">Fair (580 - 669)</option>
                  </select>
                </div>

                {/* Term Length */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-neutral-400">Term Length</label>
                  <select
                    value={termLength}
                    onChange={(e) => {
                      setTermLength(Number(e.target.value));
                      onFilterChange("termLength", Number(e.target.value));
                    }}
                    className="w-full h-8 text-xs rounded-xl bg-white/[0.03] border border-white/10 px-2.5 text-white font-medium outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value={36}>36 Months</option>
                    <option value={48}>48 Months</option>
                    <option value={60}>60 Months</option>
                    <option value={72}>72 Months</option>
                    <option value={84}>84 Months</option>
                  </select>
                </div>

                {/* Est. Buying Power Card (Exact inspiration design!) */}
                <div className="bg-[#FAFDEB] border border-[#E1F3A5] rounded-2xl p-3.5 text-center transition-all hover:shadow-sm">
                  <div className="flex items-center justify-center gap-1 text-neutral-400 text-xs font-medium mb-1">
                    <span>Est. Buying Power</span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-3.5 h-3.5 text-neutral-500 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs">
                          Estimated vehicle price you can afford based on ${monthlyPayment}/mo payment, ${downPayment.toLocaleString()} down, and {termLength} month loan terms.
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <div className="text-2xl font-black text-white">
                    ${estBuyingPower.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-neutral-500 font-medium">
                    Vehicles under this amount match your budget
                  </span>
                </div>
              </>
            ) : (
              /* Cash Price Filter */
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-500">Max Budget:</span>
                  <span className="font-bold text-white">${(filters.maxPrice || 50000).toLocaleString()}</span>
                </div>
                <Slider
                  value={[filters.maxPrice || 50000]}
                  onValueChange={([val]) => onFilterChange("maxPrice", val)}
                  min={5000}
                  max={150000}
                  step={2500}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Accordion Item 6: Vehicle Verification & Trust */}
      <div className="border-b border-white/10 pb-3">
        <button
          onClick={() => toggleSection("vehicleCondition")}
          className="w-full flex items-center justify-between py-2 text-sm font-semibold text-white hover:text-amber-600 transition-colors"
        >
          <span>Vehicle Verification</span>
          {openSections.vehicleCondition ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>

        {openSections.vehicleCondition && (
          <div className="pt-2 space-y-2">
            <label className="flex items-center gap-2.5 text-xs text-neutral-300 hover:text-white cursor-pointer select-none">
              <Checkbox
                checked={filters.carfaxVerified || false}
                onCheckedChange={(c) => onFilterChange("carfaxVerified", !!c)}
                className="rounded-md"
              />
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Carfax & VinAudit Verified
              </span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-neutral-300 hover:text-white cursor-pointer select-none">
              <Checkbox
                checked={filters.cleanTitleOnly || false}
                onCheckedChange={(c) => onFilterChange("cleanTitleOnly", !!c)}
                className="rounded-md"
              />
              <span>Clean Title Only</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-neutral-300 hover:text-white cursor-pointer select-none">
              <Checkbox
                checked={filters.singleOwner || false}
                onCheckedChange={(c) => onFilterChange("singleOwner", !!c)}
                className="rounded-md"
              />
              <span>Single Owner</span>
            </label>
          </div>
        )}
      </div>

      {/* Accordion Item 7: Mileage & Year */}
      <div className="pb-1">
        <button
          onClick={() => toggleSection("mileageYear")}
          className="w-full flex items-center justify-between py-2 text-sm font-semibold text-white hover:text-amber-600 transition-colors"
        >
          <span>Mileage & Year</span>
          {openSections.mileageYear ? (
            <ChevronUp className="w-4 h-4 text-neutral-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          )}
        </button>

        {openSections.mileageYear && (
          <div className="pt-2 space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                <span>Max Mileage:</span>
                <span className="font-bold text-white">
                  {filters.maxMileage ? `${filters.maxMileage.toLocaleString()} mi` : "Any Mileage"}
                </span>
              </div>
              <Slider
                value={[filters.maxMileage || 120000]}
                onValueChange={([val]) => onFilterChange("maxMileage", val >= 120000 ? null : val)}
                min={10000}
                max={120000}
                step={5000}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                <span>Min Year:</span>
                <span className="font-bold text-white">
                  {filters.minYear || 2016}
                </span>
              </div>
              <Slider
                value={[filters.minYear || 2016]}
                onValueChange={([val]) => onFilterChange("minYear", val)}
                min={2010}
                max={2026}
                step={1}
              />
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
