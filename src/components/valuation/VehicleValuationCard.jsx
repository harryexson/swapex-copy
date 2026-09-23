import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, DollarSign, TrendingUp, TrendingDown, Minus, RefreshCw, Sparkles, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function VehicleValuationCard({ vehicle, onValueSelect, compact = false }) {
  const [valuation, setValuation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getValuation = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await base44.functions.invoke('getVehicleValuation', {
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        mileage: vehicle.mileage,
        condition: vehicle.condition,
        vin: vehicle.vin,
        fuelType: vehicle.fuel_type,
        transmission: vehicle.transmission,
        bodyType: vehicle.body_type
      });
      setValuation(response.data.valuation);
    } catch (err) {
      setError('Failed to get valuation. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  const getDemandIcon = (demand) => {
    switch (demand) {
      case 'high': return <TrendingUp className="w-4 h-4 text-emerald-500" />;
      case 'low': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-amber-500" />;
    }
  };

  const getDemandColor = (demand) => {
    switch (demand) {
      case 'high': return 'bg-emerald-100 text-emerald-800';
      case 'low': return 'bg-red-100 text-red-800';
      default: return 'bg-amber-100 text-amber-800';
    }
  };

  const getConfidenceColor = (level) => {
    switch (level) {
      case 'high': return 'bg-emerald-100 text-emerald-800';
      case 'low': return 'bg-red-100 text-red-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  if (!valuation && !loading) {
    return (
      <Card className={compact ? "border-dashed" : ""}>
        <CardContent className={compact ? "p-4" : "p-6"}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-gray-900" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">AI Valuation</h4>
                <p className="text-sm text-slate-500">Get estimated market value</p>
              </div>
            </div>
            <Button
              onClick={getValuation}
              disabled={loading}
              className="bg-gray-900 hover:bg-black"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <DollarSign className="w-4 h-4 mr-1" />
                  Get Valuation
                </>
              )}
            </Button>
          </div>
          {error && (
            <p className="text-red-500 text-sm mt-3">{error}</p>
          )}
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-3" />
            <p className="text-slate-600">Analyzing vehicle data...</p>
            <p className="text-sm text-slate-400">This may take a few seconds</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-amber-400 to-amber-600 text-gray-900 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                <CardTitle className="text-lg">AI Valuation Report</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getConfidenceColor(valuation.confidenceLevel)}>
                  {valuation.confidenceLevel} confidence
                </Badge>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={getValuation}
                  className="text-gray-900 hover:bg-white/20"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-6 space-y-6">
            {/* Main Values */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="bg-slate-50 rounded-xl p-4 cursor-help">
                      <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                        Fair Market Value
                        <Info className="w-3 h-3" />
                      </p>
                      <p className="text-xl font-bold text-slate-900">
                        {formatCurrency(valuation.fairMarketValue?.average)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatCurrency(valuation.fairMarketValue?.low)} - {formatCurrency(valuation.fairMarketValue?.high)}
                      </p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Average price in the current market</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-xs text-blue-600 mb-1">Private Sale</p>
                <p className="text-xl font-bold text-blue-900">
                  {formatCurrency(valuation.privatePartySale?.high)}
                </p>
                <p className="text-xs text-blue-400">
                  Low: {formatCurrency(valuation.privatePartySale?.low)}
                </p>
              </div>

              <div className="bg-emerald-50 rounded-xl p-4">
                <p className="text-xs text-emerald-600 mb-1">Trade-In Value</p>
                <p className="text-xl font-bold text-emerald-900">
                  {formatCurrency(valuation.tradeInValue?.high)}
                </p>
                <p className="text-xs text-emerald-600">
                  Low: {formatCurrency(valuation.tradeInValue?.low)}
                </p>
              </div>

              <div 
                className="bg-amber-50 rounded-xl p-4 cursor-pointer hover:bg-amber-100 transition-colors"
                onClick={() => onValueSelect?.(valuation.swapExchangeValue?.recommended)}
              >
                <p className="text-xs text-amber-600 mb-1">Swap Value</p>
                <p className="text-xl font-bold text-amber-900">
                  {formatCurrency(valuation.swapExchangeValue?.recommended)}
                </p>
                <p className="text-xs text-amber-500">
                  {formatCurrency(valuation.swapExchangeValue?.low)} - {formatCurrency(valuation.swapExchangeValue?.high)}
                </p>
                {onValueSelect && (
                  <p className="text-xs text-amber-600 mt-1 font-medium">Click to use</p>
                )}
              </div>
            </div>

            {/* Market Analysis */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Market Demand</span>
                  <Badge className={getDemandColor(valuation.marketDemand)}>
                    {getDemandIcon(valuation.marketDemand)}
                    <span className="ml-1 capitalize">{valuation.marketDemand}</span>
                  </Badge>
                </div>
                
                <div>
                  <p className="text-sm text-slate-600 mb-1">Condition Impact</p>
                  <p className="text-sm text-slate-800">{valuation.conditionAdjustment}</p>
                </div>
                
                <div>
                  <p className="text-sm text-slate-600 mb-1">Mileage Assessment</p>
                  <p className="text-sm text-slate-800">{valuation.mileageAssessment}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Depreciation Outlook</p>
                  <p className="text-sm text-slate-800">{valuation.depreciationOutlook}</p>
                </div>
                
                <div>
                  <p className="text-sm text-slate-600 mb-2">Key Value Factors</p>
                  <div className="flex flex-wrap gap-1">
                    {valuation.keyFactors?.slice(0, 4).map((factor, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {factor}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-sm text-slate-700">{valuation.summary}</p>
            </div>

            <p className="text-xs text-slate-400 text-center">
              AI-generated estimate based on market data. Actual values may vary.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}