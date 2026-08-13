import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Filter, RotateCcw } from "lucide-react";

export default function AdvancedFilters({ filters, onFilterChange, onReset, showPrice = false, defaultExpanded = true }) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const handleFilterChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.bodyType !== 'all') count++;
    if (filters.fuelType !== 'all') count++;
    if (filters.transmission !== 'all') count++;
    if (filters.condition && filters.condition.length > 0) count++;
    if (filters.carfaxVerified) count++;
    if (filters.minPrice || filters.maxPrice) count++;
    if (filters.minMileage || filters.maxMileage) count++;
    if (filters.minYear || filters.maxYear) count++;
    if (filters.make) count++;
    if (filters.model) count++;
    if (filters.drivetrain) count++;
    if (filters.color) count++;
    if (filters.optionType && filters.optionType !== 'all') count++;
    if (filters.location) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-amber-600" />
            <CardTitle className="text-lg">Advanced Filters</CardTitle>
            {activeFiltersCount > 0 && (
              <Badge className="bg-amber-500 text-white">
                {activeFiltersCount} active
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onReset();
            }}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="space-y-6 pt-0">
          {/* Option Type Filter */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Option Type</Label>
            <Select 
              value={filters.optionType || 'all'} 
              onValueChange={(value) => handleFilterChange('optionType', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Option Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Option Types</SelectItem>
                <SelectItem value="swap">🔄 Car Swap</SelectItem>
                <SelectItem value="marketplace">💎 Direct Sale</SelectItem>
                <SelectItem value="escrow">🛡️ Escrow & Delivery</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Current Location Filter */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Current Location</Label>
            <Input
              type="text"
              placeholder="City, State or Zip"
              value={filters.location || ''}
              onChange={(e) => handleFilterChange('location', e.target.value || null)}
            />
          </div>

          {/* Price Range */}
          {showPrice && (
            <div>
              <Label className="text-sm font-semibold mb-3 block">Price Range</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-slate-600">Min Price</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={filters.minPrice || ''}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value ? parseInt(e.target.value) : null)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-600">Max Price</Label>
                  <Input
                    type="number"
                    placeholder="No limit"
                    value={filters.maxPrice || ''}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseInt(e.target.value) : null)}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Mileage Range */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">Mileage Range</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-slate-600">Min Mileage</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={filters.minMileage || ''}
                  onChange={(e) => handleFilterChange('minMileage', e.target.value ? parseInt(e.target.value) : null)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-600">Max Mileage</Label>
                <Input
                  type="number"
                  placeholder="No limit"
                  value={filters.maxMileage || ''}
                  onChange={(e) => handleFilterChange('maxMileage', e.target.value ? parseInt(e.target.value) : null)}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Year Range */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">Year Range</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-slate-600">Min Year</Label>
                <Input
                  type="number"
                  placeholder="1990"
                  value={filters.minYear || ''}
                  onChange={(e) => handleFilterChange('minYear', e.target.value ? parseInt(e.target.value) : null)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs text-slate-600">Max Year</Label>
                <Input
                  type="number"
                  placeholder={new Date().getFullYear().toString()}
                  value={filters.maxYear || ''}
                  onChange={(e) => handleFilterChange('maxYear', e.target.value ? parseInt(e.target.value) : null)}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Body Type */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Body Type</Label>
            <Select value={filters.bodyType} onValueChange={(value) => handleFilterChange('bodyType', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Body Types</SelectItem>
                <SelectItem value="sedan">Sedan</SelectItem>
                <SelectItem value="suv">SUV</SelectItem>
                <SelectItem value="truck">Truck</SelectItem>
                <SelectItem value="van">Van</SelectItem>
                <SelectItem value="coupe">Coupe</SelectItem>
                <SelectItem value="minivan">Minivan</SelectItem>
                <SelectItem value="wagon">Wagon</SelectItem>
                <SelectItem value="convertible">Convertible</SelectItem>
                <SelectItem value="sports_car">Sports Car</SelectItem>
                <SelectItem value="luxury">Luxury</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Transmission */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Transmission</Label>
            <Select value={filters.transmission} onValueChange={(value) => handleFilterChange('transmission', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Transmissions</SelectItem>
                <SelectItem value="automatic">Automatic</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
                <SelectItem value="cvt">CVT</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Fuel Type */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Fuel Type</Label>
            <Select value={filters.fuelType} onValueChange={(value) => handleFilterChange('fuelType', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Fuel Types</SelectItem>
                <SelectItem value="gasoline">Gasoline</SelectItem>
                <SelectItem value="diesel">Diesel</SelectItem>
                <SelectItem value="electric">Electric</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="plug-in-hybrid">Plug-in Hybrid</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Make */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Make</Label>
            <Select value={filters.make || 'all'} onValueChange={(value) => handleFilterChange('make', value === 'all' ? null : value)}>
              <SelectTrigger>
                <SelectValue placeholder="All Makes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Makes</SelectItem>
                <SelectItem value="Toyota">Toyota</SelectItem>
                <SelectItem value="Honda">Honda</SelectItem>
                <SelectItem value="Ford">Ford</SelectItem>
                <SelectItem value="Chevrolet">Chevrolet</SelectItem>
                <SelectItem value="BMW">BMW</SelectItem>
                <SelectItem value="Mercedes-Benz">Mercedes-Benz</SelectItem>
                <SelectItem value="Audi">Audi</SelectItem>
                <SelectItem value="Lexus">Lexus</SelectItem>
                <SelectItem value="Nissan">Nissan</SelectItem>
                <SelectItem value="Tesla">Tesla</SelectItem>
                <SelectItem value="Volkswagen">Volkswagen</SelectItem>
                <SelectItem value="Subaru">Subaru</SelectItem>
                <SelectItem value="Mazda">Mazda</SelectItem>
                <SelectItem value="Hyundai">Hyundai</SelectItem>
                <SelectItem value="Kia">Kia</SelectItem>
                <SelectItem value="Jeep">Jeep</SelectItem>
                <SelectItem value="Ram">Ram</SelectItem>
                <SelectItem value="GMC">GMC</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Model */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Model</Label>
            <Input
              type="text"
              placeholder="e.g., Camry, Civic, Model 3"
              value={filters.model || ''}
              onChange={(e) => handleFilterChange('model', e.target.value || null)}
            />
          </div>

          {/* Drivetrain */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Drivetrain</Label>
            <Select value={filters.drivetrain || 'all'} onValueChange={(value) => handleFilterChange('drivetrain', value === 'all' ? null : value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Drivetrains</SelectItem>
                <SelectItem value="FWD">Front-Wheel Drive (FWD)</SelectItem>
                <SelectItem value="RWD">Rear-Wheel Drive (RWD)</SelectItem>
                <SelectItem value="AWD">All-Wheel Drive (AWD)</SelectItem>
                <SelectItem value="4WD">Four-Wheel Drive (4WD)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Color */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Color</Label>
            <Select value={filters.color || 'all'} onValueChange={(value) => handleFilterChange('color', value === 'all' ? null : value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Colors</SelectItem>
                <SelectItem value="Black">Black</SelectItem>
                <SelectItem value="White">White</SelectItem>
                <SelectItem value="Silver">Silver</SelectItem>
                <SelectItem value="Gray">Gray</SelectItem>
                <SelectItem value="Red">Red</SelectItem>
                <SelectItem value="Blue">Blue</SelectItem>
                <SelectItem value="Green">Green</SelectItem>
                <SelectItem value="Brown">Brown</SelectItem>
                <SelectItem value="Gold">Gold</SelectItem>
                <SelectItem value="Orange">Orange</SelectItem>
                <SelectItem value="Yellow">Yellow</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Condition */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">Condition</Label>
            <div className="space-y-2">
              {['excellent', 'very_good', 'good', 'fair'].map((condition) => (
                <label key={condition} className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={filters.condition?.includes(condition)}
                    onCheckedChange={(checked) => {
                      const current = filters.condition || [];
                      handleFilterChange(
                        'condition',
                        checked
                          ? [...current, condition]
                          : current.filter(c => c !== condition)
                      );
                    }}
                  />
                  <span className="text-sm capitalize">{condition.replace('_', ' ')}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Carfax Verified */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={filters.carfaxVerified}
                onCheckedChange={(checked) => handleFilterChange('carfaxVerified', checked)}
              />
              <span className="text-sm font-semibold">Carfax/VinAudit Verified Only</span>
            </label>
          </div>

          {/* Quick Price Presets */}
          {showPrice && (
            <div>
              <Label className="text-sm font-semibold mb-3 block">Quick Price Filters</Label>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Under $10k', min: null, max: 10000 },
                  { label: '$10k-$20k', min: 10000, max: 20000 },
                  { label: '$20k-$35k', min: 20000, max: 35000 },
                  { label: '$35k-$50k', min: 35000, max: 50000 },
                  { label: '$50k+', min: 50000, max: null },
                ].map((preset) => (
                  <Button
                    key={preset.label}
                    variant="outline"
                    size="sm"
                    className={`text-xs ${
                      filters.minPrice === preset.min && filters.maxPrice === preset.max
                        ? 'bg-amber-100 border-amber-500 text-amber-700'
                        : ''
                    }`}
                    onClick={() => {
                      onFilterChange({ ...filters, minPrice: preset.min, maxPrice: preset.max });
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
 
          {/* Quick Mileage Presets */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">Quick Mileage Filters</Label>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Under 30k', min: null, max: 30000 },
                { label: '30k-60k', min: 30000, max: 60000 },
                { label: '60k-100k', min: 60000, max: 100000 },
                { label: '100k+', min: 100000, max: null },
              ].map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="sm"
                  className={`text-xs ${
                    filters.minMileage === preset.min && filters.maxMileage === preset.max
                      ? 'bg-amber-100 border-amber-500 text-amber-700'
                      : ''
                  }`}
                  onClick={() => {
                    onFilterChange({ ...filters, minMileage: preset.min, maxMileage: preset.max });
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}