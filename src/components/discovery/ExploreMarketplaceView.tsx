/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { RestaurantCard } from './RestaurantCard.tsx';
import { FilterSidebar, FilterState } from './FilterSidebar.tsx';
import { calculateRestaurantMatchScore } from '../../services/intelligenceEngine.ts';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  UtensilsCrossed,
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  budgetPreset: 'all',
  customMaxBudget: 1500,
  guestCount: 2,
  experienceLevels: [],
  ambiences: [],
  cuisines: [],
  facilities: [],
  occasions: [],
  minRating: 0,
  vegOnly: false,
  openNowOnly: false,
  maxDistance: 15,
  sortBy: 'recommended'
};

export const ExploreMarketplaceView: React.FC = () => {
  const {
    restaurants,
    globalSearchQuery,
    setGlobalSearchQuery,
    selectedCity
  } = useDineFlow();

  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [showMobileFilterDrawer, setShowMobileFilterDrawer] = useState(false);

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setGlobalSearchQuery('');
  };

  // Filter & Rank Pipeline
  const filteredAndRanked = useMemo(() => {
    let result = restaurants.filter(r => r.verificationStatus !== 'Suspended');

    // 1. Search Query (name, cuisine, dish name, area, experience)
    if (globalSearchQuery.trim()) {
      const q = globalSearchQuery.toLowerCase().trim();
      result = result.filter(r => {
        const matchName = r.name.toLowerCase().includes(q);
        const matchArea = r.area.toLowerCase().includes(q);
        const matchCuisine = r.cuisines.some(c => c.toLowerCase().includes(q));
        const matchExperience = r.experienceCategory.toLowerCase().includes(q);
        const matchSignature = r.signatureDish.toLowerCase().includes(q);
        const matchMenu = r.menu.some(m => m.name.toLowerCase().includes(q));
        return matchName || matchArea || matchCuisine || matchExperience || matchSignature || matchMenu;
      });
    }

    // 2. Budget Filter (Per Person)
    if (filters.budgetPreset !== 'all') {
      const maxLimit = filters.budgetPreset === 'custom' ? filters.customMaxBudget : filters.budgetPreset;
      result = result.filter(r => r.avgCostPerPerson <= maxLimit);
    }

    // 3. Experience Levels (Independent of budget!)
    if (filters.experienceLevels.length > 0) {
      result = result.filter(r => filters.experienceLevels.includes(r.experienceCategory));
    }

    // 4. Ambiences
    if (filters.ambiences.length > 0) {
      result = result.filter(r => r.ambiences.some(a => filters.ambiences.includes(a)));
    }

    // 5. Cuisines
    if (filters.cuisines.length > 0) {
      result = result.filter(r => r.cuisines.some(c => filters.cuisines.includes(c)));
    }

    // 6. Facilities
    if (filters.facilities.length > 0) {
      result = result.filter(r => filters.facilities.every(f => r.facilities.includes(f)));
    }

    // 7. Occasions
    if (filters.occasions.length > 0) {
      result = result.filter(r => r.occasions.some(o => filters.occasions.includes(o)));
    }

    // 8. Veg only
    if (filters.vegOnly) {
      result = result.filter(r => r.isVegFriendly);
    }

    // 9. Distance
    result = result.filter(r => r.distanceKm <= filters.maxDistance);

    // 10. Scoring & Sorting
    const scoredList = result.map(restaurant => {
      const budgetLimit = filters.budgetPreset === 'all'
        ? undefined
        : (filters.budgetPreset === 'custom' ? filters.customMaxBudget : filters.budgetPreset);

      const scoreObj = calculateRestaurantMatchScore(restaurant, {
        maxBudgetPerPerson: budgetLimit,
        preferredExperience: filters.experienceLevels[0] || null,
        preferredAmbiences: filters.ambiences,
        preferredCuisines: filters.cuisines,
        maxDistanceKm: filters.maxDistance
      });

      return scoreObj;
    });

    // Apply Sorting
    scoredList.sort((a, b) => {
      switch (filters.sortBy) {
        case 'rating':
          return (b.restaurant.rating || 0) - (a.restaurant.rating || 0);
        case 'price-asc':
          return a.restaurant.avgCostPerPerson - b.restaurant.avgCostPerPerson;
        case 'price-desc':
          return b.restaurant.avgCostPerPerson - a.restaurant.avgCostPerPerson;
        case 'reviews':
          return b.restaurant.reviewCount - a.restaurant.reviewCount;
        case 'nearest':
          return a.restaurant.distanceKm - b.restaurant.distanceKm;
        case 'recommended':
        default:
          return b.totalScore - a.totalScore;
      }
    });

    return scoredList;
  }, [restaurants, globalSearchQuery, filters]);

  return (
    <div className="w-full py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Marketplace Title & City Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
          <div>
            <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
              {selectedCity}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif-display mt-0.5">
              Restaurant Marketplace
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Showing {filteredAndRanked.length} candidate dining options matching your criteria
            </p>
          </div>

          {/* Search bar inside marketplace */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={e => setGlobalSearchQuery(e.target.value)}
              placeholder="Filter by dish, cuisine or area..."
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900/80 pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Toolbar: Mobile Filter Trigger & Sorting */}
        <div className="flex items-center justify-between gap-4 py-4">
          <button
            onClick={() => setShowMobileFilterDrawer(true)}
            className="flex lg:hidden items-center gap-2 px-3.5 py-1.5 rounded-lg border border-neutral-800 bg-neutral-900 text-xs font-medium text-neutral-200"
          >
            <SlidersHorizontal className="h-4 w-4 text-amber-400" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2 ml-auto text-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-neutral-400" />
            <span className="text-neutral-400 hidden sm:inline">Sort:</span>
            <select
              value={filters.sortBy}
              onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
              className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="recommended">Recommended (SAHORA Index)</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Lowest Price (₹ / person)</option>
              <option value="price-desc">Highest Price (₹ / person)</option>
              <option value="reviews">Most Reviewed</option>
              <option value="nearest">Nearest (Demo Distance)</option>
            </select>
          </div>
        </div>

        {/* Layout Grid: Sidebar Left + Results Right */}
        <div className="flex items-start gap-8 mt-2">
          
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
            />
          </div>

          {/* Results Grid Container */}
          <div className="flex-1">
            {filteredAndRanked.length === 0 ? (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-12 text-center space-y-4">
                <UtensilsCrossed className="mx-auto h-12 w-12 text-neutral-500" />
                <h3 className="text-lg font-bold text-white">No Restaurants Match Your Selected Filters</h3>
                <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">
                  We couldn't find an outlet satisfying all specific filters at once. Try widening your budget radius, clearing specific occasion tags, or resetting filters.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredAndRanked.map(({ restaurant, matchReason, totalScore }) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    scoreExplanation={filters.budgetPreset !== 'all' || filters.experienceLevels.length > 0 ? matchReason : undefined}
                    matchScore={totalScore}
                  />
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Mobile Filter Slide-Over Drawer */}
      {showMobileFilterDrawer && (
        <div className="fixed inset-0 z-50 flex bg-black/80 lg:hidden">
          <div className="relative ml-auto h-full w-full max-w-xs bg-neutral-950 overflow-y-auto">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
              isMobileDrawer
              onCloseMobile={() => setShowMobileFilterDrawer(false)}
            />
          </div>
        </div>
      )}

    </div>
  );
};
