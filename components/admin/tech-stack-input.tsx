"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Cpu, X } from "lucide-react";

interface TechStackInputProps {
  id?: string;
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
  id,
  value = [],
  onChange,
  suggestions = [],
  placeholder = "Add technology (e.g. Next.js, TypeScript, Tailwind) and press Enter...",
  disabled = false,
}: TechStackInputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listboxId = `${inputId}-suggestions`;

  const [inputValue, setInputValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredSuggestions = useMemo(() => {
    const selectedLower = new Set(value.map((t) => t.toLowerCase()));
    const query = inputValue.trim().toLowerCase();

    return suggestions.filter((s) => {
      if (selectedLower.has(s.toLowerCase())) return false;
      if (!query) return true;
      return s.toLowerCase().includes(query);
    });
  }, [value, inputValue, suggestions]);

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
      <div className="flex flex-wrap items-center justify-between gap-1">
        <label
          htmlFor={inputId}
          className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
        >
          <Cpu className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span>Tech Stack</span>
        </label>
        <span className="text-xs text-muted-foreground">
          Type and press Enter or comma
        </span>
      </div>

      {/* Main Tag Container Box */}
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 border border-input bg-card p-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
        {value.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            className="inline-flex min-h-11 items-center border border-border bg-secondary pl-3 text-xs font-medium text-secondary-foreground"
          >
            <span>{tag}</span>
            {!disabled && (
              <button
                type="button"
                onClick={() => removeTag(index)}
                className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                aria-label={`Remove ${tag}`}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </span>
        ))}

        <input
          id={inputId}
          ref={inputRef}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : "Add more..."}
          disabled={disabled}
          aria-expanded={isOpen && filteredSuggestions.length > 0}
          aria-controls={listboxId}
          className="min-h-11 min-w-[160px] flex-1 bg-transparent px-2 text-base text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* Suggestions Dropdown */}
      {isOpen && filteredSuggestions.length > 0 && !disabled && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-30 mt-1 max-h-56 overflow-y-auto border border-input bg-card p-2 text-foreground"
        >
          <p className="px-1 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Suggested Technologies
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {filteredSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => addTag(suggestion)}
                className="inline-flex min-h-11 items-center border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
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
