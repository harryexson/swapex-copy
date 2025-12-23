import React from "react";
import { useCompare } from "../components/compare/CompareContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  GitCompare, 
  X, 
  Car, 
  Gauge, 
  Calendar, 
  Fuel, 
  Settings, 
  DollarSign,
  Check,
  Minus,
  ArrowLeft,
  Plus
} from "lucide-react";
import { motion } from "framer-motion";

export default function CompareVehiclesPage() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  const getPrimaryPhoto = (photos) => {
    if (photos?.exterior_front?.[0]) return photos.exterior_front[0];
    if (photos?.exterior_sides?.[0]) return photos.exterior_sides[0];
    return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800';
  };

  const formatValue = (value, type = 'text') => {
    if (value === undefined || value === null) return <Minus className="w-4 h-4 text-slate-300" />;
    if (type === 'number') return value.toLocaleString();
    if (type === 'currency') return `$${value.toLocaleString()}`;
    if (type === 'boolean') return value ? <Check className="w-5 h-5 text-emerald-500" /> : <Minus className="w-4 h-4 text-slate-300" />;
    return value;
  };

  const getConditionColor = (condition) => {
    const colors = {
      excellent: 'bg-emerald-100 text-emerald-800',
      very_good: 'bg-blue-100 text-blue-800',
      good: 'bg-amber-100 text-amber-800',
      fair: 'bg-orange-100 text-orange-800'
    };
    return colors[condition] || 'bg-slate-100 text-slate-800';
  };

  // Find best values for highlighting
  const getBestValue = (key, type = 'low') => {
    const values = compareList.map(v => v[key]).filter(v => v !== undefined && v !== null);
    if (values.length === 0) return null;
    return type === 'low' ? Math.min(...values) : Math.max(...values);
  };

  const lowestMileage = getBestValue('mileage', 'low');
  const highestValue = getBestValue('estimated_value', 'high') || getBestValue('asking_price', 'high');
  const newestYear = getBestValue('year', 'high');

  const ComparisonRow = ({ label, icon: Icon, getValue, highlight = null }) => (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] border-b border-slate-100 last:border-0">
      <div className="flex items-center gap-2 p-4 bg-slate-50 font-medium text-slate-700">
        {Icon && <Icon className="w-4 h-4 text-slate-500" />}
        {label}
      </div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${compareList.length}, 1fr)` }}>
        {compareList.map((vehicle, idx) => {
          const value = getValue(vehicle);
          const isHighlighted = highlight && highlight(vehicle, value);
          return (
            <div 
              key={vehicle.id} 
              className={`p-4 text-center border-l border-slate-100 first:border-l-0 ${isHighlighted ? 'bg-emerald-50' : ''}`}
            >
              {value}
            </div>
          );
        })}
      </div>
    </div>
  );

  if (compareList.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="border-none shadow-lg">
            <CardContent className="p-16 text-center">
              <GitCompare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-900 mb-2">No Vehicles to Compare</h2>
              <p className="text-slate-600 mb-6">
                Add vehicles from the browse page to compare them side by side.
              </p>
              <Link to={createPageUrl("Browse")}>
                <Button className="bg-amber-500 hover:bg-amber-600">
                  <Car className="w-4 h-4 mr-2" />
                  Browse Vehicles
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Browse")}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <GitCompare className="w-8 h-8 text-blue-600" />
                Compare Vehicles
              </h1>
              <p className="text-slate-600">Comparing {compareList.length} vehicles side by side</p>
            </div>
          </div>
          <Button variant="outline" onClick={clearCompare}>
            Clear All
          </Button>
        </div>

        {/* Vehicle Headers */}
        <Card className="border-none shadow-lg mb-6 overflow-hidden">
          <div className="grid" style={{ gridTemplateColumns: `200px repeat(${compareList.length}, 1fr)` }}>
            <div className="p-4 bg-slate-100"></div>
            {compareList.map((vehicle, idx) => (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative p-4 border-l border-slate-200 first:border-l-0"
              >
                <button
                  onClick={() => removeFromCompare(vehicle.id)}
                  className="absolute top-2 right-2 p-1 bg-slate-100 rounded-full hover:bg-slate-200 z-10"
                >
                  <X className="w-4 h-4 text-slate-600" />
                </button>
                <img
                  src={getPrimaryPhoto(vehicle.photos)}
                  alt={`${vehicle.year} ${vehicle.make}`}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h3 className="text-xl font-bold text-slate-900 text-center">
                  {vehicle.year} {vehicle.make}
                </h3>
                <p className="text-slate-600 text-center mb-2">{vehicle.model}</p>
                <div className="text-center">
                  <Badge className={getConditionColor(vehicle.condition)}>
                    {vehicle.condition?.replace('_', ' ')}
                  </Badge>
                </div>
                {(vehicle.estimated_value || vehicle.asking_price) && (
                  <p className="text-2xl font-bold text-amber-600 text-center mt-3">
                    ${(vehicle.estimated_value || vehicle.asking_price).toLocaleString()}
                  </p>
                )}
              </motion.div>
            ))}
            {compareList.length < 4 && (
              <Link 
                to={createPageUrl("Browse")} 
                className="flex flex-col items-center justify-center p-8 border-l border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded-full flex items-center justify-center mb-3">
                  <Plus className="w-8 h-8 text-slate-400" />
                </div>
                <span className="text-slate-600 font-medium">Add Vehicle</span>
              </Link>
            )}
          </div>
        </Card>

        {/* Comparison Table */}
        <Card className="border-none shadow-lg overflow-hidden">
          <div className="bg-slate-900 text-white p-4">
            <h2 className="font-semibold">Specifications</h2>
          </div>
          
          <ComparisonRow
            label="Year"
            icon={Calendar}
            getValue={(v) => (
              <span className={v.year === newestYear ? 'font-bold text-emerald-600' : ''}>
                {v.year}
                {v.year === newestYear && <Badge className="ml-2 bg-emerald-100 text-emerald-800 text-xs">Newest</Badge>}
              </span>
            )}
          />
          
          <ComparisonRow
            label="Mileage"
            icon={Gauge}
            getValue={(v) => (
              <span className={v.mileage === lowestMileage ? 'font-bold text-emerald-600' : ''}>
                {v.mileage?.toLocaleString()} mi
                {v.mileage === lowestMileage && <Badge className="ml-2 bg-emerald-100 text-emerald-800 text-xs">Lowest</Badge>}
              </span>
            )}
          />
          
          <ComparisonRow
            label="Body Type"
            icon={Car}
            getValue={(v) => <span className="capitalize">{v.body_type?.replace('_', ' ')}</span>}
          />
          
          <ComparisonRow
            label="Transmission"
            icon={Settings}
            getValue={(v) => <span className="capitalize">{v.transmission}</span>}
          />
          
          <ComparisonRow
            label="Fuel Type"
            icon={Fuel}
            getValue={(v) => <span className="capitalize">{v.fuel_type?.replace('-', ' ')}</span>}
          />
          
          <ComparisonRow
            label="Color"
            getValue={(v) => <span className="capitalize">{v.color || '-'}</span>}
          />

          <div className="bg-slate-900 text-white p-4">
            <h2 className="font-semibold">Value & Verification</h2>
          </div>
          
          <ComparisonRow
            label="Price/Value"
            icon={DollarSign}
            getValue={(v) => {
              const price = v.estimated_value || v.asking_price;
              return price ? (
                <span className="font-bold text-slate-900">${price.toLocaleString()}</span>
              ) : (
                <Minus className="w-4 h-4 text-slate-300 mx-auto" />
              );
            }}
          />
          
          <ComparisonRow
            label="VinAudit Verified"
            getValue={(v) => formatValue(v.vinaudit_verified || v.carfax_verified, 'boolean')}
          />
          
          <ComparisonRow
            label="Ownership Verified"
            getValue={(v) => formatValue(v.ownership_verification?.ownership_confirmed, 'boolean')}
          />

          <div className="bg-slate-900 text-white p-4">
            <h2 className="font-semibold">Disclosures</h2>
          </div>
          
          <ComparisonRow
            label="Accidents Reported"
            getValue={(v) => v.disclosures?.accidents ? (
              <span className="text-red-600">Yes</span>
            ) : (
              <span className="text-emerald-600">None Reported</span>
            )}
          />
          
          <ComparisonRow
            label="Modifications"
            getValue={(v) => v.disclosures?.modifications ? (
              <span className="text-amber-600">Yes</span>
            ) : (
              <span className="text-slate-600">Stock</span>
            )}
          />
          
          <ComparisonRow
            label="Mechanical Issues"
            getValue={(v) => v.disclosures?.mechanical_issues ? (
              <span className="text-red-600">Yes</span>
            ) : (
              <span className="text-emerald-600">None Reported</span>
            )}
          />
        </Card>

        {/* Action Buttons */}
        <div className="mt-8 grid gap-4" style={{ gridTemplateColumns: `repeat(${compareList.length}, 1fr)` }}>
          {compareList.map((vehicle) => (
            <Link 
              key={vehicle.id} 
              to={`${createPageUrl("VehicleDetails")}?id=${vehicle.id}`}
              className="block"
            >
              <Button className="w-full bg-amber-500 hover:bg-amber-600 py-6">
                View {vehicle.year} {vehicle.make} Details
              </Button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}