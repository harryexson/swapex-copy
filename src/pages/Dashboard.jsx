import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Car, FileText, MessageSquare, TrendingUp, Plus, ArrowRight, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import MatchSuggestions from "../components/matching/MatchSuggestions";

export default function Dashboard() {
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: vehicles = [], isLoading: vehiclesLoading } = useQuery({
    queryKey: ['my-vehicles', user?.email],
    queryFn: () => base44.entities.Vehicle.filter({ created_by: user.email }),
    enabled: !!user?.email,
  });

  const { data: offers = [], isLoading: offersLoading } = useQuery({
    queryKey: ['my-offers', user?.email],
    queryFn: async () => {
      const sent = await base44.entities.Offer.filter({ offered_by: user.email });
      const received = await base44.entities.Offer.filter({ offered_to: user.email });
      return [...sent, ...received];
    },
    enabled: !!user?.email,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['recent-messages', user?.email],
    queryFn: () => base44.entities.Message.filter({ recipient_email: user.email }, '-created_date', 5),
    enabled: !!user?.email,
  });

  const activeVehicles = vehicles.filter(v => v.status === 'active');
  const pendingOffers = offers.filter(o => o.status === 'pending');
  const unreadMessages = messages.filter(m => !m.read);



  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Skeleton className="h-12 w-64 mb-4" />
          <Skeleton className="h-8 w-48 mx-auto" />
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome back, {user.full_name?.split(' ')[0]}!</h1>
          <p className="text-slate-600 text-lg">Here's what's happening on SWAPEX</p>
        </div>



        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-none shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">My Vehicles</CardTitle>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Car className="w-5 h-5 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{activeVehicles.length}</div>
                <p className="text-sm text-slate-500 mt-1">Active listings</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-none shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Pending Offers</CardTitle>
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-amber-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{pendingOffers.length}</div>
                <p className="text-sm text-slate-500 mt-1">Awaiting response</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="border-none shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Unread Messages</CardTitle>
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{unreadMessages.length}</div>
                <p className="text-sm text-slate-500 mt-1">New conversations</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Smart Match Suggestions Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.4 }}
        >
          <MatchSuggestions showTitle={true} limit={6} />
        </motion.div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Quick Actions</span>
                <TrendingUp className="w-5 h-5 text-amber-500" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to={createPageUrl("MyVehicles")}>
                <Button className="w-full justify-between bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-6">
                  <span className="flex items-center gap-3">
                    <Plus className="w-5 h-5" />
                    List a New Vehicle
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to={createPageUrl("Browse")}>
                <Button variant="outline" className="w-full justify-between border-slate-200 hover:bg-slate-50 rounded-xl py-6">
                  <span className="flex items-center gap-3">
                    <Car className="w-5 h-5" />
                    Browse Available Vehicles
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to={createPageUrl("Profile")}>
                <Button variant="outline" className="w-full justify-between border-slate-200 hover:bg-slate-50 rounded-xl py-6">
                  <span className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5" />
                    Update Wishlist
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {offers.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-500">No activity yet. Start by listing a vehicle!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {offers.slice(0, 3).map((offer) => (
                    <div key={offer.id} className="p-4 bg-slate-50 rounded-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-900">
                            {offer.offered_by === user.email ? 'You sent an offer' : 'Received an offer'}
                          </p>
                          <p className="text-sm text-slate-500">
                            {new Date(offer.created_date).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className={
                          offer.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                          offer.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' :
                          'bg-slate-100 text-slate-800'
                        }>
                          {offer.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}