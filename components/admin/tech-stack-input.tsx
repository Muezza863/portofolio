"use client";

import { useState, useRef, useEffect, useMemo, type KeyboardEvent } from "react";
import { Cpu, X } from "lucide-react";

interface TechStackInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions: string[];
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Case-insensitive Tech Stack Tag Input [PRD 4.2 ADM-08, Ticket T-14]
 * - Multi-tag display
 * - Autocomplete dropdown for existing tech tags
 * - Enter or comma to add tag
 * - Backspace to remove last tag
 * - Case-insensitive duplicate prevention
 */
export function TechStackInput({
  value = [],
  onChange,
  suggestions = [],
  placeholder = "Add technology (e.g. Next.js, TypeScript, Tailwind) and press Enter...",
  disabled = false,
}: TechStackInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter suggestions: exclude already selected tags, match case-insensitively with input
  const filteredSuggestions = useMemo(() => {
    const selectedLower = new Set(value.map((t) => t.toLowerCase()));
    const query = inputValue.trim().toLowerCase();

    return suggestions.filter((s) => {
      if (selectedLower.has(s.toLowerCase())) return false;
      if (!query) return true;
      return s.toLowerCase().includes(query);
    });
  }, [value, inputValue, suggestions]);

  // Click outside listener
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

  function addTag(tag: string) {
    const trimmed = tag.trim().replace(/\s+/g, " ");
    if (!trimmed) return;

    // Check duplicate case-insensitively
    const exists = value.some(
      (t) => t.toLowerCase() === trimmed.toLowerCase()
    );

    if (!exists) {
      onChange([...value, trimmed]);
    }

    setInputValue("");
    setIsOpen(false);
    inputRef.current?.focus();
  }

  function removeTag(index: number) {
    if (disabled) return;
    const newTags = value.filter((_, i) => i !== index);
    onChange(newTags);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;

    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (inputValue.trim()) {
        addTag(inputValue);
      }
    } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
      e.preventDefault();
      removeTag(value.length - 1);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Cpu className="h-4 w-4 text-muted-foreground" />
          <span>Tech Stack</span>
        </label>
        <span className="text-xs text-muted-foreground">
          Type and press Enter or comma
        </span>
      </div>

      {/* Main Tag Container Box */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex flex-wrap items-center gap-1.5 min-h-[42px] rounded-xl border border-input bg-card p-2 text-sm shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:border-transparent transition-all cursor-text"
      >
        {/* Selected Tags */}
        {value.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
          >
            <span>{tag}</span>
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeTag(index);
                }}
                className="rounded-full p-0.5 hover:bg-secondary-foreground/10 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={`Remove ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        ))}

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : "Add more..."}
          disabled={disabled}
          className="flex-1 min-w-[140px] bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
        />
      </div>

      {/* Suggestions Dropdown */}
      {isOpen && filteredSuggestions.length > 0 && !disabled && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-50">
          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Suggested Technologies
          </p>
          <div className="flex flex-wrap gap-1 p-1">
            {filteredSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addTag(suggestion)}
                className="inline-flex items-center rounded-lg border border-border/60 bg-muted/40 px-2 py-1 text-xs text-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-colors"
              >
                + {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
