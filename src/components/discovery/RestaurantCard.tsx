/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Restaurant } from '../../types/index.ts';
import { useDineFlow } from '../../context/DineFlowContext.tsx';
import { Heart, Star, MapPin, Clock, ArrowRight, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import { IMAGES } from '../../data/assets.ts';

interface RestaurantCardProps {
  restaurant: Restaurant;
  scoreExplanation?: string;
  matchScore?: number;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({
  restaurant,
  scoreExplanation,
  matchScore
}) => {
  const { openRestaurantDetail, toggleFavoriteRestaurant, isRestaurantFavorite } = useDineFlow();
  const isFav = isRestaurantFavorite(restaurant.id);
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-800/80 bg-neutral-900/60 transition-all duration-300 hover:border-neutral-700 hover:shadow-xl hover:shadow-black/40">
      
      {/* Visual media container (leads card) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-800">
        <img
          src={imgError ? IMAGES.heroDining : restaurant.coverImage}
          alt={`Dining area at ${restaurant.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient scrim for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/20 to-transparent" />

        {/* Top Floating Controls */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
          {/* Verification Badge */}
          <div className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium backdrop-blur-md bg-neutral-950/70 border border-neutral-700/50">
            {restaurant.verificationStatus === 'Verified' ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Verified</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-amber-300">Demo Listing</span>
              </>
            )}
          </div>

          {/* Favorite Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavoriteRestaurant(restaurant.id);
            }}
            aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950/70 backdrop-blur-md text-white transition-transform hover:scale-110 active:scale-95 border border-neutral-700/50"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isFav ? 'fill-red-500 text-red-500' : 'text-neutral-300 hover:text-white'
              }`}
            />
          </button>
        </div>

        {/* Bottom media overlay: Rating & Experience */}
        <div className="absolute bottom-3 inset-x-3 flex items-end justify-between text-xs">
          <div className="flex items-center gap-1.5 rounded-md bg-neutral-950/80 px-2 py-1 font-semibold text-white backdrop-blur-xs border border-neutral-800">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-mono-numbers">{restaurant.rating ? restaurant.rating.toFixed(1) : 'New'}</span>
            <span className="text-neutral-400 text-[11px] font-normal">({restaurant.reviewCount})</span>
          </div>

          <div className="text-xs font-medium text-neutral-300 bg-neutral-950/80 px-2.5 py-1 rounded-md backdrop-blur-xs border border-neutral-800">
            {restaurant.experienceCategory}
          </div>
        </div>
      </div>

      {/* Card Content & Metadata Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        
        {/* Unboxed Metadata (Zero-pill discipline) */}
        <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1.5">
          <span className="text-amber-400/90 font-medium">{restaurant.cuisines.slice(0, 2).join(' / ')}</span>
          <span aria-hidden="true" className="text-neutral-600">·</span>
          <span>{restaurant.area}</span>
          <span aria-hidden="true" className="text-neutral-600">·</span>
          <span className="font-mono-numbers">{restaurant.distanceKm} km (demo)</span>
        </div>

        {/* Restaurant Name */}
        <h3 className="text-base font-semibold text-white tracking-tight group-hover:text-amber-400 transition-colors line-clamp-1">
          {restaurant.name}
        </h3>

        {/* Tagline / Subtitle */}
        <p className="mt-1 text-xs text-neutral-400 line-clamp-1 leading-relaxed">
          {restaurant.tagline}
        </p>

        {/* Signature dish note */}
        <div className="mt-3 rounded-lg bg-neutral-950/50 p-2.5 border border-neutral-800/60 text-xs">
          <div className="text-[11px] uppercase tracking-wider text-neutral-500 font-semibold mb-0.5">
            Signature Dish
          </div>
          <div className="text-neutral-200 line-clamp-1 font-medium">
            {restaurant.signatureDish}
          </div>
        </div>

        {/* Intelligence Match Explanation (if provided by engine) */}
        {scoreExplanation && (
          <div className="mt-2.5 flex items-start gap-1.5 text-xs text-amber-300/90 bg-amber-950/20 border border-amber-800/30 rounded-lg p-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span className="leading-snug">{scoreExplanation}</span>
          </div>
        )}

        {/* Pricing, Wait time & Action baseline */}
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-neutral-800/80">
          <div>
            <div className="text-sm font-bold text-white font-mono-numbers">
              ₹{restaurant.avgCostPerPerson}
              <span className="text-xs text-neutral-400 font-normal"> / person</span>
            </div>
            <div className="text-[11px] text-neutral-500 font-mono-numbers">
              ₹{restaurant.costForTwo} for two
            </div>
          </div>

          <button
            type="button"
            onClick={() => openRestaurantDetail(restaurant.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors active:scale-95 shadow-xs"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Live walk-in queue indicator */}
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-neutral-500 pt-1">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-neutral-400" />
            <span>Walk-in wait: <span className="font-mono-numbers text-neutral-300">{restaurant.currentWaitTimeMinutes} min</span></span>
          </span>
          <span>{restaurant.isVegFriendly ? 'Veg Options' : 'Non-Veg Focus'}</span>
        </div>

      </div>

    </article>
  );
};
