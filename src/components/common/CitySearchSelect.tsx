"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, ChevronDown, MapPin, Check, X } from "lucide-react";
import { PAKISTAN_CITIES } from "@/lib/pakistan-data";

interface CitySearchSelectProps {
  value: string;
  onChange: (cityName: string) => void;
  compact?: boolean;
  showShippingHint?: boolean;
  placeholder?: string;
}

export default function CitySearchSelect({
  value,
  onChange,
  compact = false,
  showShippingHint = false,
  placeholder = "Search city or town...",
}: CitySearchSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedEntry = useMemo(
    () =>
      PAKISTAN_CITIES.find(
        (c) => c.name.toLowerCase() === value.trim().toLowerCase()
      ),
    [value]
  );

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PAKISTAN_CITIES;
    const startsWith: typeof PAKISTAN_CITIES = [];
    const contains: typeof PAKISTAN_CITIES = [];
    for (const c of PAKISTAN_CITIES) {
      const nameLower = c.name.toLowerCase();
      const provLower = c.province.toLowerCase();
      if (nameLower.startsWith(q)) {
        startsWith.push(c);
      } else if (nameLower.includes(q) || provLower.includes(q)) {
        contains.push(c);
      }
    }
    return [...startsWith, ...contains];
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  const handleSelect = (cityName: string) => {
    onChange(cityName);
    setIsOpen(false);
    setQuery("");
  };

  const displayLabel = selectedEntry
    ? showShippingHint && selectedEntry.name.toLowerCase() === "karachi"
      ? `${selectedEntry.name} (${selectedEntry.province}) — Flat Rs. 350`
      : compact
      ? selectedEntry.name
      : `${selectedEntry.name} (${selectedEntry.province})`
    : value || "Select City";

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        type="hidden"
        name="address-level2"
        autoComplete="address-level2"
        value={value}
      />

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={
          compact
            ? "w-full flex items-center justify-between gap-2 bg-[#F8F5F0] border border-[#E7E1D8] hover:border-[#7A6652] rounded-lg px-2.5 py-1.5 text-xs text-[#171717] font-medium focus:outline-none cursor-pointer"
            : "w-full flex items-center justify-between gap-2 text-xs p-3 border border-[#E7E1D8] hover:border-[#7A6652] rounded-xl focus:outline-none focus:border-[#7A6652] bg-[#F8F5F0] font-medium text-[#171717] text-left cursor-pointer"
        }
      >
        <span className="truncate flex items-center gap-1.5">
          {!compact && <MapPin className="w-3.5 h-3.5 text-[#7A6652] shrink-0" />}
          <span className="truncate">{displayLabel}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#7A6652] shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute z-50 mt-1.5 w-full min-w-[240px] right-0 bg-white border border-[#E7E1D8] rounded-xl shadow-xl overflow-hidden"
        >
          {/* Search Bar */}
          <div className="p-2 border-b border-[#E7E1D8] bg-[#FAF8F5] flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#7A6652] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setIsOpen(false);
                } else if (e.key === "Enter" && filteredCities.length > 0) {
                  e.preventDefault();
                  handleSelect(filteredCities[0].name);
                }
              }}
              placeholder={placeholder}
              className="w-full bg-transparent text-xs text-[#171717] placeholder:text-[#8E857B] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="text-[#8E857B] hover:text-[#171717]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* City List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-[#F5F1EB]">
            {filteredCities.length === 0 ? (
              <div className="p-4 text-center space-y-2">
                <p className="text-xs text-[#6B6259]">
                  No city matched &ldquo;{query}&rdquo;
                </p>
                {query.trim().length >= 2 && (
                  <button
                    type="button"
                    onClick={() => handleSelect(query.trim())}
                    className="text-xs font-semibold text-[#7A6652] hover:text-[#171717] underline cursor-pointer"
                  >
                    Use &ldquo;{query.trim()}&rdquo;
                  </button>
                )}
              </div>
            ) : (
              filteredCities.map((c) => {
                const isSelected =
                  c.name.toLowerCase() === value.trim().toLowerCase();
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleSelect(c.name)}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#F0EBE3] text-[#171717] font-bold"
                        : "text-[#2D2620] hover:bg-[#FAF8F5]"
                    }`}
                  >
                    <span className="truncate">
                      {c.name}
                      {showShippingHint && c.name.toLowerCase() === "karachi"
                        ? " — Flat Rs. 350"
                        : ""}
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-[#8E857B]">
                        {c.province}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#7A6652]" />
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
