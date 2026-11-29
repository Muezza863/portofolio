"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Layers, ChevronDown } from "lucide-react";

interface CategoryAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  suggestions: string[];
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Case-insensitive Category Autocomplete Input [PRD 4.2 ADM-08, Ticket T-14]
 * Suggests existing categories, while allowing free typing by admin.
 */
export function CategoryAutocomplete({
  value,
  onChange,
  suggestions,
  placeholder = "e.g. Web App, Mobile App, Open Source",
  disabled = false,
}: CategoryAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter suggestions case-insensitively based on input
  const filteredSuggestions = useMemo(() => {
    if (!value.trim()) return suggestions;
    const query = value.trim().toLowerCase();
    return suggestions.filter((s) => s.toLowerCase().includes(query));
  }, [value, suggestions]);

  // Click outside listener to close dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Layers className="h-4 w-4 text-muted-foreground" />
          <span>Category</span>
        </label>
        <span className="text-xs text-muted-foreground">
          Free text with autocomplete suggestions
        </span>
      </div>

      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 transition-all pr-8"
        />

        {suggestions.length > 0 && !disabled && (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded"
            tabIndex={-1}
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
          </button>
        )}

        {/* Suggestions Dropdown */}
        {isOpen && filteredSuggestions.length > 0 && !disabled && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-50">
            {filteredSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  onChange(suggestion);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition-colors hover:bg-muted ${
                  suggestion.toLowerCase() === value.trim().toLowerCase()
                    ? "font-semibold bg-muted/60 text-primary"
                    : "text-foreground"
                }`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
