import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Car, DollarSign, AlertTriangle, FileText, TrendingUp, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function AdminDashboard() {
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  React.useEffect(() => {
    if (user && user.role !== 'admin') {
      window.location.href = createPageUrl("Dashboard");
    }
  }, [user]);

  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [users, vehicles, saleVehicles, tickets, audits, subscriptions, swapAgreements, saleAgreements] = await Promise.all([
        base44.asServiceRole.entities.User.list(),
        base44.asServiceRole.entities.Vehicle.list(),
        base44.asServiceRole.entities.VehicleForSale.list(),
        base44.asServiceRole.entities.SupportTicket.filter({ status: 'open' }),
        base44.asServiceRole.entities.AuditLog.list('-created_date', 10),
        base44.asServiceRole.entities.Subscription.filter({ status: 'active' }),
        base44.asServiceRole.entities.SwapAgreement.filter({ completed: true }),
        base44.asServiceRole.entities.SaleAgreement.filter({ completed: true }),
      ]);

      const activeUsers = users.filter(u => u.membership_status === 'active' || u.membership_status === 'trial');
      const trialUsers = users.filter(u => u.membership_status === 'trial');
      const activeExchangeVehicles = vehicles.filter(v => v.status === 'active');
      const activeMarketplaceVehicles = saleVehicles.filter(v => v.status === 'active');
      const pendingVehicles = [...vehicles.filter(v => v.status === 'pending_verification'), ...saleVehicles.filter(v => v.status === 'pending_verification')];
      const flaggedVehicles = [...vehicles.filter(v => v.status === 'flagged'), ...saleVehicles.filter(v => v.status === 'flagged')];
      const soldVehicles = saleVehicles.filter(v => v.status === 'sold');
      const inactiveVehicles = [...vehicles.filter(v => v.status === 'inactive'), ...saleVehicles.filter(v => v.status === 'inactive')];

      // Calculate monthly revenue from active subscriptions
      const monthlyRevenue = subscriptions.reduce((sum, sub) => {
        const plans = [
          { id: 'exchange_1', price: 45 },
          { id: 'exchange_2', price: 75 },
          { id: 'marketplace_1', price: 45 },
          { id: 'marketplace_2', price: 75 },
          { id: 'bundle_1', price: 75 },
          { id: 'bundle_2', price: 125 },
          { id: 'bundle_pro', price: 195 },
          { id: 'bundle_unlimited', price: 395 },
        ];
        const plan = plans.find(p => p.id === sub.plan_id);
        return sum + (plan?.price || 0);
      }, 0);

      return {
        totalUsers: users.length,
        activeUsers: activeUsers.length,
        trialUsers: trialUsers.length,
        totalVehicles: vehicles.length + saleVehicles.length,
        activeExchangeVehicles: activeExchangeVehicles.length,
        activeMarketplaceVehicles: activeMarketplaceVehicles.length,
        pendingVehicles: pendingVehicles.length,
        flaggedVehicles: flaggedVehicles.length,
        soldVehicles: soldVehicles.length,
        inactiveVehicles: inactiveVehicles.length,
        openTickets: tickets.length,
        activeSubscriptions: subscriptions.length,
        completedSwaps: swapAgreements.length,
        completedSales: saleAgreements.length,
        monthlyRevenue,
        recentActivity: audits,
      };
    },
    enabled: !!user && user.role === 'admin',
  });

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-neutral-500">Access denied</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#08090c] p-8">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-neutral-400 text-lg">Platform management and analytics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Total Users</CardTitle>
              <Users className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats?.totalUsers}</div>
              <p className="text-sm text-emerald-600 mt-1">
                {stats?.activeUsers} active • {stats?.trialUsers} trial
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Total Vehicles</CardTitle>
              <Car className="w-5 h-5 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats?.totalVehicles}</div>
              <p className="text-sm text-neutral-400 mt-1">
                {stats?.activeExchangeVehicles} exchange • {stats?.activeMarketplaceVehicles} marketplace
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Monthly Revenue</CardTitle>
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${stats?.monthlyRevenue?.toLocaleString()}</div>
              <p className="text-sm text-neutral-400 mt-1">
                {stats?.activeSubscriptions} active subscriptions
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Open Tickets</CardTitle>
              <FileText className="w-5 h-5 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{stats?.openTickets}</div>
              <p className="text-sm text-neutral-400 mt-1">Support requests</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Pending Review</CardTitle>
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.pendingVehicles}</div>
              <p className="text-sm text-orange-600 mt-1">
                {stats?.flaggedVehicles} flagged
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Completed Swaps</CardTitle>
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.completedSwaps}</div>
              <p className="text-sm text-neutral-400 mt-1">Exchange transactions</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Completed Sales</CardTitle>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.completedSales}</div>
              <p className="text-sm text-neutral-400 mt-1">
                {stats?.soldVehicles} vehicles sold
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">Inactive Listings</CardTitle>
              <AlertTriangle className="w-5 h-5 text-neutral-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.inactiveVehicles}</div>
              <p className="text-sm text-neutral-400 mt-1">Deactivated by users</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to={createPageUrl("AdminUsers")}>
                <button className="w-full text-left px-4 py-3 bg-[#08090c] hover:bg-white/[0.05] rounded-lg transition-colors">
                  <p className="font-medium text-white">Manage Users</p>
                  <p className="text-sm text-neutral-400">View, suspend, or manage user accounts</p>
                </button>
              </Link>
              <Link to={createPageUrl("AdminVehicleManagement")}>
                <button className="w-full text-left px-4 py-3 bg-[#08090c] hover:bg-white/[0.05] rounded-lg transition-colors">
                  <p className="font-medium text-white">Vehicle Management</p>
                  <p className="text-sm text-neutral-400">Manage all vehicle listings</p>
                </button>
              </Link>
              <Link to={createPageUrl("AdminVehicleVerification")}>
                <button className="w-full text-left px-4 py-3 bg-[#08090c] hover:bg-white/[0.05] rounded-lg transition-colors">
                  <p className="font-medium text-white">Vehicle Verification</p>
                  <p className="text-sm text-neutral-400">Review pending vehicle listings</p>
                </button>
              </Link>
              <Link to={createPageUrl("AdminSettings")}>
                <button className="w-full text-left px-4 py-3 bg-[#08090c] hover:bg-white/[0.05] rounded-lg transition-colors">
                  <p className="font-medium text-white">Platform Settings</p>
                  <p className="text-sm text-neutral-400">Update pricing, terms, and features</p>
                </button>
              </Link>
              <Link to={createPageUrl("AdminSupport")}>
                <button className="w-full text-left px-4 py-3 bg-[#08090c] hover:bg-white/[0.05] rounded-lg transition-colors">
                  <p className="font-medium text-white">Support Tickets</p>
                  <p className="text-sm text-neutral-400">Manage customer support requests</p>
                </button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats?.recentActivity?.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 bg-[#08090c] rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {activity.action}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {activity.user_email} • {new Date(activity.created_date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}