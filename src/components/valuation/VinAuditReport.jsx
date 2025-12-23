import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Loader2, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Car,
  DollarSign,
  History,
  Shield,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function VinAuditReport({ vin, onReportLoaded }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportType, setReportType] = useState('basic');

  const getReport = async (type = 'basic') => {
    if (!vin || vin.length !== 17) {
      setError('Valid 17-character VIN required');
      return;
    }

    setLoading(true);
    setError(null);
    setReportType(type);

    try {
      const response = await base44.functions.invoke('getVinAuditReport', {
        vin,
        reportType: type
      });
      
      if (response.data.success) {
        setReport(response.data);
        onReportLoaded?.(response.data);
      } else {
        setError(response.data.error || 'Failed to fetch report');
      }
    } catch (err) {
      setError('Failed to get VinAudit report. Please try again.');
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

  if (!report && !loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">VinAudit Report</h4>
                <p className="text-sm text-slate-500">Vehicle history & market value</p>
              </div>
            </div>
          </div>

          {!vin || vin.length !== 17 ? (
            <Alert>
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>
                Enter a valid 17-character VIN to get the vehicle report.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="flex gap-3">
              <Button
                onClick={() => getReport('basic')}
                variant="outline"
                className="flex-1"
              >
                <Car className="w-4 h-4 mr-2" />
                Basic Report
              </Button>
              <Button
                onClick={() => getReport('full')}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                <History className="w-4 h-4 mr-2" />
                Full History
              </Button>
            </div>
          )}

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
            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-3" />
            <p className="text-slate-600">Fetching VinAudit report...</p>
            <p className="text-sm text-slate-400">VIN: {vin}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <CardTitle className="text-lg">VinAudit Report</CardTitle>
            </div>
            <Badge className="bg-white/20 text-white">
              VIN: {vin}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <Tabs defaultValue="overview">
            <TabsList className="mb-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              {report.specifications && <TabsTrigger value="specs">Specifications</TabsTrigger>}
              {report.marketValue && <TabsTrigger value="value">Market Value</TabsTrigger>}
              {report.history && <TabsTrigger value="history">History</TabsTrigger>}
            </TabsList>

            <TabsContent value="overview">
              {/* Risk Indicators */}
              {report.riskIndicators && (
                <div className="mb-6">
                  <h4 className="font-semibold text-slate-900 mb-3">Risk Assessment</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <RiskBadge 
                      label="Accidents" 
                      hasIssue={report.riskIndicators.hasAccidents} 
                    />
                    <RiskBadge 
                      label="Salvage Title" 
                      hasIssue={report.riskIndicators.hasSalvageTitle} 
                    />
                    <RiskBadge 
                      label="Theft Record" 
                      hasIssue={report.riskIndicators.hasTheftRecord} 
                    />
                    <RiskBadge 
                      label="Open Recalls" 
                      hasIssue={report.riskIndicators.hasOpenRecalls} 
                    />
                    <RiskBadge 
                      label="Liens" 
                      hasIssue={report.riskIndicators.hasLiens} 
                    />
                    <RiskBadge 
                      label="Odometer Issues" 
                      hasIssue={report.riskIndicators.odometerIssues} 
                    />
                  </div>
                </div>
              )}

              {/* Quick Stats */}
              {report.marketValue && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-emerald-50 rounded-xl p-4 text-center">
                    <p className="text-xs text-emerald-600 mb-1">Market Value</p>
                    <p className="text-xl font-bold text-emerald-900">
                      {formatCurrency(report.marketValue.mean)}
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <p className="text-xs text-blue-600 mb-1">Below Average</p>
                    <p className="text-xl font-bold text-blue-900">
                      {formatCurrency(report.marketValue.below)}
                    </p>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-4 text-center">
                    <p className="text-xs text-amber-600 mb-1">Above Average</p>
                    <p className="text-xl font-bold text-amber-900">
                      {formatCurrency(report.marketValue.above)}
                    </p>
                  </div>
                </div>
              )}

              {report.specifications && (
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(report.specifications).slice(0, 8).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-500 capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="text-sm font-medium text-slate-900">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="specs">
              {report.specifications && (
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(report.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-sm text-slate-500 capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="text-sm font-medium text-slate-900">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="value">
              {report.marketValue && (
                <div className="space-y-4">
                  <div className="text-center py-6 bg-slate-50 rounded-xl">
                    <DollarSign className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">Estimated Market Value</p>
                    <p className="text-4xl font-bold text-slate-900">
                      {formatCurrency(report.marketValue.mean)}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">
                      Based on {report.marketValue.count} comparable sales in last {report.marketValue.period} days
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 rounded-xl p-4">
                      <p className="text-sm text-blue-600">Below Market</p>
                      <p className="text-2xl font-bold text-blue-900">
                        {formatCurrency(report.marketValue.below)}
                      </p>
                      <p className="text-xs text-blue-500">Good deal price</p>
                    </div>
                    <div className="bg-amber-50 rounded-xl p-4">
                      <p className="text-sm text-amber-600">Above Market</p>
                      <p className="text-2xl font-bold text-amber-900">
                        {formatCurrency(report.marketValue.above)}
                      </p>
                      <p className="text-xs text-amber-500">Premium price</p>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history">
              {report.history && (
                <div className="space-y-4">
                  {report.history.titleRecords?.length > 0 && (
                    <HistorySection title="Title Records" items={report.history.titleRecords} />
                  )}
                  {report.history.accidents?.length > 0 && (
                    <HistorySection title="Accident Records" items={report.history.accidents} isWarning />
                  )}
                  {report.history.recalls?.length > 0 && (
                    <HistorySection title="Recalls" items={report.history.recalls} />
                  )}
                  {report.history.odometer?.length > 0 && (
                    <HistorySection title="Odometer Readings" items={report.history.odometer} />
                  )}
                  {Object.values(report.history).every(arr => arr.length === 0) && (
                    <div className="text-center py-8 text-slate-500">
                      <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                      <p>No significant history records found</p>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
            <p className="text-xs text-slate-400">
              Report powered by VinAudit
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => getReport(reportType === 'basic' ? 'full' : 'basic')}
            >
              {reportType === 'basic' ? 'Get Full Report' : 'Refresh'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function RiskBadge({ label, hasIssue }) {
  return (
    <div className={`flex items-center gap-2 p-3 rounded-lg ${
      hasIssue ? 'bg-red-50' : 'bg-emerald-50'
    }`}>
      {hasIssue ? (
        <XCircle className="w-4 h-4 text-red-500" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
      )}
      <span className={`text-sm font-medium ${
        hasIssue ? 'text-red-700' : 'text-emerald-700'
      }`}>
        {label}
      </span>
    </div>
  );
}

function HistorySection({ title, items, isWarning = false }) {
  return (
    <div>
      <h5 className={`font-medium mb-2 flex items-center gap-2 ${
        isWarning ? 'text-red-700' : 'text-slate-900'
      }`}>
        {isWarning && <AlertTriangle className="w-4 h-4" />}
        {title} ({items.length})
      </h5>
      <div className="space-y-2">
        {items.slice(0, 5).map((item, idx) => (
          <div key={idx} className={`p-3 rounded-lg text-sm ${
            isWarning ? 'bg-red-50 text-red-800' : 'bg-slate-50 text-slate-700'
          }`}>
            {typeof item === 'object' ? JSON.stringify(item) : item}
          </div>
        ))}
        {items.length > 5 && (
          <p className="text-sm text-slate-500">
            +{items.length - 5} more records
          </p>
        )}
      </div>
    </div>
  );
}