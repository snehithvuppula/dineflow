/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { HomeHero } from './HomeHero.tsx';
import { RestaurantCard } from '../discovery/RestaurantCard.tsx';
import { MoodBiteSection } from '../moodbite/MoodBiteSection.tsx';
import { BudgetCalculatorView } from '../discovery/BudgetCalculatorModal.tsx';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Crown,
  Wallet,
  Clock,
  Compass,
  Utensils
} from 'lucide-react';
import { IMAGES } from '../../data/assets.ts';

export const HomePageView: React.FC = () => {
  const { restaurants, setCurrentView, setGlobalSearchQuery } = useDineFlow();

  // Curated subsets
  const featured = restaurants.filter(r => r.rating && r.rating >= 4.4).slice(0, 3);
  const luxuryDining = restaurants.filter(r => r.experienceCategory === 'Luxury' || r.experienceCategory === 'Premium').slice(0, 3);

  const popularCuisines = [
    { name: 'Telangana', count: '14 Outlets', query: 'Telangana' },
    { name: 'Andhra', count: '8 Outlets', query: 'Andhra' },
    { name: 'North Indian', count: '18 Outlets', query: 'North Indian' },
    { name: 'Arabian & Mandi', count: '5 Outlets', query: 'Arabian' },
    { name: 'Continental & Cafes', count: '7 Outlets', query: 'Continental' },
    { name: 'South Indian & Udipi', count: '10 Outlets', query: 'South Indian' }
  ];

  return (
    <div className="w-full">
      {/* 1. Hero Section */}
      <HomeHero />

      {/* 2. Popular Cuisines Row */}
      <section className="py-12 border-y border-neutral-900 bg-neutral-950/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Culinary Heritage
              </h2>
              <h3 className="text-xl font-bold text-white tracking-tight font-serif-display mt-0.5">
                Explore Popular Regional Cuisines
              </h3>
            </div>
            <button
              onClick={() => setCurrentView('explore')}
              className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {popularCuisines.map(c => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setGlobalSearchQuery(c.query);
                  setCurrentView('explore');
                }}
                className="group p-4 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:border-amber-500/50 hover:bg-neutral-900 transition-all text-left"
              >
                <div className="font-semibold text-white group-hover:text-amber-400 text-xs transition-colors line-clamp-1">
                  {c.name}
                </div>
                <div className="text-[11px] text-neutral-500 mt-1 font-mono-numbers">
                  {c.count}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Greater Warangal Restaurants */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
                <Sparkles className="h-4 w-4" />
                <span>Curated Excellence</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif-display">
                Featured Dining Destinations
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Highest-rated candidate dining spots in Hanamkonda and Warangal
              </p>
            </div>

            <button
              onClick={() => setCurrentView('explore')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors shrink-0"
            >
              <span>Explore All 40 Restaurants</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map(restaurant => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. MoodBite Cravings Engine Section */}
      <MoodBiteSection />

      {/* 5. Luxury & Premium Dining Spotlight */}
      <section className="py-16 bg-neutral-950/80 border-t border-neutral-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
                <Crown className="h-4 w-4" />
                <span>Elevated Dining</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif-display">
                Luxury & Contemporary Spaces
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Intimate atmospheres, chef tasting menus, and rooftop views
              </p>
            </div>

            <button
              onClick={() => {
                setGlobalSearchQuery('Fine Dine');
                setCurrentView('explore');
              }}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>View Luxury Collections</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {luxuryDining.map(restaurant => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Budget Intelligence Section */}
      <BudgetCalculatorView />

      {/* 7. How SAHORA Works (Editorial Chapter Flow) */}
      <section className="py-20 border-t border-[#C7A879]/15 bg-[#191E1B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-center mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C7A879]">
              The SAHORA Ecosystem
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#EEE6D9] font-serif-display mt-1">
              How SAHORA powers connected dining
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-neutral-400 font-light">
              Where hospitality meets intelligence: frictionless table allocations, synchronized chef stations, and transparent party budgeting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 space-y-3">
              <div className="text-amber-400 font-bold font-mono text-xs tracking-wider">
                01. DISCOVER & CRAVE
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                MoodBite & Budget Matching
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Filter by true ambiance and cravings, not generic promotional badges. Calculate total party spending including 5% restaurant GST before booking.
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 space-y-3">
              <div className="text-amber-400 font-bold font-mono text-xs tracking-wider">
                02. TABLE RESERVATIONS
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                Instant Confirmation & Seating
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Select your preferred dining section (Indoor A/C, Rooftop Terrace, or Private Dining). Receive a dedicated booking code instantly without prepayment barriers.
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 space-y-3">
              <div className="text-amber-400 font-bold font-mono text-xs tracking-wider">
                03. WAIT LESS
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                Virtual Walk-in Waitlist
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Running late or visiting during a peak rush? Join the virtual queue from your phone and see real-time estimated prep and waiting times.
              </p>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
