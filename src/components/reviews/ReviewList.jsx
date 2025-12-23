import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, ThumbsUp, MessageSquare } from "lucide-react";
import { format } from "date-fns";

export default function ReviewList({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-12 text-center">
          <Star className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No reviews yet</p>
        </CardContent>
      </Card>
    );
  }

  const StarDisplay = ({ rating }) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${
            star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <Card key={review.id} className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <StarDisplay rating={review.rating} />
                  <span className="text-lg font-bold text-slate-900">
                    {review.rating.toFixed(1)}
                  </span>
                  {review.would_recommend && (
                    <Badge className="bg-emerald-100 text-emerald-800">
                      <ThumbsUp className="w-3 h-3 mr-1" />
                      Recommended
                    </Badge>
                  )}
                  {review.verified_transaction && (
                    <Badge variant="outline" className="text-blue-600 border-blue-200">
                      Verified Transaction
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-slate-500">
                  {format(new Date(review.created_date), 'MMMM d, yyyy')}
                </p>
              </div>
              <Badge className="capitalize">
                {review.transaction_type}
              </Badge>
            </div>

            {/* Detailed Ratings */}
            {(review.communication_rating || review.reliability_rating || review.vehicle_accuracy_rating) && (
              <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-slate-50 rounded-lg">
                {review.communication_rating > 0 && (
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Communication</p>
                    <StarDisplay rating={review.communication_rating} />
                  </div>
                )}
                {review.reliability_rating > 0 && (
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Reliability</p>
                    <StarDisplay rating={review.reliability_rating} />
                  </div>
                )}
                {review.vehicle_accuracy_rating > 0 && (
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Accuracy</p>
                    <StarDisplay rating={review.vehicle_accuracy_rating} />
                  </div>
                )}
              </div>
            )}

            {/* Review Text */}
            {review.review_text && (
              <p className="text-slate-700 leading-relaxed mb-4">
                "{review.review_text}"
              </p>
            )}

            {/* Reviewer Info */}
            <p className="text-sm text-slate-500">
              Review by {review.created_by}
            </p>

            {/* Response from Reviewed User */}
            {review.response_from_reviewed && (
              <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-semibold text-blue-900">Response</p>
                </div>
                <p className="text-sm text-slate-700">{review.response_from_reviewed}</p>
                <p className="text-xs text-slate-500 mt-2">
                  {format(new Date(review.response_date), 'MMMM d, yyyy')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}