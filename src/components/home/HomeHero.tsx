/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { Search, MapPin, Sparkles, ArrowRight, Utensils, ShieldCheck, Clock } from 'lucide-react';
import { IMAGES } from '../../data/assets.ts';

export const HomeHero: React.FC = () => {
  const {
    setCurrentView,
    openRestaurantDetail,
    selectedCity,
    setSelectedCity,
    globalSearchQuery,
    setGlobalSearchQuery
  } = useDineFlow();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentView('explore');
  };

  return (
    <div className="relative overflow-hidden bg-neutral-950 pt-8 pb-16 lg:py-20">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* City Location Selector Strip (Top of Hero, compliant with Top Bar Contract) */}
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-neutral-900 mb-8">
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-neutral-400">
              <MapPin className="h-4 w-4 text-amber-500" />
              <span>Dining Market:</span>
            </span>
            <select
              value={selectedCity}
              onChange={e => setSelectedCity(e.target.value)}
              className="rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1 text-xs font-semibold text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="Warangal (Hanamkonda & Kazipet)">Greater Warangal, Telangana</option>
              <option value="Hyderabad">Hyderabad (Coming Soon)</option>
              <option value="Karimnagar">Karimnagar (Coming Soon)</option>
              <option value="Khammam">Khammam (Coming Soon)</option>
            </select>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-neutral-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              41 Curated Venues
            </span>
            <span aria-hidden="true" className="text-neutral-700">·</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              Live 3D Seat Views & Waitlists
            </span>
          </div>
        </div>

        {/* 2-Column Balanced Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:items-center">
          
          {/* Hero Left Content (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C7A879]/30 bg-[#C7A879]/10 px-3.5 py-1 text-xs font-semibold text-[#DFCAA7]">
              <Sparkles className="h-3.5 w-3.5 text-[#C7A879]" />
              <span>SAHORA — Where Hospitality Meets Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#EEE6D9] font-serif-display leading-[1.12]">
              Your next great dining experience starts here.
            </h1>

            <p className="text-base sm:text-lg text-neutral-300 max-w-xl leading-relaxed font-light">
              Discover authentic Telugu kitchens, lakeside bistros and family dining across Greater Warangal. Preview real-time 3D window seat views, reserve tables with mutex locking, and dine without waiting in lines.
            </p>

            {/* Integrated Search Bar */}
            <form onSubmit={handleSearchSubmit} className="pt-2 max-w-xl">
              <div className="relative flex items-center rounded-xl border border-[#C7A879]/30 bg-[#191E1B]/90 p-1.5 shadow-xl backdrop-blur-md focus-within:border-[#C7A879] transition-colors">
                <Search className="ml-3 h-5 w-5 text-neutral-400 shrink-0" />
                <input
                  type="text"
                  value={globalSearchQuery}
                  onChange={e => setGlobalSearchQuery(e.target.value)}
                  placeholder="Find restaurants, cuisines or dishes..."
                  className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-[#191E1B] bg-[#C7A879] hover:bg-[#DFCAA7] rounded-lg transition-colors shadow-xs active:scale-95 whitespace-nowrap tracking-wide"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => openRestaurantDetail('res-lakeside-bistro')}
                className="flex items-center gap-2 px-6 py-3 text-sm font-bold text-[#191E1B] bg-[#C7A879] hover:bg-[#DFCAA7] rounded-xl transition-all shadow-md shadow-[#C7A879]/20 active:scale-95 tracking-wide"
              >
                <span>Launch 3D Seat View</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => setCurrentView('explore')}
                className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#EEE6D9] bg-[#191E1B] hover:bg-[#212723] border border-[#C7A879]/30 rounded-xl transition-colors"
              >
                <Utensils className="h-4 w-4 text-[#C7A879]" />
                <span>Explore Restaurants</span>
              </button>
            </div>

            {/* Area Pills for Quick Navigation */}
            <div className="pt-4 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
              <span className="text-neutral-500 font-medium">Popular Areas:</span>
              {['Hanamkonda', 'Naimnagar', 'Kazipet', 'Hunter Road', 'KU Road'].map(area => (
                <button
                  key={area}
                  onClick={() => {
                    setGlobalSearchQuery(area);
                    setCurrentView('explore');
                  }}
                  className="text-neutral-300 hover:text-amber-400 transition-colors"
                >
                  {area} ·
                </button>
              ))}
            </div>

          </div>

          {/* Hero Right Media Showcase (5 cols) */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#C7A879]/30 bg-[#191E1B] shadow-2xl">
              <img
                src={IMAGES.lakesideBistroPatio}
                alt="The Lakeside Bistro outdoor wooden patio at sunset"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/25 to-transparent" />

              {/* Floating Overlay Card: Flagship 3D Venue */}
              <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-[#C7A879]/40 bg-[#191E1B]/95 p-3.5 shadow-lg">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="text-[10px] text-[#C7A879] font-semibold uppercase tracking-wider">
                      Interactive 3D Flagship
                    </div>
                    <div className="text-sm font-bold text-[#EEE6D9] mt-0.5 font-serif-display">
                      The Lakeside Bistro
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      Waddepally Lakefront · ₹1,200/person · 4.9 ★
                    </div>
                  </div>

                  <button
                    onClick={() => openRestaurantDetail('res-lakeside-bistro')}
                    className="px-3.5 py-2 text-xs font-bold text-[#191E1B] bg-[#C7A879] rounded-lg hover:bg-[#DFCAA7] transition-colors shrink-0"
                  >
                    Launch 3D Seat View
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
