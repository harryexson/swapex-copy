import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Sparkles, 
  Star, 
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Filter
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function MatchSuggestions({ showTitle = true, limit = 6 }) {
  const [user, setUser] = useState(null);
  const [sortBy, setSortBy] = useState('score'); // score, value, location
  const [filterMinScore, setFilterMinScore] = useState(50);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: matchData, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['swap-matches', user?.email],
    queryFn: async () => {
      const response = await base44.functions.invoke('matchSwapPartners', {});
      return response.data;
    },
    enabled: !!user?.email,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const matches = matchData?.matches || [];
  const totalMatches = matchData?.total_matches || 0;

  // Apply filters and sorting
  const filteredMatches = matches
    .filter(match => match.match_score >= filterMinScore)
    .sort((a, b) => {
      if (sortBy === 'score') return b.match_score - a.match_score;
      if (sortBy === 'value') {
        const valueDiffA = Math.abs(a.my_vehicle.estimated_value - a.their_vehicle.estimated_value);
        const valueDiffB = Math.abs(b.my_vehicle.estimated_value - b.their_vehicle.estimated_value);
        return valueDiffA - valueDiffB;
      }
      return b.match_score - a.match_score;
    })
    .slice(0, limit);

  const getMatchQualityColor = (score) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-amber-600 bg-amber-100';
    return 'text-slate-600 bg-slate-100';
  };

  const getMatchQualityLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Great Match';
    if (score >= 40) return 'Good Match';
    return 'Fair Match';
  };

  const MatchCard = ({ match }) => {
    const getPrimaryPhoto = (photos) => {
      if (photos?.exterior_front?.[0]) return photos.exterior_front[0];
      if (photos?.exterior_sides?.[0]) return photos.exterior_sides[0];
      return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800';
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
      >
        <Card className="border-none shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
          <div className="relative">
            {/* Match Score Badge */}
            <div className="absolute top-4 left-4 z-10">
              <div className={`px-3 py-1.5 rounded-full ${getMatchQualityColor(match.match_score)} font-bold text-sm flex items-center gap-1 shadow-lg`}>
                <Sparkles className="w-4 h-4" />
                {match.match_score}%
              </div>
            </div>

            {/* Your Vehicle */}
            <div className="relative h-48 bg-slate-200">
              <img
                src={getPrimaryPhoto(match.my_vehicle.photos)}
                alt={`${match.my_vehicle.year} ${match.my_vehicle.make}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="text-white text-sm font-medium">Your Vehicle</p>
                <p className="text-white font-bold">
                  {match.my_vehicle.year} {match.my_vehicle.make} {match.my_vehicle.model}
                </p>
              </div>
            </div>

            {/* Swap Arrow */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <div className="w-12 h-12 bg-[#26C090] rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <ArrowRight className="w-6 h-6 text-white transform rotate-90" />
              </div>
            </div>

            {/* Their Vehicle */}
            <div className="relative h-48 bg-slate-200">
              <img
                src={getPrimaryPhoto(match.their_vehicle.photos)}
                alt={`${match.their_vehicle.year} ${match.their_vehicle.make}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="text-white text-sm font-medium">Potential Match</p>
                <p className="text-white font-bold">
                  {match.their_vehicle.year} {match.their_vehicle.make} {match.their_vehicle.model}
                </p>
              </div>
            </div>
          </div>

          <CardContent className="p-6 space-y-4">
            {/* Match Quality */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-600">Match Quality</span>
                <span className="text-sm font-bold text-slate-900">
                  {getMatchQualityLabel(match.match_score)}
                </span>
              </div>
              <Progress value={match.match_score} className="h-2" />
            </div>

            {/* Match Reasons */}
            <div className="space-y-2">
              {match.match_reasons.slice(0, 3).map((reason, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-700">{reason}</span>
                </div>
              ))}
            </div>

            {/* Owner Info */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-[#26C090] to-[#1FA87C] rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {match.their_vehicle.owner_name?.[0]?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-sm text-slate-900">
                    {match.their_vehicle.owner_name}
                  </p>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-[#26C090] fill-[#26C090]" />
                    <span className="text-xs text-slate-600">
                      {match.their_vehicle.owner_rating?.toFixed(1)} ({match.their_vehicle.owner_reviews_count})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Value Comparison */}
            {match.my_vehicle.estimated_value && match.their_vehicle.estimated_value && (
              <div className="flex items-center justify-between text-sm pt-2">
                <div>
                  <p className="text-slate-600">Your Value</p>
                  <p className="font-bold text-slate-900">
                    ${match.my_vehicle.estimated_value.toLocaleString()}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <div className="text-right">
                  <p className="text-slate-600">Their Value</p>
                  <p className="font-bold text-slate-900">
                    ${match.their_vehicle.estimated_value.toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Link 
                to={`${createPageUrl("VehicleDetails")}?id=${match.their_vehicle.id}`}
                className="flex-1"
              >
                <Button variant="outline" className="w-full">
                  View Details
                </Button>
              </Link>
              <Link 
                to={`${createPageUrl("VehicleDetails")}?id=${match.their_vehicle.id}`}
                className="flex-1"
              >
                <Button className="w-full bg-[#26C090] hover:bg-[#1FA87C]">
                  Make Offer
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {showTitle && (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Smart Match Suggestions</h2>
            <p className="text-slate-600">Finding your perfect swap partners...</p>
          </div>
        )}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-[600px] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Failed to load match suggestions. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  if (matches.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No Matches Yet</h3>
          <p className="text-slate-600 mb-6 max-w-md mx-auto">
            {matchData?.message || 'List your vehicles and add items to your wishlist to get personalized match suggestions'}
          </p>
          <div className="flex gap-3 justify-center">
            <Link to={createPageUrl("MyVehicles")}>
              <Button className="bg-[#26C090] hover:bg-[#1FA87C]">
                List a Vehicle
              </Button>
            </Link>
            <Link to={createPageUrl("Profile")}>
              <Button variant="outline">
                Add to Wishlist
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {showTitle && (
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#26C090]" />
              Smart Match Suggestions
            </h2>
            <p className="text-slate-600">
              Found <strong>{totalMatches}</strong> potential swap partners based on your preferences
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      )}

      {/* Filters & Sorting */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-sm text-slate-600">Sort by:</span>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="score">Match Score</SelectItem>
              <SelectItem value="value">Value Similarity</SelectItem>
              <SelectItem value="location">Location</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">Min Score:</span>
          <Select value={filterMinScore.toString()} onValueChange={(v) => setFilterMinScore(parseInt(v))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30% +</SelectItem>
              <SelectItem value="50">50% +</SelectItem>
              <SelectItem value="70">70% +</SelectItem>
              <SelectItem value="80">80% +</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredMatches.length < matches.length && (
          <Badge variant="outline" className="ml-auto">
            Showing {filteredMatches.length} of {matches.length}
          </Badge>
        )}
      </div>

      {/* Match Quality Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
          <span className="text-slate-600">Excellent (80%+)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span className="text-slate-600">Great (60-79%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-[#26C090] rounded-full"></div>
          <span className="text-slate-600">Good (40-59%)</span>
        </div>
      </div>

      {/* Matches Grid */}
      <AnimatePresence mode="popLayout">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((match, index) => (
            <MatchCard key={`${match.their_vehicle.id}-${index}`} match={match} />
          ))}
        </div>
      </AnimatePresence>

      {/* View All Link */}
      {limit && matches.length > limit && (
        <div className="text-center pt-6">
          <Link to={createPageUrl("MatchSuggestions")}>
            <Button variant="outline" size="lg">
              View All {matches.length} Matches
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}