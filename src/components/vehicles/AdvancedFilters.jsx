import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Filter, RotateCcw, ChevronDown, ChevronUp, Repeat, Car, MapPin, DollarSign, ShieldCheck } from "lucide-react";

export default function AdvancedFilters({ 
  filters, 
  onFilterChange, 
  onReset, 
  showPrice = true, 
  showSwapCriteria = true, 
  defaultExpanded = true 
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [activeTab, setActiveTab] = useState("vehicle"); // "vehicle" | "swap" | "location"

  const handleFilterChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const toggleCondition = (cond) => {
    const current = filters.condition || [];
    const updated = current.includes(cond)
      ? current.filter(c => c !== cond)
      : [...current, cond];
    handleFilterChange('condition', updated);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.bodyType && filters.bodyType !== 'all') count++;
    if (filters.fuelType && filters.fuelType !== 'all') count++;
    if (filters.transmission && filters.transmission !== 'all') count++;
    if (filters.condition && filters.condition.length > 0) count += filters.condition.length;
    if (filters.carfaxVerified) count++;
    if (filters.minPrice || filters.maxPrice) count++;
    if (filters.minMileage || filters.maxMileage) count++;
    if (filters.minYear || filters.maxYear) count++;
    if (filters.make) count++;
    if (filters.model) count++;
    if (filters.trim) count++;
    if (filters.drivetrain) count++;
    if (filters.engine) count++;
    if (filters.color) count++;
    if (filters.doors) count++;
    if (filters.seats) count++;
    if (filters.sellerType && filters.sellerType !== 'all') count++;
    if (filters.country) count++;
    if (filters.state) count++;
    if (filters.city) count++;
    if (filters.distanceRadius && filters.distanceRadius !== 'all') count++;
    // Swap criteria
    if (filters.targetMake) count++;
    if (filters.targetModel) count++;
    if (filters.targetYear) count++;
    if (filters.targetBodyType && filters.targetBodyType !== 'all') count++;
    if (filters.swapType && filters.swapType !== 'all') count++;
    if (filters.swapWindow && filters.swapWindow !== 'all') count++;
    if (filters.deliveryRequired) count++;
    if (filters.collectionRequired) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  const bodyStyles = [
    { value: 'all', label: 'All Body Styles' },
    { value: 'coupe', label: 'Coupe' },
    { value: 'sedan', label: 'Sedan' },
    { value: 'suv', label: 'SUV / Crossover' },
    { value: 'truck', label: 'Truck' },
    { value: 'convertible', label: 'Convertible' },
    { value: 'wagon', label: 'Wagon' },
    { value: 'hatchback', label: 'Hatchback' },
    { value: 'van', label: 'Van / Minivan' },
  ];

  const fuelTypes = [
    { value: 'all', label: 'All Fuel Types' },
    { value: 'gasoline', label: 'Gasoline' },
    { value: 'electric', label: 'Electric (EV)' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'plug-in_hybrid', label: 'Plug-in Hybrid' },
    { value: 'diesel', label: 'Diesel' },
  ];

  const transmissionTypes = [
    { value: 'all', label: 'All Transmissions' },
    { value: 'automatic', label: 'Automatic' },
    { value: 'manual', label: 'Manual' },
    { value: 'dual-clutch', label: 'Dual-Clutch (DCT)' },
    { value: 'cvt', label: 'CVT' },
  ];

  const drivetrains = [
    { value: 'all', label: 'All Drivetrains' },
    { value: 'AWD', label: 'All-Wheel Drive (AWD)' },
    { value: '4WD', label: 'Four-Wheel Drive (4WD)' },
    { value: 'RWD', label: 'Rear-Wheel Drive (RWD)' },
    { value: 'FWD', label: 'Front-Wheel Drive (FWD)' },
  ];

  const swapTypes = [
    { value: 'all', label: 'All Swap Types' },
    { value: 'Direct Swap', label: '🔄 Direct Swap (Even Value)' },
    { value: 'Swap + Cash', label: '💵 Swap + Cash Parity' },
    { value: 'Marketplace Sale', label: '💎 Marketplace Sale' },
    { value: 'Escrow Purchase', label: '🛡️ Escrow Guaranteed Purchase' },
    { value: 'Dealer Assisted', label: '🏢 Dealer Assisted Trade' },
  ];

  const swapWindows = [
    { value: 'all', label: 'Any Swap Window' },
    { value: 'Immediate', label: '⚡ Immediate (1-2 Days)' },
    { value: '7 Days', label: '📅 Within 7 Days' },
    { value: '14 Days', label: '📅 Within 14 Days' },
    { value: '30 Days', label: '📅 Within 30 Days' },
    { value: 'Flexible', label: '✨ Flexible Timeline' },
  ];

  return (
    <Card className="bg-white/[0.03] backdrop-blur-xl border-white/10 text-white rounded-2xl shadow-xl overflow-hidden">
      <CardHeader className="p-4 cursor-pointer hover:bg-white/[0.05] transition-colors" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Filter className="w-4 h-4 text-amber-400" />
            <CardTitle className="text-sm font-bold text-white uppercase tracking-wider">Advanced Filters</CardTitle>
            {activeFiltersCount > 0 && (
              <Badge className="bg-amber-400 text-black font-bold text-[10px] px-2 py-0.5">
                {activeFiltersCount} active
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onReset();
              }}
              className="text-xs text-neutral-500 hover:text-amber-400 h-7 px-2"
            >
              <RotateCcw className="w-3 h-3 mr-1" /> Reset
            </Button>
            {isExpanded ? <ChevronUp className="w-4 h-4 text-neutral-500" /> : <ChevronDown className="w-4 h-4 text-neutral-500" />}
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="p-4 pt-0 space-y-5">
          {/* Sub-Tabs Selector */}
          <div className="grid grid-cols-3 gap-1 bg-white/[0.05] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab("vehicle")}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === "vehicle" ? 'bg-amber-400 text-black shadow-sm' : 'text-neutral-500 hover:text-white'
              }`}
            >
              Vehicle Specs
            </button>
            {showSwapCriteria && (
              <button
                type="button"
                onClick={() => setActiveTab("swap")}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                  activeTab === "swap" ? 'bg-amber-400 text-black shadow-sm' : 'text-neutral-500 hover:text-white'
                }`}
              >
                Swap Targets
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("location")}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === "location" ? 'bg-amber-400 text-black shadow-sm' : 'text-neutral-500 hover:text-white'
              }`}
            >
              Location & Trust
            </button>
          </div>

          {/* TAB 1: VEHICLE SPECIFICATIONS */}
          {activeTab === "vehicle" && (
            <div className="space-y-4">
              {/* Make & Model */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Make</Label>
                  <Input
                    placeholder="e.g. Porsche, BMW"
                    value={filters.make || ''}
                    onChange={(e) => handleFilterChange('make', e.target.value || null)}
                    className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                  />
                </div>
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Model / Trim</Label>
                  <Input
                    placeholder="e.g. 911, M4, Turbo"
                    value={filters.model || ''}
                    onChange={(e) => handleFilterChange('model', e.target.value || null)}
                    className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                  />
                </div>
              </div>

              {/* Body Style & Fuel */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Body Style</Label>
                  <Select value={filters.bodyType || 'all'} onValueChange={(v) => handleFilterChange('bodyType', v)}>
                    <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                      <SelectValue placeholder="Body Style" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                      {bodyStyles.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Fuel Type</Label>
                  <Select value={filters.fuelType || 'all'} onValueChange={(v) => handleFilterChange('fuelType', v)}>
                    <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                      <SelectValue placeholder="Fuel Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                      {fuelTypes.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Transmission & Drivetrain */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Transmission</Label>
                  <Select value={filters.transmission || 'all'} onValueChange={(v) => handleFilterChange('transmission', v)}>
                    <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                      <SelectValue placeholder="Transmission" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                      {transmissionTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Drivetrain</Label>
                  <Select value={filters.drivetrain || 'all'} onValueChange={(v) => handleFilterChange('drivetrain', v)}>
                    <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                      <SelectValue placeholder="Drivetrain" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                      {drivetrains.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Year Range */}
              <div>
                <Label className="text-[11px] text-neutral-500 block mb-1">Year Range</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="Min Year (e.g. 2020)"
                    value={filters.minYear || ''}
                    onChange={(e) => handleFilterChange('minYear', e.target.value ? parseInt(e.target.value) : null)}
                    className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                  />
                  <Input
                    type="number"
                    placeholder="Max Year (e.g. 2026)"
                    value={filters.maxYear || ''}
                    onChange={(e) => handleFilterChange('maxYear', e.target.value ? parseInt(e.target.value) : null)}
                    className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                  />
                </div>
              </div>

              {/* Price Range */}
              {showPrice && (
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Price / Swap Value Range ($)</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      placeholder="Min Price"
                      value={filters.minPrice || ''}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value ? parseInt(e.target.value) : null)}
                      className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                    />
                    <Input
                      type="number"
                      placeholder="Max Price"
                      value={filters.maxPrice || ''}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseInt(e.target.value) : null)}
                      className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                    />
                  </div>
                </div>
              )}

              {/* Mileage Range */}
              <div>
                <Label className="text-[11px] text-neutral-500 block mb-1">Max Mileage</Label>
                <Input
                  type="number"
                  placeholder="e.g. 30000"
                  value={filters.maxMileage || ''}
                  onChange={(e) => handleFilterChange('maxMileage', e.target.value ? parseInt(e.target.value) : null)}
                  className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                />
              </div>

              {/* Condition Checkboxes */}
              <div>
                <Label className="text-[11px] text-neutral-500 block mb-2">Condition</Label>
                <div className="grid grid-cols-2 gap-2">
                  {['brand_new', 'excellent', 'very_good', 'good'].map((cond) => {
                    const checked = (filters.condition || []).includes(cond);
                    return (
                      <label key={cond} className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleCondition(cond)}
                          className="border-white/20 data-[state=checked]:bg-amber-400 data-[state=checked]:text-white"
                        />
                        <span className="capitalize">{cond.replace('_', ' ')}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SWAP CRITERIA */}
          {activeTab === "swap" && (
            <div className="space-y-4">
              <div>
                <Label className="text-[11px] text-neutral-500 block mb-1">Target Swap Make / Model</Label>
                <Input
                  placeholder="e.g. Ferrari, 911, Corvette"
                  value={filters.targetMake || ''}
                  onChange={(e) => handleFilterChange('targetMake', e.target.value || null)}
                  className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                />
              </div>

              <div>
                <Label className="text-[11px] text-neutral-500 block mb-1">Swap Transaction Type</Label>
                <Select value={filters.swapType || 'all'} onValueChange={(v) => handleFilterChange('swapType', v)}>
                  <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                    <SelectValue placeholder="Swap Type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                    {swapTypes.map(st => <SelectItem key={st.value} value={st.value}>{st.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-[11px] text-neutral-500 block mb-1">Swap Window / Urgency</Label>
                <Select value={filters.swapWindow || 'all'} onValueChange={(v) => handleFilterChange('swapWindow', v)}>
                  <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                    <SelectValue placeholder="Swap Window" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                    {swapWindows.map(sw => <SelectItem key={sw.value} value={sw.value}>{sw.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                  <Checkbox
                    checked={Boolean(filters.deliveryRequired)}
                    onCheckedChange={(checked) => handleFilterChange('deliveryRequired', checked)}
                    className="border-white/20 data-[state=checked]:bg-amber-400 data-[state=checked]:text-white"
                  />
                  <span>Enclosed Delivery Transport Required</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                  <Checkbox
                    checked={Boolean(filters.collectionRequired)}
                    onCheckedChange={(checked) => handleFilterChange('collectionRequired', checked)}
                    className="border-white/20 data-[state=checked]:bg-amber-400 data-[state=checked]:text-white"
                  />
                  <span>Direct Local In-Person Collection Only</span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: LOCATION & TRUST */}
          {activeTab === "location" && (
            <div className="space-y-4">
              <div>
                <Label className="text-[11px] text-neutral-500 block mb-1">City or Metro Hub</Label>
                <Input
                  placeholder="e.g. Chicago, Detroit, Miami, New York"
                  value={filters.city || ''}
                  onChange={(e) => handleFilterChange('city', e.target.value || null)}
                  className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">State / Province</Label>
                  <Input
                    placeholder="e.g. IL, MI, FL, NY"
                    value={filters.state || ''}
                    onChange={(e) => handleFilterChange('state', e.target.value || null)}
                    className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg"
                  />
                </div>
                <div>
                  <Label className="text-[11px] text-neutral-500 block mb-1">Search Radius</Label>
                  <Select value={String(filters.distanceRadius || 'all')} onValueChange={(v) => handleFilterChange('distanceRadius', v)}>
                    <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                      <SelectValue placeholder="Radius" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                      <SelectItem value="all">Nationwide (All)</SelectItem>
                      <SelectItem value="25">Within 25 Miles</SelectItem>
                      <SelectItem value="50">Within 50 Miles</SelectItem>
                      <SelectItem value="100">Within 100 Miles</SelectItem>
                      <SelectItem value="250">Within 250 Miles</SelectItem>
                      <SelectItem value="500">Within 500 Miles</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="text-[11px] text-neutral-500 block mb-1">Seller Type</Label>
                <Select value={filters.sellerType || 'all'} onValueChange={(v) => handleFilterChange('sellerType', v)}>
                  <SelectTrigger className="bg-white/[0.04] border-white/10 text-white text-xs h-8 rounded-lg">
                    <SelectValue placeholder="Seller Type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0d0e12] border-white/10 text-white">
                    <SelectItem value="all">All Sellers (Dealers & Private)</SelectItem>
                    <SelectItem value="dealer">Certified Dealers Only</SelectItem>
                    <SelectItem value="private">Private Collectors Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                  <Checkbox
                    checked={Boolean(filters.carfaxVerified)}
                    onCheckedChange={(checked) => handleFilterChange('carfaxVerified', checked)}
                    className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-white"
                  />
                  <span>VinAudit Verified Vehicles Only</span>
                </label>
              </div>
            </div>
          )}

          {/* Reset button at bottom */}
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="w-full border-white/10 text-neutral-300 hover:text-white text-xs mt-2"
          >
            Clear All Filters
          </Button>
        </CardContent>
      )}
    </Card>
  );
}