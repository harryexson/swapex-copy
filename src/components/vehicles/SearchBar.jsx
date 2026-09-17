import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, X, History, TrendingUp, Bookmark, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function SearchBar({ value, onChange, vehicles = [], placeholder, onSaveSearch }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Load recent searches from localStorage
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const stored = localStorage.getItem("swapex_recent_searches");
      if (stored) return JSON.parse(stored).map(s => s.query || s);
    } catch {
      // ignore
    }
    return ["Porsche 911", "Mercedes AMG G63", "Tesla Model S Plaid", "GT-R Nismo"];
  });

  const popularSearches = ["Porsche 911 Turbo S", "Corvette Z06", "Audi RS6 Avant", "AMG G63", "F-150 Raptor R"];

  useEffect(() => {
    if (value && value.length >= 2) {
      const searchTermLower = value.toLowerCase();
      const makeSuggestions = new Set();
      const modelSuggestions = new Set();
      const fullNameSuggestions = new Set();

      vehicles.forEach(vehicle => {
        const make = vehicle.make?.toLowerCase();
        const model = vehicle.model?.toLowerCase();
        const year = vehicle.year?.toString();
        const fullName = `${vehicle.year} ${vehicle.make} ${vehicle.model}`.toLowerCase();

        if (make?.includes(searchTermLower)) {
          makeSuggestions.add(vehicle.make);
        }
        if (model?.includes(searchTermLower)) {
          modelSuggestions.add(`${vehicle.make} ${vehicle.model}`);
        }
        if (fullName.includes(searchTermLower)) {
          fullNameSuggestions.add(`${vehicle.year} ${vehicle.make} ${vehicle.model}`);
        }
      });

      const allSuggestions = [
        ...Array.from(makeSuggestions).map(s => ({ text: s, type: 'make' })),
        ...Array.from(modelSuggestions).map(s => ({ text: s, type: 'model' })),
        ...Array.from(fullNameSuggestions).map(s => ({ text: s, type: 'vehicle' })),
      ].slice(0, 6);

      setSuggestions(allSuggestions);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
    }
  }, [value, vehicles]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        !inputRef.current?.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectQuery = (query) => {
    onChange(query);
    setShowSuggestions(false);

    // Update recent searches
    const updated = [query, ...recentSearches.filter(q => q !== query)].slice(0, 6);
    setRecentSearches(updated);
    try {
      localStorage.setItem("swapex_recent_searches", JSON.stringify(updated.map(q => ({ query: q, time: "Just now" }))));
    } catch {
      // ignore
    }
  };

  const handleClear = () => {
    onChange('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleSaveCurrent = () => {
    if (!value) return;
    if (onSaveSearch) {
      onSaveSearch(value);
    }
    toast.success(`Search for "${value}" saved with notification alerts`);
  };

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
        <Input
          ref={inputRef}
          placeholder={placeholder || "Search by make, model, year, trim, or location..."}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          className="bg-white/[0.04] border-white/10 text-white pl-10 pr-24 py-5 rounded-2xl text-sm focus:border-amber-500/50 shadow-inner"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-full text-neutral-500 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {value && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleSaveCurrent}
              className="text-xs text-amber-400 hover:text-amber-300 h-7 px-2"
              title="Save this search"
            >
              <Bookmark className="w-3.5 h-3.5 mr-1" /> Save
            </Button>
          )}
        </div>
      </div>

      {/* Autocomplete & Recent Search Drawer */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-50 w-full mt-2 bg-[#0d0e12]/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl"
          >
            {/* Live suggestions */}
            {suggestions.length > 0 && (
              <div className="p-2 border-b border-white/10">
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider px-3 py-1">Matching Vehicles</p>
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectQuery(s.text)}
                    className="w-full px-3 py-2 text-left hover:bg-white/10 rounded-xl transition-colors flex items-center justify-between group"
                  >
                    <span className="text-xs font-semibold text-neutral-200 group-hover:text-amber-400 flex items-center gap-2">
                      <Search className="w-3.5 h-3.5 text-neutral-500" />
                      {s.text}
                    </span>
                    <Badge className="bg-white/[0.06] text-[10px] text-neutral-500 capitalize">{s.type}</Badge>
                  </button>
                ))}
              </div>
            )}

            {/* Recent & Popular searches */}
            <div className="p-3 bg-white/[0.02] grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <History className="w-3 h-3 text-neutral-500" /> Recent Searches
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {recentSearches.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectQuery(q)}
                      className="px-2.5 py-1 bg-white/[0.04] hover:bg-amber-500/20 border border-white/10 text-[11px] font-medium text-neutral-300 hover:text-amber-400 rounded-lg transition-all"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-3 h-3 text-amber-400" /> Popular Swaps
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {popularSearches.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectQuery(p)}
                      className="px-2.5 py-1 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] font-medium text-neutral-300 hover:text-white rounded-lg transition-all"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}