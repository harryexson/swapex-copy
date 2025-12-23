import React from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createPageUrl } from "@/utils";
import { Download, DollarSign, CheckCircle2, TrendingUp, Award, AlertCircle } from "lucide-react";

export default function AdminVehicleReportAnalysis() {
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    }).catch(() => setUser(null));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Access denied</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-page { page-break-after: always; }
          body { background: white; }
        }
      `}</style>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 no-print">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Vehicle History Report Provider Analysis</h1>
            <p className="text-slate-600 text-lg">Comprehensive Cost Comparison & Recommendations</p>
            <p className="text-sm text-slate-500 mt-2">Last Updated: December 2024</p>
          </div>
          <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
            <Download className="w-4 h-4 mr-2" />
            Save as PDF
          </Button>
        </div>

        {/* Executive Summary */}
        <Card className="border-none shadow-xl mb-8 print-page">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Award className="w-6 h-6" />
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-lg text-slate-900">Recommended Provider: VinAudit</p>
                  <p className="text-slate-700">
                    VinAudit offers the best value at $2.49-$9.99 per report with NMVTIS certification, 
                    providing 87% cost savings compared to Carfax while maintaining comprehensive data quality.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <DollarSign className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-lg text-slate-900">Annual Cost Projection</p>
                  <p className="text-slate-700">
                    For 500 vehicles/year: VinAudit costs <strong>$1,245</strong> vs Carfax's <strong>$22,495</strong> 
                    — saving <strong>$21,250 annually</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <TrendingUp className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-lg text-slate-900">Implementation Status</p>
                  <p className="text-slate-700">
                    VinAudit is already integrated into the CarSwap codebase for the Premium Marketplace. 
                    No code changes required for Exchange platform implementation.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-emerald-50 border-2 border-emerald-200 rounded-lg">
              <p className="text-emerald-900 font-semibold text-center">
                ✅ Recommendation: Continue using VinAudit and add VINCheck.info as free screening tier
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Top 5 Providers */}
        <Card className="border-none shadow-xl mb-8">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-900 text-white">
            <CardTitle className="text-2xl">Top 5 Cheapest Providers</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              {/* Provider 1 */}
              <div className="p-6 bg-amber-50 border-2 border-amber-400 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-500 text-white rounded-full flex items-center justify-center font-bold">
                      1
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">VINCheck.info</h3>
                      <p className="text-sm text-slate-600">NMVTIS-Approved Government Data</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-emerald-600">FREE</p>
                    <Badge className="bg-emerald-600 text-white mt-1">Best Value</Badge>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-2">✅ Pros:</p>
                    <ul className="text-sm text-slate-600 space-y-1">
                      <li>• Completely free, no credit card needed</li>
                      <li>• Legitimate NMVTIS government data</li>
                      <li>• Good for basic checks and screening</li>
                      <li>• Unlimited reports</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-2">❌ Cons:</p>
                    <ul className="text-sm text-slate-600 space-y-1">
                      <li>• Less comprehensive than paid reports</li>
                      <li>• Basic data only</li>
                      <li>• No service history</li>
                    </ul>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-amber-300">
                  <p className="text-sm font-semibold text-slate-900">Website: <span className="text-blue-600">https://vincheck.info</span></p>
                  <p className="text-sm text-slate-700 mt-1"><strong>Best For:</strong> Free screening tier, multiple vehicle checks, budget-conscious users</p>
                </div>
              </div>

              {/* Provider 2 */}
              <div className="p-6 bg-blue-50 border-2 border-blue-400 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                      2
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">VinAudit</h3>
                      <p className="text-sm text-slate-600">NMVTIS-Approved Comprehensive Reports</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-blue-600">$2.49-$9.99</p>
                    <Badge className="bg-blue-600 text-white mt-1">Recommended</Badge>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg mb-4">
                  <p className="font-semibold text-slate-900 mb-2">Pricing Tiers:</p>
                  <div className="grid md:grid-cols-3 gap-3 text-sm">
                    <div className="text-center p-3 bg-slate-50 rounded">
                      <p className="font-bold text-slate-900">Single Report</p>
                      <p className="text-2xl font-bold text-blue-600">$9.99</p>
                      <p className="text-xs text-slate-600">$4.99 with coupon</p>
                    </div>
                    <div className="text-center p-3 bg-slate-50 rounded">
                      <p className="font-bold text-slate-900">5 Reports</p>
                      <p className="text-2xl font-bold text-blue-600">$19.99</p>
                      <p className="text-xs text-slate-600">$4.00 per report</p>
                    </div>
                    <div className="text-center p-3 bg-blue-100 rounded border-2 border-blue-500">
                      <p className="font-bold text-slate-900">10 Reports</p>
                      <p className="text-2xl font-bold text-blue-600">$24.99</p>
                      <p className="text-xs text-emerald-700 font-semibold">$2.49 per report</p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-amber-100 rounded border border-amber-300">
                    <p className="text-sm font-semibold text-amber-900">
                      🏢 Dealer Program: $20/month + $1 per report (unlimited)
                    </p>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-2">✅ Pros:</p>
                    <ul className="text-sm text-slate-600 space-y-1">
                      <li>• Already integrated in CarSwap code</li>
                      <li>• NMVTIS-approved government certified</li>
                      <li>• 87% cheaper than Carfax</li>
                      <li>• Comprehensive data quality</li>
                      <li>• API available for automation</li>
                      <li>• Professional appearance</li>
                      <li>• Excellent bulk discounts</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-2">Coverage Includes:</p>
                    <ul className="text-sm text-slate-600 space-y-1">
                      <li>• Accident history</li>
                      <li>• Title problems & brands</li>
                      <li>• Odometer fraud detection</li>
                      <li>• Recall information</li>
                      <li>• Market value estimates</li>
                      <li>• Service records</li>
                      <li>• Ownership history</li>
                    </ul>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-blue-300">
                  <p className="text-sm font-semibold text-slate-900">Website: <span className="text-blue-600">https://www.vinaudit.com</span></p>
                  <p className="text-sm text-slate-700 mt-1"><strong>Best For:</strong> Primary platform solution, bulk purchases, comprehensive reports</p>
                </div>
              </div>

              {/* Provider 3 */}
              <div className="p-6 bg-slate-50 border-2 border-slate-300 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-500 text-white rounded-full flex items-center justify-center font-bold">
                      3
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">VINData</h3>
                      <p className="text-sm text-slate-600">NMVTIS-Approved Budget Option</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-slate-600">$3.49</p>
                    <Badge className="bg-slate-600 text-white mt-1">Budget Pick</Badge>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-2">✅ Pros:</p>
                    <ul className="text-sm text-slate-600 space-y-1">
                      <li>• Cheapest comprehensive paid option</li>
                      <li>• NMVTIS-approved</li>
                      <li>• Quick report delivery</li>
                      <li>• Bulk discounts for dealers</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-2">Coverage:</p>
                    <ul className="text-sm text-slate-600 space-y-1">
                      <li>• Full title & history</li>
                      <li>• Lien checks</li>
                      <li>• Basic accident data</li>
                      <li>• Theft records</li>
                    </ul>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-300">
                  <p className="text-sm font-semibold text-slate-900">Website: <span className="text-blue-600">https://www.vindata.com</span></p>
                  <p className="text-sm text-slate-700 mt-1"><strong>Best For:</strong> Extremely high-volume needs, absolute lowest cost</p>
                </div>
              </div>

              {/* Provider 4 */}
              <div className="p-6 bg-slate-50 border border-slate-300 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-400 text-white rounded-full flex items-center justify-center font-bold">
                      4
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">VINSmart</h3>
                      <p className="text-sm text-slate-600">NMVTIS-Approved</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-slate-600">$5.99</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">Full history, vehicle value, recall history, lien/lease check</p>
                <p className="text-sm font-semibold text-slate-900 mt-2">Website: <span className="text-blue-600">https://www.vinsmart.com</span></p>
              </div>

              {/* Provider 5 */}
              <div className="p-6 bg-slate-50 border border-slate-300 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-400 text-white rounded-full flex items-center justify-center font-bold">
                      5
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">VINSCRIBE</h3>
                      <p className="text-sm text-slate-600">Detailed Reports</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-slate-600">$12</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">Comprehensive vehicle history with detailed analysis</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Comparison Table */}
        <Card className="border-none shadow-xl mb-8">
          <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
            <CardTitle className="text-2xl">Provider Comparison Matrix</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-3 text-left font-semibold">Provider</th>
                    <th className="border border-slate-300 p-3 text-center font-semibold">Single Report</th>
                    <th className="border border-slate-300 p-3 text-center font-semibold">5 Reports</th>
                    <th className="border border-slate-300 p-3 text-center font-semibold">10 Reports</th>
                    <th className="border border-slate-300 p-3 text-center font-semibold">Type</th>
                    <th className="border border-slate-300 p-3 text-center font-semibold">NMVTIS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-amber-50">
                    <td className="border border-slate-300 p-3 font-semibold">VINCheck.info</td>
                    <td className="border border-slate-300 p-3 text-center text-emerald-600 font-bold">FREE</td>
                    <td className="border border-slate-300 p-3 text-center text-emerald-600 font-bold">FREE</td>
                    <td className="border border-slate-300 p-3 text-center text-emerald-600 font-bold">FREE</td>
                    <td className="border border-slate-300 p-3 text-center">Basic</td>
                    <td className="border border-slate-300 p-3 text-center">✅</td>
                  </tr>
                  <tr className="bg-blue-50">
                    <td className="border border-slate-300 p-3 font-semibold">VinAudit ⭐</td>
                    <td className="border border-slate-300 p-3 text-center font-bold">$9.99<br/><span className="text-xs text-slate-600">($4.99 w/coupon)</span></td>
                    <td className="border border-slate-300 p-3 text-center font-bold">$19.99<br/><span className="text-xs text-slate-600">($4.00/ea)</span></td>
                    <td className="border border-slate-300 p-3 text-center font-bold text-blue-600">$24.99<br/><span className="text-xs text-emerald-600">($2.49/ea)</span></td>
                    <td className="border border-slate-300 p-3 text-center">Full</td>
                    <td className="border border-slate-300 p-3 text-center">✅</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-3">VINData</td>
                    <td className="border border-slate-300 p-3 text-center font-bold">$3.49</td>
                    <td className="border border-slate-300 p-3 text-center">Bulk pricing</td>
                    <td className="border border-slate-300 p-3 text-center">Bulk pricing</td>
                    <td className="border border-slate-300 p-3 text-center">Full</td>
                    <td className="border border-slate-300 p-3 text-center">✅</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-3">VINSmart</td>
                    <td className="border border-slate-300 p-3 text-center">$5.99</td>
                    <td className="border border-slate-300 p-3 text-center">Discounts</td>
                    <td className="border border-slate-300 p-3 text-center">Discounts</td>
                    <td className="border border-slate-300 p-3 text-center">Full</td>
                    <td className="border border-slate-300 p-3 text-center">✅</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-3">VINSCRIBE</td>
                    <td className="border border-slate-300 p-3 text-center">$12</td>
                    <td className="border border-slate-300 p-3 text-center">—</td>
                    <td className="border border-slate-300 p-3 text-center">—</td>
                    <td className="border border-slate-300 p-3 text-center">Full</td>
                    <td className="border border-slate-300 p-3 text-center">❓</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-3">CheckThatVIN</td>
                    <td className="border border-slate-300 p-3 text-center">$14.99</td>
                    <td className="border border-slate-300 p-3 text-center">—</td>
                    <td className="border border-slate-300 p-3 text-center">—</td>
                    <td className="border border-slate-300 p-3 text-center">Full</td>
                    <td className="border border-slate-300 p-3 text-center">✅</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-3">AutoCheck</td>
                    <td className="border border-slate-300 p-3 text-center">$24.99</td>
                    <td className="border border-slate-300 p-3 text-center">$49.99</td>
                    <td className="border border-slate-300 p-3 text-center">—</td>
                    <td className="border border-slate-300 p-3 text-center">Full</td>
                    <td className="border border-slate-300 p-3 text-center">❌</td>
                  </tr>
                  <tr className="bg-red-50">
                    <td className="border border-slate-300 p-3 font-semibold">Carfax</td>
                    <td className="border border-slate-300 p-3 text-center font-bold text-red-600">$44.99</td>
                    <td className="border border-slate-300 p-3 text-center font-bold text-red-600">$59.99</td>
                    <td className="border border-slate-300 p-3 text-center font-bold text-red-600">$99.99</td>
                    <td className="border border-slate-300 p-3 text-center">Full</td>
                    <td className="border border-slate-300 p-3 text-center">❌</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-slate-600 mt-4">⭐ = Recommended for CarSwap platform</p>
          </CardContent>
        </Card>

        {/* Cost Savings Analysis */}
        <Card className="border-none shadow-xl mb-8 print-page">
          <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
            <CardTitle className="text-2xl flex items-center gap-2">
              <DollarSign className="w-6 h-6" />
              Cost Savings Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              {/* Annual Projections */}
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Annual Cost Projections</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 bg-blue-50 border-2 border-blue-200 rounded-xl">
                    <h4 className="font-bold text-lg text-slate-900 mb-3">Exchange Platform</h4>
                    <p className="text-sm text-slate-600 mb-4">Estimated 500 vehicles/year</p>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-700">VinAudit @ $2.49/report:</span>
                        <span className="text-xl font-bold text-blue-600">$1,245/year</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-700">Carfax @ $44.99/report:</span>
                        <span className="text-xl font-bold text-red-600">$22,495/year</span>
                      </div>
                      <div className="pt-3 border-t-2 border-blue-300">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900">Annual Savings:</span>
                          <span className="text-2xl font-bold text-emerald-600">$21,250</span>
                        </div>
                        <p className="text-sm text-emerald-700 text-right mt-1">94% cost reduction</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-purple-50 border-2 border-purple-200 rounded-xl">
                    <h4 className="font-bold text-lg text-slate-900 mb-3">Premium Marketplace</h4>
                    <p className="text-sm text-slate-600 mb-4">Estimated 200 vehicles/year</p>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-700">VinAudit @ $2.49/report:</span>
                        <span className="text-xl font-bold text-blue-600">$498/year</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-700">Carfax @ $44.99/report:</span>
                        <span className="text-xl font-bold text-red-600">$8,998/year</span>
                      </div>
                      <div className="pt-3 border-t-2 border-purple-300">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900">Annual Savings:</span>
                          <span className="text-2xl font-bold text-emerald-600">$8,500</span>
                        </div>
                        <p className="text-sm text-emerald-700 text-right mt-1">94% cost reduction</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-6 bg-emerald-50 border-2 border-emerald-500 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xl font-bold text-slate-900">Total Annual Platform Savings</p>
                      <p className="text-sm text-slate-600">By using VinAudit instead of Carfax</p>
                    </div>
                    <div className="text-right">
                      <p className="text-4xl font-bold text-emerald-600">$29,750</p>
                      <p className="text-sm text-emerald-700 font-semibold">94% reduction in report costs</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Per Report Comparison */}
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Per-Report Cost Breakdown</h3>
                
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-900">VinAudit (10-pack best value)</p>
                      <p className="text-sm text-slate-600">NMVTIS-approved comprehensive report</p>
                    </div>
                    <p className="text-2xl font-bold text-blue-600">$2.49</p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-900">VINData</p>
                      <p className="text-sm text-slate-600">NMVTIS-approved basic comprehensive</p>
                    </div>
                    <p className="text-2xl font-bold text-slate-600">$3.49</p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-900">VinAudit (5-pack)</p>
                      <p className="text-sm text-slate-600">Good for moderate volume</p>
                    </div>
                    <p className="text-2xl font-bold text-blue-600">$4.00</p>
                  </div>

                  <div className="p-4 bg-red-50 rounded-lg flex justify-between items-center border-2 border-red-200">
                    <div>
                      <p className="font-semibold text-slate-900">Carfax</p>
                      <p className="text-sm text-slate-600">Industry standard but overpriced</p>
                    </div>
                    <p className="text-2xl font-bold text-red-600">$44.99</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Implementation Strategy */}
        <Card className="border-none shadow-xl mb-8">
          <CardHeader className="bg-gradient-to-r from-amber-600 to-amber-700 text-white">
            <CardTitle className="text-2xl flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Recommended Implementation Strategy
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Three-Tier Approach</h3>
                
                <div className="space-y-4">
                  <div className="p-6 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-xl">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                        1
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">Tier 1: Free Screening (VINCheck.info)</h4>
                        <ul className="text-sm text-slate-700 space-y-1">
                          <li>• Users check their vehicle for FREE before listing</li>
                          <li>• Catches major issues (salvage, flood, theft)</li>
                          <li>• Reduces platform liability</li>
                          <li>• Builds initial trust with transparency</li>
                          <li>• No cost to platform or users</li>
                        </ul>
                        <p className="text-sm font-semibold text-emerald-700 mt-2">💡 Use Case: Initial vehicle screening for all listings</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 border-l-4 border-blue-500 rounded-r-xl">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                        2
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">Tier 2: Platform Verification (VinAudit) ⭐</h4>
                        <ul className="text-sm text-slate-700 space-y-1">
                          <li>• CarSwap purchases report when listing is approved</li>
                          <li>• Full comprehensive history included</li>
                          <li>• Professional report shared with interested buyers</li>
                          <li>• Cost: $2.49-$9.99 per report</li>
                          <li>• Already integrated in codebase</li>
                        </ul>
                        <p className="text-sm font-semibold text-blue-700 mt-2">💡 Use Case: Primary verification for Exchange & Marketplace platforms</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-purple-50 border-l-4 border-purple-500 rounded-r-xl">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                        3
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 mb-2">Tier 3: Premium Option (User Choice)</h4>
                        <ul className="text-sm text-slate-700 space-y-1">
                          <li>• Users can upgrade to Carfax if they prefer</li>
                          <li>• Platform doesn't pay for these</li>
                          <li>• Optional add-on for brand preference</li>
                          <li>• Additional revenue opportunity</li>
                        </ul>
                        <p className="text-sm font-semibold text-purple-700 mt-2">💡 Use Case: Optional upgrade for users who specifically want Carfax brand</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-amber-50 border-2 border-amber-400 rounded-xl">
                <h4 className="font-bold text-lg text-slate-900 mb-3">📋 Action Items</h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700"><strong>Keep VinAudit</strong> - Already integrated for marketplace</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700"><strong>Add VINCheck.info</strong> - Implement as free screening option</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700"><strong>Sign up for VinAudit Dealer Program</strong> - $20/month + $1/report for unlimited access</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700"><strong>Update UI</strong> - Display both free and paid verification options</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700"><strong>Consider VINData</strong> - Alternative if absolute lowest cost is critical ($3.49 vs $9.99)</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dealer Program Comparison */}
        <Card className="border-none shadow-xl mb-8">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
            <CardTitle className="text-2xl">Dealer Program Comparison</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-3 text-left font-semibold">Provider</th>
                  <th className="border border-slate-300 p-3 text-center font-semibold">Monthly Fee</th>
                  <th className="border border-slate-300 p-3 text-center font-semibold">Per Report</th>
                  <th className="border border-slate-300 p-3 text-center font-semibold">Unlimited</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-blue-50">
                  <td className="border border-slate-300 p-3 font-semibold">VinAudit ⭐</td>
                  <td className="border border-slate-300 p-3 text-center font-bold">$20</td>
                  <td className="border border-slate-300 p-3 text-center font-bold">$1.00</td>
                  <td className="border border-slate-300 p-3 text-center">✅</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 p-3">VINData</td>
                  <td className="border border-slate-300 p-3 text-center">Contact for pricing</td>
                  <td className="border border-slate-300 p-3 text-center">Bulk rates</td>
                  <td className="border border-slate-300 p-3 text-center">✅</td>
                </tr>
                <tr className="bg-red-50">
                  <td className="border border-slate-300 p-3">Carfax</td>
                  <td className="border border-slate-300 p-3 text-center font-bold text-red-600">$399+</td>
                  <td className="border border-slate-300 p-3 text-center">Varies</td>
                  <td className="border border-slate-300 p-3 text-center">✅</td>
                </tr>
              </tbody>
            </table>
            <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <p className="font-bold text-slate-900">🏆 Winner: VinAudit Dealer Program</p>
              <p className="text-slate-700 mt-1">$20/month + $1/report = Unlimited reports for $21-$100+/month depending on volume</p>
              <p className="text-sm text-blue-700 mt-2">Example: 100 reports/month = $120 total vs Carfax's $4,499</p>
            </div>
          </CardContent>
        </Card>

        {/* Canada Coverage */}
        <Card className="border-none shadow-xl mb-8">
          <CardHeader className="bg-gradient-to-r from-red-600 to-red-700 text-white">
            <CardTitle className="text-2xl">🇨🇦 Canada Coverage</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="font-semibold text-slate-900 mb-2">Carfax Canada</p>
                <p className="text-slate-700">Price: <span className="text-2xl font-bold text-red-600">$49.99 CAD</span> (~$70 USD)</p>
                <p className="text-sm text-slate-600 mt-1">Most expensive option for Canadian vehicles</p>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-400">
                <p className="font-semibold text-slate-900 mb-2">VinAudit ⭐ Recommended</p>
                <p className="text-slate-700">Price: <span className="text-2xl font-bold text-blue-600">$2.49-$9.99 USD</span></p>
                <p className="text-sm text-emerald-700 font-semibold mt-1">✅ Works internationally, same pricing, 85% cheaper</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="font-semibold text-slate-900 mb-2">CarProof</p>
                <p className="text-slate-700">Price: <span className="text-xl font-bold text-slate-600">$49.99 CAD</span></p>
                <p className="text-sm text-slate-600 mt-1">Canadian alternative to Carfax, similar pricing</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="font-semibold text-slate-900 mb-2">AutoCheck</p>
                <p className="text-slate-700 text-red-600">❌ Not available in Canada</p>
              </div>

              <div className="mt-4 p-4 bg-emerald-50 border-2 border-emerald-500 rounded-lg">
                <p className="font-bold text-emerald-900">🏆 Best for Canada: VinAudit</p>
                <p className="text-emerald-700 text-sm mt-1">Works internationally with same USD pricing, offering massive savings over Canadian providers</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t-2 border-slate-300 text-center text-slate-600">
          <p className="text-sm">Vehicle History Report Provider Analysis | CarSwap Platform</p>
          <p className="text-sm">Report Generated: December 2024 | Confidential - Admin Access Only</p>
          <p className="text-xs mt-2 text-slate-500">Research Sources: Official provider websites, NMVTIS.gov, industry comparisons, Reddit communities</p>
        </div>
      </div>
    </div>
  );
}