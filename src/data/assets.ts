/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Generated high-fidelity visual assets
export const IMAGES = {
  heroDining: '/src/assets/images/hero_dining_experience_1793346574192.jpg',
  lakesideBistroPatio: '/src/assets/images/lakeside_bistro_patio_sunset_1794547675607.jpg',
  skylineEmberHero: '/src/assets/images/skyline_ember_rooftop_1794549789545.jpg',
  botanicaGlasshouseHero: '/src/assets/images/botanica_glasshouse_conservatory_1794549789817.jpg',
  onyxFlameHero: '/src/assets/images/onyx_flame_teppanyaki_1794549791047.jpg',
  biryaniThali: '/src/assets/images/curated_biryani_thali_1793346575678.jpg',
  curated_biryani_thali: '/src/assets/images/curated_biryani_thali_1793346575678.jpg',
  rooftopLounge: '/src/assets/images/luxury_rooftop_lounge_1793346576818.jpg',
  modernFusion: '/src/assets/images/culinary_modern_fusion_1793346576175.jpg',
  culinary_modern_fusion: '/src/assets/images/culinary_modern_fusion_1793346576175.jpg',
};

// Curated high quality cuisine fallback images
export const CUISINE_BACKDROPS: Record<string, string> = {
  'Telangana': IMAGES.biryaniThali,
  'North Indian': IMAGES.modernFusion,
  'South Indian': IMAGES.biryaniThali,
  'Andhra': IMAGES.biryaniThali,
  'Arabian': IMAGES.biryaniThali,
  'Italian': IMAGES.heroDining,
  'Continental': IMAGES.modernFusion,
  'Chinese': IMAGES.modernFusion,
  'Multi-cuisine': IMAGES.heroDining,
  'default': IMAGES.heroDining,
};
