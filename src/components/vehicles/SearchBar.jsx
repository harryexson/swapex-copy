import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SearchBar({ value, onChange, vehicles, placeholder }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  useEffect(() => {
    if (value.length >= 2) {
      const searchTermLower = value.toLowerCase();
      
      // Get unique suggestions from vehicles
      const makeSuggestions = new Set();
      const modelSuggestions = new Set();
      const fullNameSuggestions = new Set();

      vehicles.forEach(vehicle => {
        const make = vehicle.make?.toLowerCase();
        const model = vehicle.model?.toLowerCase();
        const year = vehicle.year?.toString();
        const color = vehicle.color?.toLowerCase();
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
        if (color?.includes(searchTermLower)) {
          fullNameSuggestions.add(`${vehicle.color} ${vehicle.make} ${vehicle.model}`);
        }
        if (year?.includes(searchTermLower)) {
          fullNameSuggestions.add(`${vehicle.year} ${vehicle.make}`);
        }
      });

      const allSuggestions = [
        ...Array.from(makeSuggestions).map(s => ({ text: s, type: 'make' })),
        ...Array.from(modelSuggestions).map(s => ({ text: s, type: 'model' })),
        ...Array.from(fullNameSuggestions).map(s => ({ text: s, type: 'vehicle' })),
      ].slice(0, 8);

      setSuggestions(allSuggestions);
      setShowSuggestions(allSuggestions.length > 0);
    } else {
      setShowSuggestions(false);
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

  const handleKeyDown = (e) => {
    if (!showSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0) {
          handleSuggestionClick(suggestions[highlightedIndex].text);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  const handleSuggestionClick = (suggestion) => {
    onChange(suggestion);
    setShowSuggestions(false);
    setHighlightedIndex(-1);
  };

  const handleClear = () => {
    onChange('');
    setShowSuggestions(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const highlightMatch = (text, search) => {
    const parts = text.split(new RegExp(`(${search})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === search.toLowerCase() ? (
            <span key={i} className="font-bold text-amber-600">{part}</span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
        <Input
          ref={inputRef}
          placeholder={placeholder || "Search by make, model, year, color..."}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
          className="pl-10 pr-10"
        />
        {value && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="py-2">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion.text)}
                  className={`w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex items-center gap-3 ${
                    index === highlightedIndex ? 'bg-amber-50' : ''
                  }`}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-sm text-slate-900">
                    {highlightMatch(suggestion.text, value)}
                  </span>
                  <span className="ml-auto text-xs text-slate-500 capitalize">
                    {suggestion.type}
                  </span>
                </button>
              ))}
            </div>
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-200">
              <p className="text-xs text-slate-500">
                Press <kbd className="px-1 py-0.5 bg-white rounded border border-slate-300">Enter</kbd> to search
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}