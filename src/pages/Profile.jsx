import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { User, Car, Heart, TrendingUp, Star, Plus, Edit2, Trash2, Sparkles, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { createPageUrl } from "@/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import ReviewList from "../components/reviews/ReviewList";
import MatchSuggestions from "../components/matching/MatchSuggestions";
import ProfileEditor from "../components/profile/ProfileEditor";
import TransactionHistory from "../components/profile/TransactionHistory";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [showGarageDialog, setShowGarageDialog] = useState(false);
  const [showWishlistDialog, setShowWishlistDialog] = useState(false);
  const [editingGarageVehicle, setEditingGarageVehicle] = useState(null);
  const [editingWishlistItem, setEditingWishlistItem] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const queryClient = useQueryClient();

  const [garageForm, setGarageForm] = useState({
    make: '',
    model: '',
    year: '',
    vin: '',
    mileage: '',
    color: '',
    body_type: 'sedan',
    transmission: 'automatic',
    fuel_type: 'gasoline',
    estimated_value: '',
    purchase_date: '',
    notes: '',
    is_daily_driver: false,
    considering_swap: false,
  });
  const [fetchingValuation, setFetchingValuation] = useState(false);

  const [wishlistForm, setWishlistForm] = useState({
    make: '',
    model: '',
    min_year: '',
    max_year: '',
    max_mileage: '',
    body_types: [],
    transmission: 'any',
    fuel_type: 'any',
    max_budget: '',
    priority: 'medium',
    notes: '',
  });

  const { updatePassword } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setPasswordUpdating(true);
    try {
      await updatePassword(newPassword);
      setPasswordSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err.message || "Failed to update password. Please try again.");
    } finally {
      setPasswordUpdating(false);
    }
  };

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: tradingHistory = [], isLoading: historyLoading } = useQuery({
    queryKey: ['trading-history', user?.email],
    queryFn: () => base44.entities.TradingHistory.filter({ user_email: user.email }, '-completed_date'),
    enabled: !!user?.email,
  });

  // Fetch reviews for this user
  const { data: reviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['user-reviews', user?.email],
    queryFn: () => base44.entities.Review.filter({ reviewed_user_email: user.email }, '-created_date'),
    enabled: !!user?.email,
  });

  // Calculate average ratings
  const averageRatings = React.useMemo(() => {
    if (reviews.length === 0) return null;
    
    const sum = reviews.reduce((acc, review) => ({
      overall: acc.overall + review.rating,
      communication: acc.communication + (review.communication_rating || 0),
      reliability: acc.reliability + (review.reliability_rating || 0),
      accuracy: acc.accuracy + (review.vehicle_accuracy_rating || 0),
    }), { overall: 0, communication: 0, reliability: 0, accuracy: 0 });
    
    return {
      overall: (sum.overall / reviews.length).toFixed(1),
      communication: (sum.communication / reviews.length).toFixed(1),
      reliability: (sum.reliability / reviews.length).toFixed(1),
      accuracy: (sum.accuracy / reviews.length).toFixed(1),
    };
  }, [reviews]);

  const updateProfileMutation = useMutation({
    mutationFn: async (updates) => {
      await base44.auth.updateMe(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user']);
      base44.auth.me().then(setUser);
      setIsEditingProfile(false);
    },
  });

  const handleProfileSave = async (profileData) => {
    await updateProfileMutation.mutateAsync(profileData);
  };

  const fetchEstimatedValue = async () => {
    if (!garageForm.make || !garageForm.model || !garageForm.year || !garageForm.mileage) {
      alert('Please fill in Make, Model, Year, and Mileage first');
      return;
    }

    setFetchingValuation(true);
    try {
      const response = await base44.functions.invoke('getVehicleValuation', {
        vehicle: {
          make: garageForm.make,
          model: garageForm.model,
          year: parseInt(garageForm.year),
          mileage: parseInt(garageForm.mileage),
          condition: 'good',
          body_type: garageForm.body_type
        }
      });

      if (response.data?.fair_market_value) {
        setGarageForm({
          ...garageForm,
          estimated_value: response.data.fair_market_value.toString()
        });
      }
    } catch (error) {
      console.error('Valuation fetch error:', error);
      alert('Failed to fetch valuation. Please try again.');
    } finally {
      setFetchingValuation(false);
    }
  };

  const handleAddGarageVehicle = async () => {
    const currentGarage = user.my_garage || [];
    const newVehicle = {
      id: Date.now().toString(),
      ...garageForm,
      year: parseInt(garageForm.year),
      mileage: parseInt(garageForm.mileage),
      estimated_value: parseFloat(garageForm.estimated_value) || 0,
    };

    await updateProfileMutation.mutateAsync({
      my_garage: [...currentGarage, newVehicle],
    });

    setShowGarageDialog(false);
    setGarageForm({
      make: '',
      model: '',
      year: '',
      vin: '',
      mileage: '',
      color: '',
      body_type: 'sedan',
      transmission: 'automatic',
      fuel_type: 'gasoline',
      estimated_value: '',
      purchase_date: '',
      notes: '',
      is_daily_driver: false,
      considering_swap: false,
    });
    setFetchingValuation(false);
  };

  const handleDeleteGarageVehicle = async (vehicleId) => {
    const currentGarage = user.my_garage || [];
    const updatedGarage = currentGarage.filter(v => v.id !== vehicleId);
    
    await updateProfileMutation.mutateAsync({
      my_garage: updatedGarage,
    });
  };

  const handleAddWishlistItem = async () => {
    const currentWishlist = user.wishlist || [];
    const newItem = {
      id: Date.now().toString(),
      ...wishlistForm,
      min_year: parseInt(wishlistForm.min_year) || null,
      max_year: parseInt(wishlistForm.max_year) || null,
      max_mileage: parseInt(wishlistForm.max_mileage) || null,
      max_budget: parseFloat(wishlistForm.max_budget) || null,
      created_at: new Date().toISOString(),
    };

    await updateProfileMutation.mutateAsync({
      wishlist: [...currentWishlist, newItem],
    });

    // Invalidate matches so they refresh with new wishlist
    queryClient.invalidateQueries(['swap-matches']);

    setShowWishlistDialog(false);
    setWishlistForm({
      make: '',
      model: '',
      min_year: '',
      max_year: '',
      max_mileage: '',
      body_types: [],
      transmission: 'any',
      fuel_type: 'any',
      max_budget: '',
      priority: 'medium',
      notes: '',
    });
  };

  const handleDeleteWishlistItem = async (itemId) => {
    const currentWishlist = user.wishlist || [];
    const updatedWishlist = currentWishlist.filter(item => item.id !== itemId);
    
    await updateProfileMutation.mutateAsync({
      wishlist: updatedWishlist,
    });

    // Invalidate matches so they refresh
    queryClient.invalidateQueries(['swap-matches']);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <Skeleton className="h-64 w-full mb-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Profile Header */}
        <Card className="border-none shadow-xl mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <Avatar className="w-28 h-28">
                <AvatarImage src={user.profile_photo} />
                <AvatarFallback className="bg-gradient-to-br from-amber-400 to-amber-600 text-white text-4xl font-bold">
                  {user.full_name?.[0]?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <h1 className="text-3xl font-bold text-slate-900">{user.full_name}</h1>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsEditingProfile(true)}
                    className="hidden md:flex"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-slate-600 mb-4">
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </span>
                  {user.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {user.phone}
                    </span>
                  )}
                  {user.location?.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {user.location.city}, {user.location.state}
                    </span>
                  )}
                </div>

                {user.bio && (
                  <p className="text-slate-700 mb-4 max-w-2xl">{user.bio}</p>
                )}

                <div className="flex flex-wrap gap-3 mb-4">
                  <Badge className="bg-emerald-100 text-emerald-800">
                    Exchange: {user.membership_status || 'None'}
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-800">
                    Marketplace: {user.marketplace_membership_status || 'None'}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{user.trading_stats?.total_swaps_completed || 0}</p>
                    <p className="text-sm text-slate-600">Swaps</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{user.trading_stats?.total_sales_completed || 0}</p>
                    <p className="text-sm text-slate-600">Sales</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{user.trading_stats?.total_purchases_completed || 0}</p>
                    <p className="text-sm text-slate-600">Purchases</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <p className="text-2xl font-bold text-slate-900">
                      {averageRatings?.overall || '5.0'}
                    </p>
                    <p className="text-sm text-slate-600 ml-1">({reviews.length} reviews)</p>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsEditingProfile(true)}
                  className="md:hidden mt-4"
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Editor Dialog */}
        <Dialog open={isEditingProfile} onOpenChange={setIsEditingProfile}>
          <DialogContent className="max-w-2xl">
            <ProfileEditor 
              user={user} 
              onSave={handleProfileSave}
              onCancel={() => setIsEditingProfile(false)}
            />
          </DialogContent>
        </Dialog>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8 bg-white shadow-md w-full justify-start overflow-x-auto overflow-y-hidden whitespace-nowrap scrollbar-none py-1 h-auto flex-nowrap">
            <TabsTrigger value="overview" className="px-8">
              <User className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="matches" className="px-8">
              <Sparkles className="w-4 h-4 mr-2" />
              Smart Matches
            </TabsTrigger>
            <TabsTrigger value="reviews" className="px-8">
              <Star className="w-4 h-4 mr-2" />
              Reviews ({reviews.length})
            </TabsTrigger>
            <TabsTrigger value="garage" className="px-8">
              <Car className="w-4 h-4 mr-2" />
              My Garage
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="px-8">
              <Heart className="w-4 h-4 mr-2" />
              Wishlist
            </TabsTrigger>
            <TabsTrigger value="history" className="px-8">
              <TrendingUp className="w-4 h-4 mr-2" />
              Transactions
            </TabsTrigger>
            <TabsTrigger value="subscription" className="px-8">
              <Star className="w-4 h-4 mr-2" />
              Subscription
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label>Phone</Label>
                    <p className="mt-1 text-slate-900">{user.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <Label>Location</Label>
                    <p className="mt-1 text-slate-900">
                      {user.location ? `${user.location.city}, ${user.location.state}` : 'Not provided'}
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Bio</Label>
                    <p className="mt-1 text-slate-900">{user.bio || 'No bio added yet'}</p>
                  </div>
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Account Details</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-600">Exchange Customer ID</p>
                      <p className="font-mono text-sm text-slate-900">{user.customer_id_exchange || 'Not assigned'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Marketplace Customer ID</p>
                      <p className="font-mono text-sm text-slate-900">{user.customer_id_marketplace || 'Not assigned'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Member Since</p>
                      <p className="text-sm text-slate-900">
                        {user.created_date ? new Date(user.created_date).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Account Status</p>
                      <Badge className="bg-emerald-100 text-emerald-800">
                        {user.account_status || 'Active'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t mt-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Security Settings</h3>
                  <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <div>
                      <Label htmlFor="new-password">New Password</Label>
                      <Input
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="mt-1 bg-white"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="mt-1 bg-white"
                        required
                      />
                    </div>
                    {passwordError && (
                      <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{passwordError}</p>
                    )}
                    {passwordSuccess && (
                      <p className="text-sm text-emerald-700 bg-emerald-50 p-2 rounded">Password updated successfully!</p>
                    )}
                    <Button type="submit" disabled={passwordUpdating} className="bg-amber-500 hover:bg-amber-600 text-white">
                      {passwordUpdating ? 'Updating...' : 'Update Password'}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Smart Matches Tab */}
          <TabsContent value="matches">
            <MatchSuggestions showTitle={false} limit={null} />
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            {averageRatings && (
              <Card className="border-none shadow-lg mb-6">
                <CardHeader>
                  <CardTitle>Rating Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <p className="text-4xl font-bold text-slate-900">{averageRatings.overall}</p>
                      <div className="flex items-center justify-center gap-1 my-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              star <= Math.round(parseFloat(averageRatings.overall))
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-slate-600">Overall Rating</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-slate-900">{averageRatings.communication}</p>
                      <p className="text-sm text-slate-600 mt-2">Communication</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-slate-900">{averageRatings.reliability}</p>
                      <p className="text-sm text-slate-600 mt-2">Reliability</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-slate-900">{averageRatings.accuracy}</p>
                      <p className="text-sm text-slate-600 mt-2">Vehicle Accuracy</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <ReviewList reviews={reviews} />
          </TabsContent>

          {/* My Garage Tab */}
          <TabsContent value="garage">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">My Garage</h2>
              <Dialog open={showGarageDialog} onOpenChange={setShowGarageDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-amber-500 hover:bg-amber-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Vehicle
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add Vehicle to Garage</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Make *</Label>
                        <Input
                          value={garageForm.make}
                          onChange={(e) => setGarageForm({...garageForm, make: e.target.value})}
                          placeholder="Toyota"
                        />
                      </div>
                      <div>
                        <Label>Model *</Label>
                        <Input
                          value={garageForm.model}
                          onChange={(e) => setGarageForm({...garageForm, model: e.target.value})}
                          placeholder="Camry"
                        />
                      </div>
                      <div>
                        <Label>Year *</Label>
                        <Input
                          type="number"
                          value={garageForm.year}
                          onChange={(e) => setGarageForm({...garageForm, year: e.target.value})}
                          placeholder="2020"
                        />
                      </div>
                      <div>
                        <Label>VIN</Label>
                        <Input
                          value={garageForm.vin}
                          onChange={(e) => setGarageForm({...garageForm, vin: e.target.value})}
                          placeholder="1HGBH41JXMN109186"
                        />
                      </div>
                      <div>
                        <Label>Mileage</Label>
                        <Input
                          type="number"
                          value={garageForm.mileage}
                          onChange={(e) => setGarageForm({...garageForm, mileage: e.target.value})}
                          placeholder="50000"
                        />
                      </div>
                      <div>
                        <Label>Color</Label>
                        <Input
                          value={garageForm.color}
                          onChange={(e) => setGarageForm({...garageForm, color: e.target.value})}
                          placeholder="Silver"
                        />
                      </div>
                      <div>
                        <Label>Body Type</Label>
                        <Select value={garageForm.body_type} onValueChange={(value) => setGarageForm({...garageForm, body_type: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sedan">Sedan</SelectItem>
                            <SelectItem value="suv">SUV</SelectItem>
                            <SelectItem value="truck">Truck</SelectItem>
                            <SelectItem value="coupe">Coupe</SelectItem>
                            <SelectItem value="van">Van</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Transmission</Label>
                        <Select value={garageForm.transmission} onValueChange={(value) => setGarageForm({...garageForm, transmission: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="automatic">Automatic</SelectItem>
                            <SelectItem value="manual">Manual</SelectItem>
                            <SelectItem value="cvt">CVT</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Fuel Type</Label>
                        <Select value={garageForm.fuel_type} onValueChange={(value) => setGarageForm({...garageForm, fuel_type: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="gasoline">Gasoline</SelectItem>
                            <SelectItem value="diesel">Diesel</SelectItem>
                            <SelectItem value="electric">Electric</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Estimated Value</Label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            value={garageForm.estimated_value}
                            onChange={(e) => setGarageForm({...garageForm, estimated_value: e.target.value})}
                            placeholder="25000"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={fetchEstimatedValue}
                            disabled={fetchingValuation || !garageForm.make || !garageForm.model || !garageForm.year || !garageForm.mileage}
                            className="whitespace-nowrap"
                          >
                            {fetchingValuation ? (
                              <>
                                <Sparkles className="w-4 h-4 mr-1 animate-spin" />
                                Getting...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 mr-1" />
                                Get Value
                              </>
                            )}
                          </Button>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Auto-fill using AI valuation tool
                        </p>
                      </div>
                      <div>
                        <Label>Purchase Date</Label>
                        <Input
                          type="date"
                          value={garageForm.purchase_date}
                          onChange={(e) => setGarageForm({...garageForm, purchase_date: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Notes</Label>
                      <Textarea
                        value={garageForm.notes}
                        onChange={(e) => setGarageForm({...garageForm, notes: e.target.value})}
                        placeholder="Any special notes about this vehicle..."
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={garageForm.is_daily_driver}
                          onChange={(e) => setGarageForm({...garageForm, is_daily_driver: e.target.checked})}
                          className="rounded"
                        />
                        <span className="text-sm">Daily Driver</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={garageForm.considering_swap}
                          onChange={(e) => setGarageForm({...garageForm, considering_swap: e.target.checked})}
                          className="rounded"
                        />
                        <span className="text-sm">Considering Swap</span>
                      </label>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button variant="outline" onClick={() => setShowGarageDialog(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button onClick={handleAddGarageVehicle} className="flex-1 bg-amber-500 hover:bg-amber-600">
                        Add to Garage
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {!user.my_garage || user.my_garage.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <Car className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Your Garage is Empty</h3>
                  <p className="text-slate-600 mb-6">
                    Add vehicles you own to keep track of your collection
                  </p>
                  <Button onClick={() => setShowGarageDialog(true)} className="bg-amber-500 hover:bg-amber-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Vehicle
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {user.my_garage.map((vehicle) => (
                  <Card key={vehicle.id} className="border-none shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </h3>
                          <p className="text-sm text-slate-600">{vehicle.color} • {vehicle.mileage?.toLocaleString()} miles</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteGarageVehicle(vehicle.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">VIN:</span>
                          <span className="font-mono text-slate-900">{vehicle.vin || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Body Type:</span>
                          <span className="text-slate-900 capitalize">{vehicle.body_type}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Transmission:</span>
                          <span className="text-slate-900 capitalize">{vehicle.transmission}</span>
                        </div>
                        {vehicle.estimated_value && (
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Estimated Value:</span>
                            <span className="font-bold text-amber-600">${vehicle.estimated_value.toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      {vehicle.notes && (
                        <p className="text-sm text-slate-600 mb-4 p-3 bg-slate-50 rounded-lg">
                          {vehicle.notes}
                        </p>
                      )}

                      <div className="flex gap-2">
                        {vehicle.is_daily_driver && (
                          <Badge className="bg-blue-100 text-blue-800">Daily Driver</Badge>
                        )}
                        {vehicle.considering_swap && (
                          <Badge className="bg-amber-100 text-amber-800">Open to Swap</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Wishlist Tab */}
          <TabsContent value="wishlist">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">My Wishlist</h2>
              <Dialog open={showWishlistDialog} onOpenChange={setShowWishlistDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-amber-500 hover:bg-amber-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Add to Wishlist
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add to Wishlist</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Make *</Label>
                        <Input
                          value={wishlistForm.make}
                          onChange={(e) => setWishlistForm({...wishlistForm, make: e.target.value})}
                          placeholder="BMW"
                        />
                      </div>
                      <div>
                        <Label>Model</Label>
                        <Input
                          value={wishlistForm.model}
                          onChange={(e) => setWishlistForm({...wishlistForm, model: e.target.value})}
                          placeholder="M3 (optional)"
                        />
                      </div>
                      <div>
                        <Label>Min Year</Label>
                        <Input
                          type="number"
                          value={wishlistForm.min_year}
                          onChange={(e) => setWishlistForm({...wishlistForm, min_year: e.target.value})}
                          placeholder="2018"
                        />
                      </div>
                      <div>
                        <Label>Max Year</Label>
                        <Input
                          type="number"
                          value={wishlistForm.max_year}
                          onChange={(e) => setWishlistForm({...wishlistForm, max_year: e.target.value})}
                          placeholder="2023"
                        />
                      </div>
                      <div>
                        <Label>Max Mileage</Label>
                        <Input
                          type="number"
                          value={wishlistForm.max_mileage}
                          onChange={(e) => setWishlistForm({...wishlistForm, max_mileage: e.target.value})}
                          placeholder="50000"
                        />
                      </div>
                      <div>
                        <Label>Max Budget</Label>
                        <Input
                          type="number"
                          value={wishlistForm.max_budget}
                          onChange={(e) => setWishlistForm({...wishlistForm, max_budget: e.target.value})}
                          placeholder="60000"
                        />
                      </div>
                      <div>
                        <Label>Transmission</Label>
                        <Select value={wishlistForm.transmission} onValueChange={(value) => setWishlistForm({...wishlistForm, transmission: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="any">Any</SelectItem>
                            <SelectItem value="automatic">Automatic Only</SelectItem>
                            <SelectItem value="manual">Manual Only</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Priority</Label>
                        <Select value={wishlistForm.priority} onValueChange={(value) => setWishlistForm({...wishlistForm, priority: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>Notes</Label>
                      <Textarea
                        value={wishlistForm.notes}
                        onChange={(e) => setWishlistForm({...wishlistForm, notes: e.target.value})}
                        placeholder="Any specific requirements or preferences..."
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button variant="outline" onClick={() => setShowWishlistDialog(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button onClick={handleAddWishlistItem} className="flex-1 bg-amber-500 hover:bg-amber-600">
                        Add to Wishlist
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {!user.wishlist || user.wishlist.length === 0 ? (
              <Card className="border-none shadow-lg">
                <CardContent className="p-16 text-center">
                  <Heart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Your Wishlist is Empty</h3>
                  <p className="text-slate-600 mb-6">
                    Add vehicles you're looking for to get matched with potential swaps or sales
                  </p>
                  <Button onClick={() => setShowWishlistDialog(true)} className="bg-amber-500 hover:bg-amber-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Item
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {user.wishlist.map((item) => (
                  <Card key={item.id} className="border-none shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">
                            {item.make} {item.model || '(Any Model)'}
                          </h3>
                          <Badge className={
                            item.priority === 'high' ? 'bg-red-100 text-red-800' :
                            item.priority === 'medium' ? 'bg-amber-100 text-amber-800' :
                            'bg-blue-100 text-blue-800'
                          }>
                            {item.priority} priority
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteWishlistItem(item.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="space-y-2 mb-4">
                        {(item.min_year || item.max_year) && (
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Year Range:</span>
                            <span className="text-slate-900">
                              {item.min_year || 'Any'} - {item.max_year || 'Present'}
                            </span>
                          </div>
                        )}
                        {item.max_mileage && (
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Max Mileage:</span>
                            <span className="text-slate-900">{item.max_mileage.toLocaleString()} miles</span>
                          </div>
                        )}
                        {item.max_budget && (
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Max Budget:</span>
                            <span className="font-bold text-amber-600">${item.max_budget.toLocaleString()}</span>
                          </div>
                        )}
                        {item.transmission !== 'any' && (
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Transmission:</span>
                            <span className="text-slate-900 capitalize">{item.transmission}</span>
                          </div>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-sm text-slate-600 p-3 bg-slate-50 rounded-lg">
                          {item.notes}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Transaction History Tab */}
          <TabsContent value="history">
            <TransactionHistory 
              tradingHistory={tradingHistory}
              isLoading={historyLoading}
            />
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription">
            <SubscriptionManagement user={user} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function SubscriptionManagement({ user }) {
  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ['user-subscriptions', user?.email],
    queryFn: () => base44.entities.Subscription.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: subscriptionPlans = [] } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => base44.entities.SubscriptionPlan.filter({ is_active: true }),
  });

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-emerald-100 text-emerald-800',
      cancelled: 'bg-red-100 text-red-800',
      past_due: 'bg-amber-100 text-amber-800',
      trialing: 'bg-blue-100 text-blue-800',
      unpaid: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-slate-100 text-slate-800';
  };

  const getPlatformLabel = (platform) => {
    const labels = {
      exchange: 'Vehicle Exchange',
      marketplace: 'Premium Marketplace',
      bundle: 'Bundle (Exchange + Marketplace)'
    };
    return labels[platform] || platform;
  };

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Subscription Management</h2>
        <Link to={createPageUrl("ManageSubscription")}>
          <Button className="bg-blue-600 hover:bg-blue-700">
            Manage Subscriptions
          </Button>
        </Link>
      </div>

      {subscriptions.length === 0 ? (
        <Card className="border-none shadow-lg">
          <CardContent className="p-16 text-center">
            <Star className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">No Active Subscriptions</h3>
            <p className="text-slate-600 mb-6">
              Subscribe to unlock full access to SWAPEX features
            </p>
            <Link to={createPageUrl("Pricing")}>
              <Button className="bg-amber-500 hover:bg-amber-600">
                View Plans
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {subscriptions.map((subscription) => {
            const plan = subscriptionPlans.find(p => p.plan_id === subscription.plan_id);
            
            return (
              <Card key={subscription.id} className="border-none shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {getPlatformLabel(subscription.platform)}
                      </CardTitle>
                      <p className="text-sm text-slate-600 mt-1">
                        {plan?.name || subscription.plan_id}
                      </p>
                    </div>
                    <Badge className={getStatusColor(subscription.status)}>
                      {subscription.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-600">Billing Cycle</p>
                      <p className="font-medium text-slate-900 capitalize">{subscription.billing_cycle}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Current Period</p>
                      <p className="font-medium text-slate-900">
                        {new Date(subscription.current_period_start).toLocaleDateString()} - {new Date(subscription.current_period_end).toLocaleDateString()}
                      </p>
                    </div>
                    {subscription.cancel_at_period_end && (
                      <div className="md:col-span-2">
                        <Badge className="bg-amber-100 text-amber-800">
                          Cancels on {new Date(subscription.current_period_end).toLocaleDateString()}
                        </Badge>
                      </div>
                    )}
                  </div>

                  {plan && (
                    <div className="pt-4 border-t">
                      <p className="text-sm text-slate-600 mb-2">Plan Features:</p>
                      <ul className="space-y-1">
                        {plan.features?.slice(0, 3).map((feature, idx) => (
                          <li key={idx} className="text-sm text-slate-700 flex items-center gap-2">
                            <span className="text-emerald-500">✓</span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="border-none shadow-lg bg-blue-50">
        <CardContent className="p-6">
          <h3 className="font-semibold text-slate-900 mb-2">Need Help?</h3>
          <p className="text-sm text-slate-600 mb-4">
            For billing inquiries or to update payment methods, visit the Manage Subscription page.
          </p>
          <Link to={createPageUrl("ManageSubscription")}>
            <Button variant="outline" size="sm">
              Go to Subscription Management
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}