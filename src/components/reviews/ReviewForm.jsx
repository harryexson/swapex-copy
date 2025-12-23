import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, ThumbsUp } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

export default function ReviewForm({ onSubmit, reviewedUserName, transactionType }) {
  const [formData, setFormData] = useState({
    rating: 0,
    communication_rating: 0,
    reliability_rating: 0,
    vehicle_accuracy_rating: 0,
    review_text: '',
    would_recommend: false,
  });
  const [hoveredRating, setHoveredRating] = useState(0);

  const StarRating = ({ value, onChange, label, hovered, onHover }) => (
    <div>
      <Label className="text-sm font-medium mb-2 block">{label}</Label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => onHover(star)}
            onMouseLeave={() => onHover(0)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 transition-colors ${
                star <= (hovered || value)
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.rating === 0) {
      alert('Please provide an overall rating');
      return;
    }
    onSubmit(formData);
  };

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle>Rate Your Experience with {reviewedUserName}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Overall Rating */}
          <div>
            <StarRating
              value={formData.rating}
              onChange={(value) => setFormData({ ...formData, rating: value })}
              label="Overall Rating *"
              hovered={hoveredRating}
              onHover={setHoveredRating}
            />
            <p className="text-xs text-slate-500 mt-1">
              {formData.rating === 0
                ? 'Click to rate'
                : formData.rating === 1
                ? 'Poor'
                : formData.rating === 2
                ? 'Fair'
                : formData.rating === 3
                ? 'Good'
                : formData.rating === 4
                ? 'Very Good'
                : 'Excellent'}
            </p>
          </div>

          {/* Communication Rating */}
          <StarRating
            value={formData.communication_rating}
            onChange={(value) => setFormData({ ...formData, communication_rating: value })}
            label="Communication"
            hovered={0}
            onHover={() => {}}
          />

          {/* Reliability Rating */}
          <StarRating
            value={formData.reliability_rating}
            onChange={(value) => setFormData({ ...formData, reliability_rating: value })}
            label="Reliability & Honesty"
            hovered={0}
            onHover={() => {}}
          />

          {/* Vehicle Accuracy Rating */}
          <StarRating
            value={formData.vehicle_accuracy_rating}
            onChange={(value) => setFormData({ ...formData, vehicle_accuracy_rating: value })}
            label="Vehicle Condition Accuracy"
            hovered={0}
            onHover={() => {}}
          />

          {/* Written Review */}
          <div>
            <Label htmlFor="review">Your Review</Label>
            <Textarea
              id="review"
              value={formData.review_text}
              onChange={(e) => setFormData({ ...formData, review_text: e.target.value })}
              placeholder="Share your experience with this transaction..."
              rows={5}
              className="mt-2"
            />
            <p className="text-xs text-slate-500 mt-1">
              Be honest and constructive. This helps others make informed decisions.
            </p>
          </div>

          {/* Would Recommend */}
          <label className="flex items-center gap-3 cursor-pointer">
            <Checkbox
              checked={formData.would_recommend}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, would_recommend: checked })
              }
            />
            <div className="flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-medium">
                I would recommend this person to others
              </span>
            </div>
          </label>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600">
              Submit Review
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}