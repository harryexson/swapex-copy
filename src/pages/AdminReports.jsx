import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { createPageUrl } from "@/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area
} from "recharts";
import {
  FileBarChart,
  Download,
  Users,
  Car,
  ArrowUpRight,
  Target,
  Activity
} from "lucide-react";

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'];

export default function AdminReports() {
  const [user, setUser] = useState(null);
  const [dateRange, setDateRange] = useState("30");
  const [activeTab, setActiveTab] = useState("overview");

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    });
  }, []);

  // Fetch all necessary data
  const { data: vehicles = [], isLoading: loadingVehicles } = useQuery({
    queryKey: ['all-vehicles'],
    queryFn: () => base44.entities.Vehicle.list('-created_date'),
  });

  const { data: vehiclesForSale = [] } = useQuery({
    queryKey: ['all-vehicles-sale'],
    queryFn: () => base44.entities.VehicleForSale.list('-created_date'),
  });

  const { data: swapOffers = [] } = useQuery({
    queryKey: ['all-swap-offers'],
    queryFn: () => base44.entities.Offer.list('-created_date'),
  });

  const { data: saleOffers = [] } = useQuery({
    queryKey: ['all-sale-offers'],
    queryFn: () => base44.entities.SaleOffer.list('-created_date'),
  });

  const { data: swapAgreements = [] } = useQuery({
    queryKey: ['all-swap-agreements'],
    queryFn: () => base44.entities.SwapAgreement.list('-created_date'),
  });

  const { data: saleAgreements = [] } = useQuery({
    queryKey: ['all-sale-agreements'],
    queryFn: () => base44.entities.SaleAgreement.list('-created_date'),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['all-users-reports'],
    queryFn: () => base44.entities.User.list('-created_date'),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['all-reviews'],
    queryFn: () => base44.entities.Review.list('-created_date'),
  });

  const { data: tradingHistory = [] } = useQuery({
    queryKey: ['all-trading-history'],
    queryFn: () => base44.entities.TradingHistory.list('-completed_date'),
  });

  // Calculate metrics
  const metrics = useMemo(() => {
    const now = new Date();
    const daysAgo = parseInt(dateRange);
    const cutoffDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    const filterByDate = (items) => items.filter(i => new Date(i.created_date) >= cutoffDate);

    const recentVehicles = filterByDate(vehicles);
    const recentVehiclesSale = filterByDate(vehiclesForSale);
    const recentSwapOffers = filterByDate(swapOffers);
    const recentSaleOffers = filterByDate(saleOffers);
    const recentUsers = filterByDate(users);

    // Swap success rate
    const completedSwaps = swapAgreements.filter(a => a.completed).length;
    const totalSwapOffers = swapOffers.length;
    const swapSuccessRate = totalSwapOffers > 0 ? ((completedSwaps / totalSwapOffers) * 100).toFixed(1) : 0;

    // Sale success rate
    const completedSales = saleAgreements.filter(a => a.completed).length;
    const totalSaleOffers = saleOffers.length;
    const saleSuccessRate = totalSaleOffers > 0 ? ((completedSales / totalSaleOffers) * 100).toFixed(1) : 0;

    // Average review rating
    const avgRating = reviews.length > 0 
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    // User engagement (users with at least one listing)
    const activeUsers = users.filter(u => 
      vehicles.some(v => v.created_by === u.email) || 
      vehiclesForSale.some(v => v.created_by === u.email)
    ).length;
    const engagementRate = users.length > 0 ? ((activeUsers / users.length) * 100).toFixed(1) : 0;

    return {
      totalVehicles: vehicles.length + vehiclesForSale.length,
      recentVehicles: recentVehicles.length + recentVehiclesSale.length,
      totalSwapOffers: swapOffers.length,
      recentSwapOffers: recentSwapOffers.length,
      totalSaleOffers: saleOffers.length,
      recentSaleOffers: recentSaleOffers.length,
      totalUsers: users.length,
      recentUsers: recentUsers.length,
      swapSuccessRate,
      saleSuccessRate,
      completedSwaps,
      completedSales,
      avgRating,
      engagementRate,
      activeUsers,
    };
  }, [vehicles, vehiclesForSale, swapOffers, saleOffers, swapAgreements, saleAgreements, users, reviews, dateRange]);

  // Vehicle type distribution
  const vehicleTypeData = useMemo(() => {
    const allVehicles = [...vehicles, ...vehiclesForSale];
    const typeCounts = allVehicles.reduce((acc, v) => {
      const type = v.body_type || 'other';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(typeCounts).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }));
  }, [vehicles, vehiclesForSale]);

  // Activity over time
  const activityData = useMemo(() => {
    const days = parseInt(dateRange);
    const data = [];
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayVehicles = [...vehicles, ...vehiclesForSale].filter(v => 
        v.created_date?.startsWith(dateStr)
      ).length;
      
      const dayOffers = [...swapOffers, ...saleOffers].filter(o => 
        o.created_date?.startsWith(dateStr)
      ).length;
      
      const dayUsers = users.filter(u => 
        u.created_date?.startsWith(dateStr)
      ).length;

      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        vehicles: dayVehicles,
        offers: dayOffers,
        users: dayUsers,
      });
    }
    return data;
  }, [vehicles, vehiclesForSale, swapOffers, saleOffers, users, dateRange]);

  // Make distribution
  const makeData = useMemo(() => {
    const allVehicles = [...vehicles, ...vehiclesForSale];
    const makeCounts = allVehicles.reduce((acc, v) => {
      const make = v.make || 'Unknown';
      acc[make] = (acc[make] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(makeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, value]) => ({ name, value }));
  }, [vehicles, vehiclesForSale]);

  // User growth data
  const userGrowthData = useMemo(() => {
    const sortedUsers = [...users].sort((a, b) => 
      new Date(a.created_date) - new Date(b.created_date)
    );
    
    let cumulative = 0;
    const monthlyData = {};
    
    sortedUsers.forEach(u => {
      const month = new Date(u.created_date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (!monthlyData[month]) monthlyData[month] = { month, new: 0, total: cumulative };
      monthlyData[month].new++;
      cumulative++;
      monthlyData[month].total = cumulative;
    });
    
    return Object.values(monthlyData).slice(-12);
  }, [users]);

  // Offer status breakdown
  const offerStatusData = useMemo(() => {
    const allOffers = [...swapOffers, ...saleOffers];
    const statusCounts = allOffers.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, [swapOffers, saleOffers]);

  const exportReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      dateRange: `Last ${dateRange} days`,
      metrics,
      vehicleTypes: vehicleTypeData,
      topMakes: makeData,
      offerStatus: offerStatusData,
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `platform-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  if (!user || user.role !== 'admin') {
    return <div className="min-h-screen flex items-center justify-center"><p>Access denied</p></div>;
  }

  const isLoading = loadingVehicles;

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <FileBarChart className="w-8 h-8 text-amber-600" />
              Platform Analytics
            </h1>
            <p className="text-neutral-400 mt-1">Custom reports on platform activity and metrics</p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={exportReport} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-neutral-400">Total Vehicles</p>
                      <p className="text-3xl font-bold text-white">{metrics.totalVehicles}</p>
                      <p className="text-xs text-emerald-600 flex items-center mt-1">
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                        +{metrics.recentVehicles} this period
                      </p>
                    </div>
                    <Car className="w-10 h-10 text-amber-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-neutral-400">Swap Success Rate</p>
                      <p className="text-3xl font-bold text-white">{metrics.swapSuccessRate}%</p>
                      <p className="text-xs text-neutral-500 mt-1">
                        {metrics.completedSwaps} completed swaps
                      </p>
                    </div>
                    <Target className="w-10 h-10 text-emerald-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-neutral-400">Total Users</p>
                      <p className="text-3xl font-bold text-white">{metrics.totalUsers}</p>
                      <p className="text-xs text-emerald-600 flex items-center mt-1">
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                        +{metrics.recentUsers} this period
                      </p>
                    </div>
                    <Users className="w-10 h-10 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-neutral-400">User Engagement</p>
                      <p className="text-3xl font-bold text-white">{metrics.engagementRate}%</p>
                      <p className="text-xs text-neutral-500 mt-1">
                        {metrics.activeUsers} active users
                      </p>
                    </div>
                    <Activity className="w-10 h-10 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Activity Over Time */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>Platform Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={activityData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Legend />
                          <Area type="monotone" dataKey="vehicles" stackId="1" stroke="#f59e0b" fill="#fef3c7" name="Vehicles" />
                          <Area type="monotone" dataKey="offers" stackId="1" stroke="#3b82f6" fill="#dbeafe" name="Offers" />
                          <Area type="monotone" dataKey="users" stackId="1" stroke="#10b981" fill="#d1fae5" name="Users" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Vehicle Types */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>Vehicle Types Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={vehicleTypeData}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {vehicleTypeData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>

                {/* Secondary Stats */}
                <div className="grid grid-cols-4 gap-4">
                  <Card className="border-none shadow-lg bg-amber-400/10">
                    <CardContent className="p-6 text-center">
                      <p className="text-sm text-amber-700">Avg Rating</p>
                      <p className="text-3xl font-bold text-amber-900">{metrics.avgRating} ⭐</p>
                    </CardContent>
                  </Card>
                  <Card className="border-none shadow-lg bg-blue-50">
                    <CardContent className="p-6 text-center">
                      <p className="text-sm text-blue-700">Total Swap Offers</p>
                      <p className="text-3xl font-bold text-blue-900">{metrics.totalSwapOffers}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-none shadow-lg bg-purple-50">
                    <CardContent className="p-6 text-center">
                      <p className="text-sm text-purple-700">Total Sale Offers</p>
                      <p className="text-3xl font-bold text-purple-900">{metrics.totalSaleOffers}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-none shadow-lg bg-emerald-50">
                    <CardContent className="p-6 text-center">
                      <p className="text-sm text-emerald-700">Sale Success Rate</p>
                      <p className="text-3xl font-bold text-emerald-900">{metrics.saleSuccessRate}%</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="vehicles" className="space-y-6">
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Top Makes */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>Top Vehicle Makes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={makeData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" />
                          <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Vehicle Stats Table */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>Vehicle Statistics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Exchange Vehicles</span>
                          <Badge className="bg-amber-100 text-amber-800">{vehicles.length}</Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Marketplace Vehicles</span>
                          <Badge className="bg-blue-100 text-blue-800">{vehiclesForSale.length}</Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Active Listings</span>
                          <Badge className="bg-emerald-100 text-emerald-800">
                            {vehicles.filter(v => v.status === 'active').length + vehiclesForSale.filter(v => v.status === 'active').length}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Pending Verification</span>
                          <Badge className="bg-amber-100 text-amber-800">
                            {vehicles.filter(v => v.status === 'pending_verification').length + vehiclesForSale.filter(v => v.status === 'pending_verification').length}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Avg Estimated Value</span>
                          <Badge className="bg-white/[0.05] text-neutral-200">
                            ${(vehicles.reduce((sum, v) => sum + (v.estimated_value || 0), 0) / (vehicles.length || 1)).toFixed(0)}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="transactions" className="space-y-6">
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Offer Status */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>Offer Status Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={offerStatusData}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, value }) => `${name}: ${value}`}
                          >
                            {offerStatusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Transaction Stats */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>Transaction Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-4 bg-emerald-50 rounded-lg">
                          <p className="text-sm text-emerald-700 mb-1">Completed Swaps</p>
                          <p className="text-2xl font-bold text-emerald-900">{metrics.completedSwaps}</p>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-700 mb-1">Completed Sales</p>
                          <p className="text-2xl font-bold text-blue-900">{metrics.completedSales}</p>
                        </div>
                        <div className="p-4 bg-amber-400/10 rounded-lg">
                          <p className="text-sm text-amber-700 mb-1">Pending Offers</p>
                          <p className="text-2xl font-bold text-amber-900">
                            {swapOffers.filter(o => o.status === 'pending').length + saleOffers.filter(o => o.status === 'pending').length}
                          </p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg">
                          <p className="text-sm text-purple-700 mb-1">Active Negotiations</p>
                          <p className="text-2xl font-bold text-purple-900">
                            {swapOffers.filter(o => o.status === 'accepted').length + saleOffers.filter(o => o.status === 'accepted').length}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="users" className="space-y-6">
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* User Growth */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>User Growth</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={userGrowthData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="total" stroke="#f59e0b" strokeWidth={2} name="Total Users" />
                          <Line type="monotone" dataKey="new" stroke="#10b981" strokeWidth={2} name="New Users" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* User Stats */}
                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>User Statistics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Total Users</span>
                          <Badge className="bg-white/10 text-neutral-200">{users.length}</Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Admin Users</span>
                          <Badge className="bg-purple-100 text-purple-800">{users.filter(u => u.role === 'admin').length}</Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Active Exchange Members</span>
                          <Badge className="bg-amber-100 text-amber-800">
                            {users.filter(u => u.membership_status === 'active').length}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Active Marketplace Members</span>
                          <Badge className="bg-blue-100 text-blue-800">
                            {users.filter(u => u.marketplace_membership_status === 'active').length}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-[#08090c] rounded-lg">
                          <span className="text-neutral-300">Users with Listings</span>
                          <Badge className="bg-emerald-100 text-emerald-800">{metrics.activeUsers}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}