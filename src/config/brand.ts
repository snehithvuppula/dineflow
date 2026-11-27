/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * SAHORA — Brand Architecture & Identity Configuration
 * A premium, intelligent and connected hospitality technology platform.
 */

export const SAHORA_BRAND = {
  name: 'SAHORA',
  legalName: 'SAHORA Hospitality Technologies Inc.',
  tagline: 'Where Hospitality Meets Intelligence',
  taglineSecondary: 'Every Experience, Beautifully Connected',
  description: 'A premium, intelligent and connected hospitality technology platform empowering discerning diners, master chefs, floor captains, and restaurateurs.',
  
  // Official Brand Palette
  colors: {
    obsidian: '#191E1B',     // Deep obsidian ground
    champagne: '#C7A879',    // Refined Champagne Gold
    champagneLight: '#DFCAA7',
    champagneDark: '#A88959',
    warmIvory: '#EEE6D9',    // Warm ivory surface & typography
    mutedSage: '#727966',    // Calming hospitality sage
    deepEspresso: '#30251F', // Rich dark roast espresso
    charcoalElevated: '#212723'
  },

  // Contact & System Identifiers
  domain: 'sahora.in',
  contactEmail: 'concierge@sahora.in',
  adminEmail: 'admin@sahora.in',
  partnerEmail: 'partner@sahora.in',
  chefEmailDomain: '@sahora.in',
  waiterEmailDomain: '@sahora.in',

  // Social & Meta
  copyright: '© 2026 SAHORA Hospitality Technologies Inc. All rights reserved.',
  version: '2.4.0-lux'
} as const;

// Legacy alias for graceful transition
export const DINEFLOW_BRAND = SAHORA_BRAND;
