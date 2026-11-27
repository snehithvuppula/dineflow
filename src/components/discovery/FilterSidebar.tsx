/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ExperienceCategory,
  AmbienceType,
  CuisineType,
  FacilityType,
  OccasionType
} from '../../types/index.ts';
import { RotateCcw, SlidersHorizontal, Users, Check, X } from 'lucide-react';

export interface FilterState {
  budgetPreset: number | 'all' | 'custom'; // e.g. 200, 500, 1000, 2000, 9999
  customMaxBudget: number;
  guestCount: number;
  experienceLevels: ExperienceCategory[];
  ambiences: AmbienceType[];
  cuisines: CuisineType[];
  facilities: FacilityType[];
  occasions: OccasionType[];
  minRating: number;
  vegOnly: boolean;
  openNowOnly: boolean;
  maxDistance: number;
  sortBy: 'recommended' | 'rating' | 'price-asc' | 'price-desc' | 'reviews' | 'nearest';
}

interface FilterSidebarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onReset: () => void;
  isMobileDrawer?: boolean;
  onCloseMobile?: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  setFilters,
  onReset,
  isMobileDrawer = false,
  onCloseMobile
}) => {
  const calculatedTotalBudget = (
    filters.budgetPreset === 'all'
      ? 0
      : (filters.budgetPreset === 'custom' ? filters.customMaxBudget : filters.budgetPreset) * filters.guestCount
  );

  const toggleArrayItem = <T,>(array: T[], item: T): T[] => {
    return array.includes(item) ? array.filter(i => i !== item) : [...array, item];
  };

  const experienceOptions: ExperienceCategory[] = ['Casual', 'Comfortable', 'Modern', 'Premium', 'Luxury'];
  const ambienceOptions: AmbienceType[] = ['Cozy', 'Romantic', 'Rooftop', 'Elegant', 'Family-friendly', 'Outdoor', 'Modern', 'Traditional'];
  const cuisineOptions: CuisineType[] = ['Telangana', 'Andhra', 'North Indian', 'South Indian', 'Arabian', 'Italian', 'Continental', 'Chinese', 'Multi-cuisine'];
  const facilityOptions: FacilityType[] = ['Air conditioning', 'Parking', 'Rooftop seating', 'Outdoor seating', 'Private dining', 'Family seating', 'Wheelchair accessibility', 'Live music'];
  const occasionOptions: OccasionType[] = ['Date night', 'Birthday', 'Family dinner', 'Friends outing', 'Business meeting', 'Casual meal', 'Celebration'];

  return (
    <aside className={`flex flex-col gap-6 text-xs text-neutral-300 ${isMobileDrawer ? 'p-6' : 'w-72 shrink-0'}`}>
      
      {/* Header & Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <SlidersHorizontal className="h-4 w-4 text-amber-400" />
          <span>Smart Filters</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 text-[11px] font-medium text-neutral-400 hover:text-amber-400 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
          {isMobileDrawer && onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1 rounded-md text-neutral-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* 1. Budget Filter & Guest Count (with estimated total) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="font-semibold text-white uppercase tracking-wider text-[11px]">
            Budget Per Person
          </label>
          {filters.budgetPreset !== 'all' && (
            <span className="font-mono-numbers text-amber-400 font-medium">
              max ₹{filters.budgetPreset === 'custom' ? filters.customMaxBudget : filters.budgetPreset}
            </span>
          )}
        </div>

        {/* Presets */}
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: 'All Budgets', value: 'all' as const },
            { label: 'Under ₹200', value: 200 },
            { label: 'Under ₹500', value: 500 },
            { label: 'Under ₹1,000', value: 1000 },
            { label: 'Under ₹2,000', value: 2000 },
            { label: 'Custom Slider', value: 'custom' as const }
          ].map(p => (
            <button
              key={p.label}
              type="button"
              onClick={() => setFilters(prev => ({ ...prev, budgetPreset: p.value }))}
              className={`px-2.5 py-1.5 rounded-lg border text-left transition-all ${
                filters.budgetPreset === p.value
                  ? 'border-amber-500 bg-amber-500/10 text-white font-medium shadow-xs'
                  : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Custom Slider if selected */}
        {filters.budgetPreset === 'custom' && (
          <div className="pt-2">
            <input
              type="range"
              min={150}
              max={3000}
              step={50}
              value={filters.customMaxBudget}
              onChange={e => setFilters(prev => ({ ...prev, customMaxBudget: Number(e.target.value) }))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-neutral-500 font-mono-numbers pt-1">
              <span>₹150</span>
              <span className="text-amber-400 font-semibold">₹{filters.customMaxBudget}</span>
              <span>₹3,000</span>
            </div>
          </div>
        )}

        {/* Guest Count for Auto Outing calculation */}
        <div className="pt-2">
          <div className="flex items-center justify-between text-neutral-400 text-[11px] mb-1.5">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3 text-neutral-500" />
              Party Size
            </span>
            <span className="font-semibold text-neutral-200">{filters.guestCount} {filters.guestCount === 1 ? 'person' : 'people'}</span>
          </div>

          <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-lg border border-neutral-800">
            {[1, 2, 4, 6, 8].map(count => (
              <button
                key={count}
                type="button"
                onClick={() => setFilters(prev => ({ ...prev, guestCount: count }))}
                className={`flex-1 py-1 rounded text-center text-[11px] font-medium transition-colors ${
                  filters.guestCount === count
                    ? 'bg-neutral-800 text-amber-400 font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {count === 8 ? '7+' : count}
              </button>
            ))}
          </div>

          {/* Auto calculated estimated total food budget */}
          {calculatedTotalBudget > 0 && (
            <div className="mt-2 rounded-lg bg-neutral-900/80 border border-neutral-800 p-2.5">
              <div className="text-[10px] text-neutral-400 uppercase tracking-wider">
                Estimated Party Food Budget
              </div>
              <div className="text-sm font-bold text-amber-400 font-mono-numbers pt-0.5">
                ₹{calculatedTotalBudget.toLocaleString('en-IN')}
                <span className="text-[11px] text-neutral-500 font-normal"> for {filters.guestCount} guests</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Luxury & Experience Level (Independent of budget!) */}
      <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
        <label className="font-semibold text-white uppercase tracking-wider text-[11px] block">
          Dining Experience Level
        </label>
        <p className="text-[11px] text-neutral-500 leading-snug">
          Independent of price. Filter by casual comfort or five-star luxury.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {experienceOptions.map(exp => {
            const isSelected = filters.experienceLevels.includes(exp);
            return (
              <button
                key={exp}
                type="button"
                onClick={() => setFilters(prev => ({
                  ...prev,
                  experienceLevels: toggleArrayItem(prev.experienceLevels, exp)
                }))}
                className={`px-2.5 py-1 rounded-md border transition-colors ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/15 text-amber-300 font-medium'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700 hover:text-white'
                }`}
              >
                {exp}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Ambience Filter */}
      <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
        <label className="font-semibold text-white uppercase tracking-wider text-[11px] block">
          Ambience & Vibe
        </label>
        <div className="flex flex-wrap gap-1.5">
          {ambienceOptions.map(amb => {
            const isSelected = filters.ambiences.includes(amb);
            return (
              <button
                key={amb}
                type="button"
                onClick={() => setFilters(prev => ({
                  ...prev,
                  ambiences: toggleArrayItem(prev.ambiences, amb)
                }))}
                className={`px-2.5 py-1 rounded-md border transition-colors ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/15 text-amber-300 font-medium'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700 hover:text-white'
                }`}
              >
                {amb}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Cuisine Filter */}
      <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
        <label className="font-semibold text-white uppercase tracking-wider text-[11px] block">
          Cuisine Style
        </label>
        <div className="flex flex-wrap gap-1.5">
          {cuisineOptions.map(cuisine => {
            const isSelected = filters.cuisines.includes(cuisine);
            return (
              <button
                key={cuisine}
                type="button"
                onClick={() => setFilters(prev => ({
                  ...prev,
                  cuisines: toggleArrayItem(prev.cuisines, cuisine)
                }))}
                className={`px-2.5 py-1 rounded-md border transition-colors ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/15 text-amber-300 font-medium'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700 hover:text-white'
                }`}
              >
                {cuisine}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Occasion Filter */}
      <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
        <label className="font-semibold text-white uppercase tracking-wider text-[11px] block">
          Dining Occasion
        </label>
        <div className="flex flex-wrap gap-1.5">
          {occasionOptions.map(occ => {
            const isSelected = filters.occasions.includes(occ);
            return (
              <button
                key={occ}
                type="button"
                onClick={() => setFilters(prev => ({
                  ...prev,
                  occasions: toggleArrayItem(prev.occasions, occ)
                }))}
                className={`px-2.5 py-1 rounded-md border transition-colors ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/15 text-amber-300 font-medium'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700 hover:text-white'
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. Facilities Filter */}
      <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
        <label className="font-semibold text-white uppercase tracking-wider text-[11px] block">
          Facilities & Amenities
        </label>
        <div className="space-y-1.5">
          {facilityOptions.map(fac => {
            const isSelected = filters.facilities.includes(fac);
            return (
              <label
                key={fac}
                className="flex items-center gap-2 cursor-pointer text-neutral-300 hover:text-white"
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => setFilters(prev => ({
                    ...prev,
                    facilities: toggleArrayItem(prev.facilities, fac)
                  }))}
                  className="rounded border-neutral-700 text-amber-500 focus:ring-amber-500 accent-amber-500 h-3.5 w-3.5"
                />
                <span>{fac}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 7. Dietary & Operational Toggles */}
      <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
        <label className="font-semibold text-white uppercase tracking-wider text-[11px] block">
          Preferences & Status
        </label>
        <div className="space-y-2">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-neutral-300">Vegetarian Friendly</span>
            <input
              type="checkbox"
              checked={filters.vegOnly}
              onChange={e => setFilters(prev => ({ ...prev, vegOnly: e.target.checked }))}
              className="accent-amber-500 h-4 w-4"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-neutral-300">Open Now (Demo)</span>
            <input
              type="checkbox"
              checked={filters.openNowOnly}
              onChange={e => setFilters(prev => ({ ...prev, openNowOnly: e.target.checked }))}
              className="accent-amber-500 h-4 w-4"
            />
          </label>
        </div>
      </div>

      {/* 8. Distance Slider */}
      <div className="space-y-2 pt-3 border-t border-neutral-800/80">
        <div className="flex justify-between items-center text-[11px]">
          <span className="font-semibold text-white uppercase tracking-wider">Distance Radius</span>
          <span className="font-mono-numbers text-amber-400 font-medium">Within {filters.maxDistance} km</span>
        </div>
        <input
          type="range"
          min={2}
          max={15}
          step={1}
          value={filters.maxDistance}
          onChange={e => setFilters(prev => ({ ...prev, maxDistance: Number(e.target.value) }))}
          className="w-full accent-amber-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-neutral-500 font-mono-numbers">
          <span>2 km</span>
          <span>15 km (Greater Warangal)</span>
        </div>
      </div>

    </aside>
  );
};
