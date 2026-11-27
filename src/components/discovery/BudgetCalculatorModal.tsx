/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { calculateBudgetPlan } from '../../services/intelligenceEngine.ts';
import { Wallet, Users, Car, ArrowRight, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

export const BudgetCalculatorView: React.FC<{ isStandalonePage?: boolean }> = ({ isStandalonePage = false }) => {
  const { restaurants, openRestaurantDetail } = useDineFlow();

  const [totalOutingBudget, setTotalOutingBudget] = useState<number>(2000);
  const [guestCount, setGuestCount] = useState<number>(2);
  const [travelBudget, setTravelBudget] = useState<number>(200);

  const planResult = useMemo(() => {
    return calculateBudgetPlan(restaurants, {
      totalOutingBudget,
      guestCount,
      foodBudgetRatio: 0.85,
      travelBudget
    });
  }, [restaurants, totalOutingBudget, guestCount, travelBudget]);

  const presetBudgets = [1000, 1500, 2500, 4000, 6000];

  return (
    <div className={`w-full ${isStandalonePage ? 'py-8' : 'py-16 border-t border-neutral-800/80'}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-2xl mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
            <Wallet className="h-4 w-4" />
            <span>Budget Intelligence Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif-display">
            Find the best experience within your budget
          </h2>
          <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
            Plan your complete outing in Greater Warangal. Enter your total spending limit, guest count, and local travel buffer to see exact cost breakdowns and recommended dining options.
          </p>
        </div>

        {/* Interactive Planning Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          {/* Controls (Left 5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 space-y-6">
            
            {/* Total Budget Slider & Presets */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-white">
                  Total Outing Budget
                </label>
                <span className="text-lg font-bold text-amber-400 font-mono-numbers">
                  ₹{totalOutingBudget.toLocaleString('en-IN')}
                </span>
              </div>

              <input
                type="range"
                min={500}
                max={10000}
                step={250}
                value={totalOutingBudget}
                onChange={e => setTotalOutingBudget(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />

              <div className="flex flex-wrap gap-1.5 pt-1">
                {presetBudgets.map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTotalOutingBudget(val)}
                    className={`px-2.5 py-1 text-xs rounded-md border font-mono-numbers transition-colors ${
                      totalOutingBudget === val
                        ? 'border-amber-500 bg-amber-500/20 text-white font-semibold'
                        : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    ₹{val.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {/* Guest Count */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-neutral-400" />
                  <span>Number of Guests</span>
                </label>
                <span className="text-sm font-semibold text-neutral-200">
                  {guestCount} {guestCount === 1 ? 'Person' : 'Guests'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-neutral-950 p-1.5 rounded-lg border border-neutral-800">
                {[1, 2, 3, 4, 5, 6, 8].map(num => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setGuestCount(num)}
                    className={`flex-1 py-1.5 rounded text-center text-xs font-medium transition-colors ${
                      guestCount === num
                        ? 'bg-neutral-800 text-amber-400 font-bold'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {num === 8 ? '8+' : num}
                  </button>
                ))}
              </div>
            </div>

            {/* Travel Buffer */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Car className="h-4 w-4 text-neutral-400" />
                  <span>Auto / Cab Travel Buffer</span>
                </label>
                <span className="text-sm font-mono-numbers text-neutral-300">
                  ₹{travelBudget}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[0, 150, 300, 500].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTravelBudget(amt)}
                    className={`py-1.5 rounded-md text-xs border text-center font-mono-numbers transition-colors ${
                      travelBudget === amt
                        ? 'border-amber-500 bg-amber-500/15 text-white font-semibold'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {amt === 0 ? 'None' : `₹${amt}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Per-person spending power */}
            <div className="pt-2 border-t border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
              <span>Target Food Budget Per Person:</span>
              <strong className="text-white font-mono-numbers text-sm">
                ₹{Math.floor(planResult.targetFoodBudget / guestCount).toLocaleString('en-IN')}
              </strong>
            </div>

          </div>

          {/* Breakdown Card (Right 7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-4">
                Simulated Cost Architecture
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="rounded-xl bg-neutral-950/70 border border-neutral-800 p-3.5">
                  <div className="text-[11px] text-neutral-500 uppercase">Food Budget</div>
                  <div className="text-lg font-bold text-white font-mono-numbers pt-1">
                    ₹{planResult.targetFoodBudget.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="rounded-xl bg-neutral-950/70 border border-neutral-800 p-3.5">
                  <div className="text-[11px] text-neutral-500 uppercase">Est. GST (5%)</div>
                  <div className="text-lg font-bold text-neutral-300 font-mono-numbers pt-1">
                    ₹{planResult.estimatedTaxesAndCharges.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="rounded-xl bg-neutral-950/70 border border-neutral-800 p-3.5">
                  <div className="text-[11px] text-neutral-500 uppercase">Travel Cost</div>
                  <div className="text-lg font-bold text-neutral-300 font-mono-numbers pt-1">
                    ₹{planResult.estimatedTravelCost.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="rounded-xl bg-neutral-950/70 border border-neutral-800 p-3.5">
                  <div className="text-[11px] text-neutral-500 uppercase">Buffer Cushion</div>
                  <div className={`text-lg font-bold font-mono-numbers pt-1 ${
                    planResult.remainingBudget >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}>
                    ₹{planResult.remainingBudget.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Distinction Disclosure Callout */}
              <div className="rounded-xl bg-neutral-950/80 border border-neutral-800/80 p-4 text-xs text-neutral-400 space-y-1.5">
                <div className="flex items-center gap-2 text-neutral-200 font-semibold">
                  <ShieldAlert className="h-4 w-4 text-amber-500" />
                  <span>Cost Modeling Transparency</span>
                </div>
                <p className="leading-relaxed">
                  We distinguish between <strong>Average Cost per Person</strong> (typical multi-course check), <strong>Cost for Two</strong> (common baseline metric), and <strong>Actual Menu Pricing</strong> (exact individual dishes).
                </p>
                <p className="text-[11px] text-neutral-500 italic">
                  Note: Estimated billings include standard 5% restaurant GST in India. Beverage selections and service charges vary by restaurant.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-400">
              <span>Looking for {guestCount} guests in Greater Warangal</span>
              <span className="font-semibold text-amber-400">
                {planResult.recommendedRestaurants.length} Restaurants Match
              </span>
            </div>
          </div>

        </div>

        {/* Recommended Restaurants List for this Budget */}
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-white tracking-tight">
            Best Experiences for Your ₹{totalOutingBudget.toLocaleString('en-IN')} Outing
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {planResult.recommendedRestaurants.slice(0, 6).map(({ restaurant, estimatedBillForParty, fitLevel, savings }) => (
              <div
                key={restaurant.id}
                className="group flex flex-col justify-between rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition-all hover:border-neutral-700 hover:bg-neutral-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h4 className="text-base font-semibold text-white tracking-tight group-hover:text-amber-400 transition-colors">
                        {restaurant.name}
                      </h4>
                      <div className="text-xs text-neutral-400">
                        {restaurant.area} · {restaurant.experienceCategory}
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      fitLevel === 'Ideal Fit'
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                        : 'bg-neutral-800 text-neutral-300'
                    }`}>
                      {fitLevel}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-400 line-clamp-2 mt-2 leading-relaxed">
                    {restaurant.tagline}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs bg-neutral-950/60 p-2.5 rounded-lg border border-neutral-800/60">
                    <div>
                      <span className="text-[10px] text-neutral-500 block uppercase">Est. Party Bill</span>
                      <strong className="text-white font-mono-numbers">₹{estimatedBillForParty.toLocaleString('en-IN')}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-500 block uppercase">Outing Margin</span>
                      <strong className={`font-mono-numbers ${savings >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {savings >= 0 ? `+₹${savings.toLocaleString('en-IN')} left` : `-₹${Math.abs(savings)} over`}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-neutral-800 flex items-center justify-between">
                  <span className="text-xs font-mono-numbers text-neutral-400">
                    ₹{restaurant.avgCostPerPerson} / person
                  </span>
                  <button
                    onClick={() => openRestaurantDetail(restaurant.id)}
                    className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    <span>View Tables & Menu</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
