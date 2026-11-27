/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface SahoraLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  variant?: 'light' | 'dark' | 'champagne' | 'monochrome';
  className?: string;
  iconOnly?: boolean;
}

/**
 * Official SAHORA Brandmark
 * Geometric emblem inspired by interconnected hospitality, architectural arches, and timeless hospitality.
 */
export const SahoraEmblem: React.FC<{ className?: string; size?: number }> = ({ className = 'h-8 w-8', size = 32 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sahoraGold" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFCAA7" />
          <stop offset="50%" stopColor="#C7A879" />
          <stop offset="100%" stopColor="#9E7D47" />
        </linearGradient>
        <linearGradient id="sahoraInner" x1="12" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#C7A879" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Outer Harmonious Hospitality Arch - Primary Loop */}
      <path
        d="M24 5C13.5066 5 5 13.5066 5 24C5 29.2467 7.10714 34.0018 10.5147 37.4437L15.4645 32.4939C13.3348 30.3642 12 27.3364 12 24C12 17.3726 17.3726 12 24 12C30.6274 12 36 17.3726 36 24C36 27.3364 34.6652 30.3642 32.5355 32.4939L37.4853 37.4437C40.8929 34.0018 43 29.2467 43 24C43 13.5066 34.4934 5 24 5Z"
        fill="url(#sahoraGold)"
      />

      {/* Interlocking Celestial Nexus - Connected Core */}
      <circle cx="24" cy="24" r="5" fill="url(#sahoraGold)" />
      
      {/* Hospitality Compass Points */}
      <path d="M24 16V18" stroke="#191E1B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 30V32" stroke="#191E1B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 24H18" stroke="#191E1B" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M30 24H32" stroke="#191E1B" strokeWidth="1.5" strokeLinecap="round" />

      {/* Base Anchor Arcs */}
      <path
        d="M18 39C20 40.5 22 41 24 41C26 41 28 40.5 30 39"
        stroke="url(#sahoraGold)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const SahoraLogo: React.FC<SahoraLogoProps> = ({
  size = 'md',
  showTagline = false,
  variant = 'light',
  className = '',
  iconOnly = false
}) => {
  const sizeMap = {
    xs: { icon: 20, text: 'text-sm tracking-[0.2em]', tagline: 'text-[8px]' },
    sm: { icon: 24, text: 'text-base tracking-[0.22em]', tagline: 'text-[9px]' },
    md: { icon: 32, text: 'text-xl tracking-[0.24em]', tagline: 'text-[10px]' },
    lg: { icon: 40, text: 'text-2xl tracking-[0.26em]', tagline: 'text-[11px]' },
    xl: { icon: 52, text: 'text-4xl tracking-[0.28em]', tagline: 'text-xs' }
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Distinctive Abstract Symbol */}
      <div className="relative shrink-0 flex items-center justify-center p-1 rounded-xl bg-[#191E1B] border border-[#C7A879]/30 shadow-sm shadow-[#C7A879]/10">
        <SahoraEmblem size={currentSize.icon} className="transition-transform duration-300 group-hover:scale-105" />
      </div>

      {/* Wordmark and Tagline */}
      {!iconOnly && (
        <div className="flex flex-col">
          <div className="flex items-center">
            <span className={`font-serif-display font-semibold uppercase text-[#EEE6D9] ${currentSize.text}`}>
              SAHORA
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#C7A879] ml-1.5 mb-1" />
          </div>
          {showTagline && (
            <span className={`font-mono text-[#C7A879] uppercase tracking-widest ${currentSize.tagline} font-medium -mt-0.5`}>
              Hospitality Intelligence
            </span>
          )}
        </div>
      )}
    </div>
  );
};
