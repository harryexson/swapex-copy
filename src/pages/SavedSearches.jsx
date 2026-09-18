import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Trash2, Edit, Bell } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function SavedSearchesPage() {
  const [user, setUser] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingSearch, setEditingSearch] = useState(null);
  const [searchData, setSearchData] = useState({
    name: '',
    make: '',
    model: '',
    min_year: '',
    max_year: '',
    body_type: 'all',
    fuel_type: 'all',
    max_mileage: '',
    min_price: '',
    max_price: ''
  });

  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: userData, isLoading } = useQuery({
    queryKey: ['user-saved-searches', user?.email],
    queryFn: async () => {
      const users = await base44.entities.User.filter({ email: user.email });
      return users[0];
    },
    enabled: !!user?.email,
  });

  const savedSearches = userData?.saved_searches || [];

  const saveSearchMutation = useMutation({
    mutationFn: async (newSearch) => {
      const existingSearches = userData?.saved_searches || [];
      let updatedSearches;

      if (editingSearch) {
        updatedSearches = existingSearches.map(s => 
          s.id === editingSearch.id ? { ...newSearch, id: editingSearch.id } : s
        );
      } else {
        updatedSearches = [...existingSearches, { ...newSearch, id: Date.now().toString() }];
      }

      await base44.auth.updateMe({
        saved_searches: updatedSearches
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user-saved-searches']);
      setShowDialog(false);
      setEditingSearch(null);
      resetForm();
      toast.success(editingSearch ? 'Search updated' : 'Search saved');
    }
  });

  const deleteSearchMutation = useMutation({
    mutationFn: async (searchId) => {
      const updatedSearches = savedSearches.filter(s => s.id !== searchId);
      await base44.auth.updateMe({
        saved_searches: updatedSearches
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user-saved-searches']);
      toast.success('Search deleted');
    }
  });

  const resetForm = () => {
    setSearchData({
      name: '',
      make: '',
      model: '',
      min_year: '',
      max_year: '',
      body_type: 'all',
      fuel_type: 'all',
      max_mileage: '',
      min_price: '',
      max_price: ''
    });
  };

  const handleEdit = (search) => {
    setEditingSearch(search);
    setSearchData(search);
    setShowDialog(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchData.name) {
      toast.error('Please give your search a name');
      return;
    }
    saveSearchMutation.mutate(searchData);
  };

  const getSearchSummary = (search) => {
    const parts = [];
    if (search.make) parts.push(search.make);
    if (search.model) parts.push(search.model);
    if (search.min_year || search.max_year) {
      parts.push(`${search.min_year || 'any'}-${search.max_year || 'any'} year`);
    }
    if (search.body_type && search.body_type !== 'all') parts.push(search.body_type);
    return parts.join(' • ') || 'All vehicles';
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#08090c] p-8">
        <Skeleton className="h-96 max-w-4xl mx-auto" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Search className="w-8 h-8 text-blue-600" />
              Saved Searches
            </h1>
            <p className="text-neutral-400 mt-2">
              Get notified when vehicles matching your criteria are listed
            </p>
          </div>
          <Dialog open={showDialog} onOpenChange={(open) => {
            setShowDialog(open);
            if (!open) {
              setEditingSearch(null);
              resetForm();
            }
          }}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                New Search
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingSearch ? 'Edit Saved Search' : 'Create Saved Search'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Search Name *</Label>
                  <Input
                    placeholder="e.g., SUVs under 50k miles"
                    value={searchData.name}
                    onChange={(e) => setSearchData({ ...searchData, name: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Make</Label>
                    <Input
                      placeholder="e.g., Toyota"
                      value={searchData.make}
                      onChange={(e) => setSearchData({ ...searchData, make: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Model</Label>
                    <Input
                      placeholder="e.g., Camry"
                      value={searchData.model}
                      onChange={(e) => setSearchData({ ...searchData, model: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Year</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 2018"
                      value={searchData.min_year}
                      onChange={(e) => setSearchData({ ...searchData, min_year: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Max Year</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 2024"
                      value={searchData.max_year}
                      onChange={(e) => setSearchData({ ...searchData, max_year: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Body Type</Label>
                    <Select 
                      value={searchData.body_type} 
                      onValueChange={(value) => setSearchData({ ...searchData, body_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="sedan">Sedan</SelectItem>
                        <SelectItem value="suv">SUV</SelectItem>
                        <SelectItem value="truck">Truck</SelectItem>
                        <SelectItem value="coupe">Coupe</SelectItem>
                        <SelectItem value="wagon">Wagon</SelectItem>
                        <SelectItem value="van">Van</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Fuel Type</Label>
                    <Select 
                      value={searchData.fuel_type} 
                      onValueChange={(value) => setSearchData({ ...searchData, fuel_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="gasoline">Gasoline</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="electric">Electric</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Max Mileage</Label>
                  <Input
                    type="number"
                    placeholder="e.g., 50000"
                    value={searchData.max_mileage}
                    onChange={(e) => setSearchData({ ...searchData, max_mileage: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Price</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 15000"
                      value={searchData.min_price}
                      onChange={(e) => setSearchData({ ...searchData, min_price: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Max Price</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 35000"
                      value={searchData.max_price}
                      onChange={(e) => setSearchData({ ...searchData, max_price: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setShowDialog(false)} className="flex-1">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saveSearchMutation.isPending} className="flex-1 bg-blue-600 hover:bg-blue-700">
                    {saveSearchMutation.isPending ? 'Saving...' : editingSearch ? 'Update Search' : 'Save Search'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : savedSearches.length === 0 ? (
          <Card className="border-none shadow-lg">
            <CardContent className="p-16 text-center">
              <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Saved Searches</h3>
              <p className="text-neutral-400 mb-6">
                Create a saved search to get notified when matching vehicles are listed
              </p>
              <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Search
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {savedSearches.map((search) => (
              <Card key={search.id} className="border-none shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Bell className="w-5 h-5 text-blue-600" />
                        {search.name}
                      </CardTitle>
                      <p className="text-sm text-neutral-500 mt-1">
                        {getSearchSummary(search)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(search)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteSearchMutation.mutate(search.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {search.make && <Badge variant="outline">{search.make}</Badge>}
                    {search.model && <Badge variant="outline">{search.model}</Badge>}
                    {(search.min_year || search.max_year) && (
                      <Badge variant="outline">
                        {search.min_year || 'any'} - {search.max_year || 'any'}
                      </Badge>
                    )}
                    {search.body_type && search.body_type !== 'all' && (
                      <Badge variant="outline" className="capitalize">{search.body_type}</Badge>
                    )}
                    {search.max_mileage && (
                      <Badge variant="outline">≤ {Number(search.max_mileage).toLocaleString()} mi</Badge>
                    )}
                    {(search.min_price || search.max_price) && (
                      <Badge variant="outline">
                        ${search.min_price ? Number(search.min_price).toLocaleString() : '0'} - 
                        ${search.max_price ? Number(search.max_price).toLocaleString() : '∞'}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}