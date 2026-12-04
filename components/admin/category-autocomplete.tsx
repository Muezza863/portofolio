"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, Layers } from "lucide-react";
import { Input } from "@/components/ui/input";

interface CategoryAutocompleteProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: string[];
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  ariaDescribedBy?: string;
}

/**
 * Case-insensitive Category Autocomplete Input [PRD 4.2 ADM-08, Ticket T-14]
 * Suggests existing categories, while allowing free typing by admin.
 */
export function CategoryAutocomplete({
  id,
  value,
  onChange,
  suggestions,
  placeholder = "e.g. Web App, Mobile App, Open Source",
  disabled = false,
  error = false,
  ariaDescribedBy,
}: CategoryAutocompleteProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listboxId = `${inputId}-suggestions`;

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = useMemo(() => {
    if (!value.trim()) return suggestions;
    const query = value.trim().toLowerCase();
    return suggestions.filter((s) => s.toLowerCase().includes(query));
  }, [value, suggestions]);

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
      <div className="flex flex-wrap items-center justify-between gap-1">
        <label
          htmlFor={inputId}
          className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
        >
          <Layers className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span>Category</span>
        </label>
        <span className="text-xs text-muted-foreground">
          Free text with autocomplete suggestions
        </span>
      </div>

      <div className="relative">
        <Input
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          value={value}
          error={error}
          aria-describedby={ariaDescribedBy}
          aria-expanded={isOpen && filteredSuggestions.length > 0}
          aria-controls={listboxId}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="pr-11"
        />

        {suggestions.length > 0 && !disabled && (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="absolute top-1/2 right-0 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Toggle category suggestions"
            aria-expanded={isOpen}
            aria-controls={listboxId}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        )}

        {/* Suggestions Dropdown */}
        {isOpen && filteredSuggestions.length > 0 && !disabled && (
          <div
            id={listboxId}
            role="listbox"
            className="absolute top-full right-0 left-0 z-30 mt-1 max-h-56 overflow-y-auto border border-input bg-card text-foreground"
          >
            {filteredSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                role="option"
                aria-selected={
                  suggestion.toLowerCase() === value.trim().toLowerCase()
                }
                onClick={() => {
                  onChange(suggestion);
                  setIsOpen(false);
                }}
                className={`flex min-h-11 w-full items-center px-3 py-2 text-left text-sm transition-colors hover:bg-muted ${
                  suggestion.toLowerCase() === value.trim().toLowerCase()
                    ? "bg-muted font-semibold text-primary"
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
