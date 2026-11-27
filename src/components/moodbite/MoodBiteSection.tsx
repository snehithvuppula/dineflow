/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { MoodBiteQuery } from '../../types/index.ts';
import { runMoodBiteEngine, calculateDynamicPrepTime } from '../../services/intelligenceEngine.ts';
import { Sparkles, Clock, Star, ArrowRight, Utensils, Info } from 'lucide-react';
import { IMAGES } from '../../data/assets.ts';

export const MoodBiteSection: React.FC<{ isStandalonePage?: boolean }> = ({ isStandalonePage = false }) => {
  const { restaurants, openRestaurantDetail } = useDineFlow();

  const [query, setQuery] = useState<MoodBiteQuery>({
    mood: 'Comfort',
    taste: 'Spicy',
    appetite: 'Filling',
    dietary: 'No preference'
  });

  const moodOptions: NonNullable<MoodBiteQuery['mood']>[] = [
    'Comfort', 'Happy', 'Relaxed', 'Adventurous', 'Energetic', 'Tired', 'Refreshed', 'Celebratory'
  ];

  const tasteOptions: NonNullable<MoodBiteQuery['taste']>[] = [
    'Spicy', 'Sweet', 'Creamy', 'Crispy', 'Tangy', 'Mild', 'Rich', 'Refreshing', 'Savory'
  ];

  const appetiteOptions: NonNullable<MoodBiteQuery['appetite']>[] = [
    'Light', 'Filling', 'Snack', 'Dessert', 'Full meal'
  ];

  const dietaryOptions: MoodBiteQuery['dietary'][] = [
    'No preference', 'Vegetarian', 'Vegan', 'Jain'
  ];

  const recommendations = useMemo(() => {
    return runMoodBiteEngine(restaurants, query);
  }, [restaurants, query]);

  return (
    <section className={`w-full ${isStandalonePage ? 'py-8' : 'py-16 border-t border-neutral-800/80'}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header Block */}
        <div className="max-w-2xl mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
            <Sparkles className="h-4 w-4" />
            <span>MoodBite Cravings Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif-display">
            What are you craving right now?
          </h2>
          <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
            Select your current mood, flavor crave, and meal appetite. Our transparent matching engine pairs your exact cravings with signature dishes in Warangal.
          </p>
        </div>

        {/* Interactive Selector Board */}
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 sm:p-6 mb-10 shadow-lg shadow-black/20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* 1. Mood */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
                1. Current Mood
              </label>
              <div className="flex flex-wrap gap-1.5">
                {moodOptions.map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setQuery(prev => ({ ...prev, mood: prev.mood === m ? null : m }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      query.mood === m
                        ? 'bg-amber-400 text-neutral-950 font-bold shadow-xs'
                        : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Taste Preference */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
                2. Flavor Profile
              </label>
              <div className="flex flex-wrap gap-1.5">
                {tasteOptions.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQuery(prev => ({ ...prev, taste: prev.taste === t ? null : t }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      query.taste === t
                        ? 'bg-amber-400 text-neutral-950 font-bold shadow-xs'
                        : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700 hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Appetite */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
                3. Appetite Size
              </label>
              <div className="flex flex-wrap gap-1.5">
                {appetiteOptions.map(a => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setQuery(prev => ({ ...prev, appetite: prev.appetite === a ? null : a }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      query.appetite === a
                        ? 'bg-amber-400 text-neutral-950 font-bold shadow-xs'
                        : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700 hover:text-white'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Dietary */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
                4. Dietary Restriction
              </label>
              <div className="flex flex-wrap gap-1.5">
                {dietaryOptions.map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setQuery(prev => ({ ...prev, dietary: d }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      query.dietary === d
                        ? 'bg-emerald-500 text-neutral-950 font-bold shadow-xs'
                        : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

          </div>

          <div className="mt-4 pt-4 border-t border-neutral-800/60 flex items-center gap-2 text-[11px] text-neutral-400">
            <Info className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>
              Transparent matching: Recommendations are derived strictly from your explicit flavor preferences matched against chef ingredients and culinary tags.
            </span>
          </div>
        </div>

        {/* Recommendations Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300">
              Top Matched Dishes ({recommendations.length})
            </h3>
            <span className="text-xs text-neutral-400">
              Ranked by craving harmony
            </span>
          </div>

          {recommendations.length === 0 ? (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-8 text-center">
              <Utensils className="mx-auto h-8 w-8 text-neutral-500 mb-2" />
              <p className="text-sm text-neutral-300 font-medium">No dishes match the exact combination.</p>
              <p className="text-xs text-neutral-500 mt-1">Try switching dietary preference to "No preference" or selecting a different flavor profile.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map(({ dish, restaurant, matchScore, matchExplanation, tagsMatched }) => {
                const prepInfo = calculateDynamicPrepTime(dish, restaurant);
                return (
                  <div
                    key={`${restaurant.id}-${dish.id}`}
                    className="group relative flex flex-col rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 transition-all duration-300 hover:border-neutral-700 hover:bg-neutral-900 hover:shadow-lg hover:shadow-black/30"
                  >
                    {/* Media & Tag Bar */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-neutral-800 mb-3">
                      <img
                        src={dish.imageUrl || IMAGES.culinary_modern_fusion}
                        alt={dish.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-2 left-2 rounded px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md bg-neutral-950/80 text-white border border-neutral-700/50">
                        {dish.isVeg ? 'Vegetarian' : 'Non-Veg'}
                      </div>
                      <div className="absolute top-2 right-2 rounded px-2 py-0.5 text-[11px] font-mono-numbers font-bold backdrop-blur-md bg-amber-400 text-neutral-950">
                        ₹{dish.price}
                      </div>
                    </div>

                    {/* Dish & Restaurant Title */}
                    <div className="mb-2">
                      <h4 className="text-base font-semibold text-white tracking-tight group-hover:text-amber-400 transition-colors">
                        {dish.name}
                      </h4>
                      <button
                        onClick={() => openRestaurantDetail(restaurant.id)}
                        className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1 mt-0.5"
                      >
                        <span>at {restaurant.name}</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-0.5 text-amber-400 font-mono-numbers">
                          <Star className="h-3 w-3 fill-amber-400" />
                          {restaurant.rating || '4.2'}
                        </span>
                      </button>
                    </div>

                    {/* Dish Description */}
                    <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed mb-3">
                      {dish.description}
                    </p>

                    {/* Transparent Explanation Box */}
                    <div className="rounded-lg bg-amber-950/20 border border-amber-800/40 p-2.5 text-xs text-amber-300/90 mb-3">
                      <div className="font-semibold text-amber-400 text-[10px] uppercase tracking-wider mb-0.5 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Why This Matches
                      </div>
                      <p className="leading-snug">
                        {matchExplanation}
                      </p>
                    </div>

                    {/* Prep Time & Footer Action */}
                    <div className="mt-auto pt-3 border-t border-neutral-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-neutral-400" title={prepInfo.workloadNote}>
                        <Clock className="h-3.5 w-3.5 text-neutral-500" />
                        <span>Prep: <strong className="font-mono-numbers text-neutral-200">{prepInfo.estimatedMinutes} min</strong></span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openRestaurantDetail(restaurant.id)}
                        className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                      >
                        <span>Explore Menu</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
