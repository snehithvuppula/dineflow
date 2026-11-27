/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Restaurant, RestaurantThemeConfig, VenueThemeId } from '../types/index.ts';
import { IMAGES } from './assets.ts';

export const FLAGSHIP_VENUE_IDS = [
  'res-lakeside-bistro',
  'res-skyline-ember',
  'res-botanica-glasshouse',
  'res-onyx-flame'
] as const;

export const VENUE_THEME_PRESETS: Record<VenueThemeId, RestaurantThemeConfig> = {
  'lakeside-pavilion': {
    themeId: 'lakeside-pavilion',
    architectureLabel: 'Waterfront Glass Pavilion',
    floorMaterial: 'scandinavian-oak',
    accentHex: '#C7A879',
    lightingColorHex: '#ffb96b',
    skyMode: 'sunset-lake',
    focalViewType: 'Lakefront Window',
    heroImageUrl: IMAGES.lakesideBistroPatio,
    interiorMaterialsSummary: 'Scandinavian oak planks, brushed brass rims & frameless glass walls',
    seatViewSummary: 'Shimmering deep-blue lake, pine hills & golden-hour shoreline reflections'
  },
  'rooftop-skyline': {
    themeId: 'rooftop-skyline',
    architectureLabel: 'Modern Rooftop Lounge',
    floorMaterial: 'dark-slate',
    accentHex: '#F59E0B',
    lightingColorHex: '#ff9642',
    skyMode: 'twilight-skyline',
    focalViewType: 'City Skyline',
    heroImageUrl: IMAGES.skylineEmberHero,
    interiorMaterialsSummary: 'Dark slate floor, matte black steel pergolas, amber fire-pits & velvet booths',
    seatViewSummary: 'Panoramic twilight city skyline, illuminated towers & moving avenue trails'
  },
  'botanica-glasshouse': {
    themeId: 'botanica-glasshouse',
    architectureLabel: 'Sunlit Garden Conservatory',
    floorMaterial: 'terracotta-tile',
    accentHex: '#52B788',
    lightingColorHex: '#ffe3a8',
    skyMode: 'sunlit-conservatory',
    focalViewType: 'Botanical Courtyard',
    heroImageUrl: IMAGES.botanicaGlasshouseHero,
    interiorMaterialsSummary: 'Victorian wrought-iron arches, terracotta tiles, marble tables & hanging ferns',
    seatViewSummary: 'Tranquil courtyard koi pond, carved stone fountain & dappled afternoon sun'
  },
  'onyx-flame': {
    themeId: 'onyx-flame',
    architectureLabel: 'Teppanyaki & Open-Kitchen Theatre',
    floorMaterial: 'charcoal-stone',
    accentHex: '#FB923C',
    lightingColorHex: '#ff7a33',
    skyMode: 'charcoal-theatre',
    focalViewType: 'Teppanyaki Stage',
    heroImageUrl: IMAGES.onyxFlameHero,
    interiorMaterialsSummary: 'Charcoal stone walls, pendant spotlights, walnut counters & copper hoods',
    seatViewSummary: 'Front-row live teppanyaki stage with glowing sear plates, steam & embers'
  }
};

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * Dynamically resolves a unique, tailored 3D architectural theme configuration
 * for ANY restaurant in the database so every venue feels distinct.
 */
export function resolveRestaurantThemeConfig(restaurant: Restaurant): RestaurantThemeConfig {
  if (restaurant.themeConfig) {
    return restaurant.themeConfig;
  }

  const hash = hashString(restaurant.id + restaurant.name);
  const ambiences = restaurant.ambiences.map(a => a.toLowerCase());
  const facilities = restaurant.facilities.map(f => f.toLowerCase());
  const text = `${restaurant.name} ${restaurant.tagline} ${restaurant.cuisines.join(' ')}`.toLowerCase();

  let themeId: VenueThemeId;
  if (ambiences.includes('rooftop') || facilities.includes('rooftop seating') || text.includes('sky') || text.includes('rooftop')) {
    themeId = 'rooftop-skyline';
  } else if (
    ambiences.includes('outdoor') ||
    text.includes('aranyam') ||
    text.includes('garden') ||
    text.includes('courtyard') ||
    text.includes('botanica')
  ) {
    themeId = 'botanica-glasshouse';
  } else if (
    text.includes('grill') ||
    text.includes('barbecue') ||
    text.includes('tandoor') ||
    text.includes('flame') ||
    text.includes('mandi') ||
    text.includes('wok')
  ) {
    themeId = 'onyx-flame';
  } else if (ambiences.includes('romantic') || restaurant.experienceCategory === 'Luxury') {
    themeId = 'lakeside-pavilion';
  } else {
    const rotation: VenueThemeId[] = ['lakeside-pavilion', 'rooftop-skyline', 'botanica-glasshouse', 'onyx-flame'];
    themeId = rotation[hash % rotation.length];
  }

  const base = VENUE_THEME_PRESETS[themeId];
  const subtleAccents =
    themeId === 'rooftop-skyline'
      ? ['#F59E0B', '#FB7185', '#EAB308']
      : themeId === 'botanica-glasshouse'
      ? ['#52B788', '#84CC16', '#D97706']
      : themeId === 'onyx-flame'
      ? ['#FB923C', '#F97316', '#E11D48']
      : ['#C7A879', '#38BDF8', '#D4AF37'];

  return {
    ...base,
    accentHex: subtleAccents[hash % subtleAccents.length],
    heroImageUrl: restaurant.coverImage || base.heroImageUrl
  };
}
