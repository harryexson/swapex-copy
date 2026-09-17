import React, { useState } from "react";
import { X, Star, RotateCcw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function SortAndFilterDrawer({
  isOpen,
  onClose,
  onApply,
  initialFilters = {}
}) {
  const [selectedBrand, setSelectedBrand] = useState(initialFilters.brand || "All");
  const [condition, setCondition] = useState(initialFilters.condition || "All");
  const [priceRange, setPriceRange] = useState(initialFilters.priceRange || [80, 200]); // in thousands
  const [sortBy, setSortBy] = useState(initialFilters.sortBy || "Most Recent");
  const [rating, setRating] = useState(initialFilters.rating || "All");

  const brands = ["All", "BMW", "Mercedes", "Tesla", "Porsche", "Audi", "Hyundai", "Nissan"];
  const conditions = ["All", "New", "Used"];
  const sortOptions = ["Popular", "Most Recent", "Price High", "Price Low"];
  const ratings = ["All", "5", "4", "3"];

  // Histogram mock heights to reproduce visual histogram bars from the inspiration screenshot
  const histogramBars = [20, 35, 45, 80, 65, 95, 70, 50, 85, 40, 30, 20];

  const handleReset = () => {
    setSelectedBrand("All");
    setCondition("All");
    setPriceRange([80, 200]);
    setSortBy("Most Recent");
    setRating("All");
  };

  const handleApply = () => {
    if (onApply) {
      onApply({
        brand: selectedBrand,
        condition,
        minPrice: priceRange[0] * 1000,
        maxPrice: priceRange[1] * 1000,
        sortBy,
        rating,
      });
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto rounded-[32px] p-6 bg-white/[0.04] border border-white/10 shadow-2xl">
        
        {/* Modal Handle & Header */}
        <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-3" />
        <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/10">
          <DialogTitle className="text-xl font-extrabold text-white mx-auto">
            Sort & Filter
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          
          {/* 1. Car Brands */}
          <div>
            <label className="text-xs font-bold text-white block mb-2.5">
              Car Brands
            </label>
            <div className="flex flex-wrap gap-2">
              {brands.map((b) => {
                const active = selectedBrand === b;
                return (
                  <button
                    key={b}
                    onClick={() => setSelectedBrand(b)}
                    className={`text-xs px-4 py-2 rounded-full font-bold transition-all ${
                      active
                        ? "bg-amber-400 text-black shadow-sm"
                        : "bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] border border-white/10/80"
                    }`}
                  >
                    {b}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Car Condition */}
          <div>
            <label className="text-xs font-bold text-white block mb-2.5">
              Car Condition
            </label>
            <div className="flex flex-wrap gap-2">
              {conditions.map((c) => {
                const active = condition === c;
                return (
                  <button
                    key={c}
                    onClick={() => setCondition(c)}
                    className={`text-xs px-5 py-2 rounded-full font-bold transition-all ${
                      active
                        ? "bg-amber-400 text-black shadow-sm"
                        : "bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] border border-white/10/80"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Price Range with Histogram */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-white">
                Price Range
              </label>
              <span className="text-xs font-extrabold text-white">
                ${priceRange[0]}K - ${priceRange[1]}K
              </span>
            </div>

            {/* Visual Histogram Bars */}
            <div className="h-12 flex items-end gap-1.5 px-2 mb-2">
              {histogramBars.map((height, i) => {
                const barPosition = (i / (histogramBars.length - 1)) * 250;
                const isInRange = barPosition >= priceRange[0] && barPosition <= priceRange[1];
                return (
                  <div
                    key={i}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-t-sm transition-all duration-300 ${
                      isInRange ? "bg-amber-400" : "bg-white/[0.04]/10"
                    }`}
                  />
                );
              })}
            </div>

            {/* Slider */}
            <Slider
              value={priceRange}
              onValueChange={setPriceRange}
              min={20}
              max={300}
              step={5}
              className="py-1"
            />
            <div className="flex justify-between text-xs font-bold text-neutral-500 mt-2">
              <span>${priceRange[0]}K</span>
              <span>${priceRange[1]}K</span>
            </div>
          </div>

          {/* 4. Sort By */}
          <div>
            <label className="text-xs font-bold text-white block mb-2.5">
              Sort By
            </label>
            <div className="flex flex-wrap gap-2">
              {sortOptions.map((s) => {
                const active = sortBy === s;
                return (
                  <button
                    key={s}
                    onClick={() => setSortBy(s)}
                    className={`text-xs px-4 py-2 rounded-full font-bold transition-all ${
                      active
                        ? "bg-amber-400 text-black shadow-sm"
                        : "bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] border border-white/10/80"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Rating */}
          <div>
            <label className="text-xs font-bold text-white block mb-2.5">
              Rating
            </label>
            <div className="flex flex-wrap gap-2">
              {ratings.map((r) => {
                const active = rating === r;
                return (
                  <button
                    key={r}
                    onClick={() => setRating(r)}
                    className={`text-xs px-4 py-2 rounded-full font-bold flex items-center gap-1.5 transition-all ${
                      active
                        ? "bg-amber-400 text-black shadow-sm"
                        : "bg-white/[0.03] text-neutral-300 hover:bg-white/[0.06] border border-white/10/80"
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span>{r === "All" ? "All" : r}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons: Reset & Apply (Exact Inspiration layout) */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
            <Button
              variant="outline"
              onClick={handleReset}
              className="w-full rounded-full py-6 text-xs font-bold border-white/10 text-neutral-300 hover:bg-white/[0.03]"
            >
              Reset
            </Button>
            <Button
              onClick={handleApply}
              className="w-full rounded-full py-6 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-md"
            >
              Apply
            </Button>
          </div>

        </div>

      </DialogContent>
    </Dialog>
  );
}
