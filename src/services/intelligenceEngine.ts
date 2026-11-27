/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Restaurant,
  MenuItem,
  MoodBiteQuery,
  MoodBiteRecommendation,
  BudgetPlanInput,
  BudgetPlanResult,
  ExperienceCategory,
  AmbienceType,
  CuisineType
} from '../types/index.ts';

export interface MatchingWeights {
  budgetWeight: number; // default 0.35
  experienceWeight: number; // default 0.25
  tasteWeight: number; // default 0.20
  distanceWeight: number; // default 0.10
  ratingWeight: number; // default 0.10
}

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  budgetWeight: 0.35,
  experienceWeight: 0.25,
  tasteWeight: 0.20,
  distanceWeight: 0.10,
  ratingWeight: 0.10
};

export interface ScoredRestaurant {
  restaurant: Restaurant;
  totalScore: number; // 0 - 100
  breakdown: {
    budgetScore: number;
    experienceScore: number;
    tasteScore: number;
    distanceScore: number;
    ratingScore: number;
  };
  matchReason: string;
}

/**
 * Centralized Restaurant Matching Engine with explainable scoring
 */
export function calculateRestaurantMatchScore(
  restaurant: Restaurant,
  preferences: {
    maxBudgetPerPerson?: number;
    preferredExperience?: ExperienceCategory | null;
    preferredAmbiences?: AmbienceType[];
    preferredCuisines?: CuisineType[];
    maxDistanceKm?: number;
  },
  weights: MatchingWeights = DEFAULT_MATCHING_WEIGHTS
): ScoredRestaurant {
  // 1. Budget Compatibility (0 - 100)
  let budgetScore = 100;
  if (preferences.maxBudgetPerPerson && preferences.maxBudgetPerPerson > 0) {
    const cost = restaurant.avgCostPerPerson;
    if (cost <= preferences.maxBudgetPerPerson) {
      // Comfortably inside budget: 85 to 100 based on value
      const ratio = cost / preferences.maxBudgetPerPerson;
      budgetScore = Math.round(100 - ratio * 15);
    } else {
      // Over budget: penalty proportional to excess
      const excess = cost - preferences.maxBudgetPerPerson;
      const penalty = (excess / preferences.maxBudgetPerPerson) * 100;
      budgetScore = Math.max(10, Math.round(100 - penalty));
    }
  }

  // 2. Experience & Ambience Compatibility (0 - 100)
  let experienceScore = 70; // baseline neutral
  let expFactors = 0;
  let expTotal = 0;

  if (preferences.preferredExperience) {
    expFactors++;
    if (restaurant.experienceCategory === preferences.preferredExperience) {
      expTotal += 100;
    } else {
      expTotal += 40;
    }
  }

  if (preferences.preferredAmbiences && preferences.preferredAmbiences.length > 0) {
    expFactors++;
    const matchCount = preferences.preferredAmbiences.filter(a => restaurant.ambiences.includes(a)).length;
    const matchPct = matchCount / preferences.preferredAmbiences.length;
    expTotal += Math.round(matchPct * 100);
  }

  if (expFactors > 0) {
    experienceScore = Math.round(expTotal / expFactors);
  }

  // 3. Taste & Cuisine Compatibility (0 - 100)
  let tasteScore = 75;
  if (preferences.preferredCuisines && preferences.preferredCuisines.length > 0) {
    const matched = preferences.preferredCuisines.filter(c => restaurant.cuisines.includes(c));
    if (matched.length > 0) {
      tasteScore = Math.min(100, 70 + (matched.length / preferences.preferredCuisines.length) * 30);
    } else {
      tasteScore = 20;
    }
  }

  // 4. Distance Score (0 - 100)
  let distanceScore = 80;
  const maxDist = preferences.maxDistanceKm || 10;
  if (restaurant.distanceKm <= maxDist) {
    distanceScore = Math.round(100 - (restaurant.distanceKm / maxDist) * 40);
  } else {
    distanceScore = Math.max(10, Math.round(60 - ((restaurant.distanceKm - maxDist) / maxDist) * 50));
  }

  // 5. Rating & Review Confidence Score (0 - 100)
  const ratingVal = restaurant.rating || 3.5;
  const reviewConfidence = Math.min(1, (restaurant.reviewCount || 10) / 300);
  const ratingScore = Math.round((ratingVal / 5) * 80 + reviewConfidence * 20);

  // Normalized Weighted Sum
  const totalScore = Math.round(
    budgetScore * weights.budgetWeight +
    experienceScore * weights.experienceWeight +
    tasteScore * weights.tasteWeight +
    distanceScore * weights.distanceWeight +
    ratingScore * weights.ratingWeight
  );

  // Formulate human explanation
  let matchReason = '';
  if (budgetScore >= 85 && tasteScore >= 80) {
    matchReason = `Exceptional fit: fits your ₹${preferences.maxBudgetPerPerson || restaurant.avgCostPerPerson} budget with authentic ${restaurant.cuisines.join(', ')} specialties.`;
  } else if (experienceScore >= 85) {
    matchReason = `High ambience alignment for ${restaurant.experienceCategory.toLowerCase()} dining and ${restaurant.ambiences[0]} atmosphere.`;
  } else if (tasteScore >= 80) {
    matchReason = `Strong cuisine match for ${restaurant.cuisines[0]} lovers with ${ratingVal}★ community rating.`;
  } else {
    matchReason = `Convenient dining option situated ${restaurant.distanceKm} km away in ${restaurant.area}.`;
  }

  return {
    restaurant,
    totalScore,
    breakdown: {
      budgetScore,
      experienceScore,
      tasteScore,
      distanceScore,
      ratingScore
    },
    matchReason
  };
}

/**
 * MoodBite Engine: Transparent matching of mood, taste, and appetite with explicit explanations
 */
export function runMoodBiteEngine(
  restaurants: Restaurant[],
  query: MoodBiteQuery
): MoodBiteRecommendation[] {
  const recommendations: MoodBiteRecommendation[] = [];

  // Extract all dishes across verified and active restaurants
  for (const restaurant of restaurants) {
    if (restaurant.verificationStatus === 'Suspended') continue;

    for (const dish of restaurant.menu) {
      if (!dish.isAvailable) continue;

      // Dietary filter check
      if (query.dietary === 'Vegetarian' && !dish.isVeg) continue;
      if (query.dietary === 'Vegan' && !dish.isVegan && !dish.isVeg) continue;
      if (query.dietary === 'Jain' && !dish.isJainFriendly) continue;

      let score = 50;
      const matchedTags: string[] = [];

      // Mood match
      if (query.mood && dish.moodTags?.includes(query.mood)) {
        score += 25;
        matchedTags.push(query.mood);
      }

      // Taste match
      if (query.taste && dish.moodTags?.includes(query.taste)) {
        score += 30;
        matchedTags.push(query.taste);
      }

      // Appetite match
      if (query.appetite && dish.moodTags?.includes(query.appetite)) {
        score += 20;
        matchedTags.push(query.appetite);
      }

      // Signature bonus
      if (dish.isSignature) {
        score += 10;
      }

      // If user selected criteria and at least one matched or if no criteria given
      const criteriaSpecified = Boolean(query.mood || query.taste || query.appetite);
      if (!criteriaSpecified || matchedTags.length > 0) {
        // Generate transparent human explanation
        let explanation = '';
        if (query.taste && query.appetite && matchedTags.includes(query.taste) && matchedTags.includes(query.appetite)) {
          explanation = `You selected ${query.taste.toLowerCase()} and ${query.appetite.toLowerCase()}. This ${dish.name} matches both your flavor cravings and your meal appetite.`;
        } else if (query.mood && query.taste && matchedTags.includes(query.mood) && matchedTags.includes(query.taste)) {
          explanation = `Reflects your ${query.mood.toLowerCase()} mood with bold ${query.taste.toLowerCase()} notes, prepared fresh at ${restaurant.name}.`;
        } else if (matchedTags.length > 0) {
          explanation = `Directly satisfies your craving for ${matchedTags.join(' and ').toLowerCase()} dishes with a signature recipe.`;
        } else {
          explanation = `Popular chef's recommendation at ${restaurant.name} with consistent high diner satisfaction.`;
        }

        recommendations.push({
          dish,
          restaurant,
          matchScore: score,
          matchExplanation: explanation,
          tagsMatched: matchedTags
        });
      }
    }
  }

  // Sort descending by match score and return top results
  return recommendations.sort((a, b) => b.matchScore - a.matchScore).slice(0, 9);
}

/**
 * Budget Intelligence Engine:
 * Calculates estimated food bills, taxes (5% GST), travel buffers, and savings
 */
export function calculateBudgetPlan(
  restaurants: Restaurant[],
  input: BudgetPlanInput
): BudgetPlanResult {
  const { totalOutingBudget, guestCount, travelBudget } = input;
  const foodBudget = Math.max(0, totalOutingBudget - travelBudget);
  const targetPerPerson = guestCount > 0 ? Math.floor(foodBudget / guestCount) : 0;

  // Indian restaurant standard GST is 5% for standalone restaurants
  const gstRate = 0.05;

  const validRestaurants = restaurants
    .filter(r => r.verificationStatus !== 'Suspended')
    .map(restaurant => {
      const estimatedBaseFoodBill = restaurant.avgCostPerPerson * guestCount;
      const estimatedTaxes = Math.round(estimatedBaseFoodBill * gstRate);
      const estimatedBillForParty = estimatedBaseFoodBill + estimatedTaxes;
      const savings = foodBudget - estimatedBillForParty;

      let fitLevel: 'Ideal Fit' | 'Comfortable' | 'Near Limit' = 'Comfortable';
      if (savings >= foodBudget * 0.25) {
        fitLevel = 'Ideal Fit';
      } else if (savings < 0) {
        fitLevel = 'Near Limit';
      }

      return {
        restaurant,
        estimatedBillForParty,
        fitLevel,
        savings
      };
    })
    .sort((a, b) => {
      // Prefer restaurants that fit within budget and have highest rating
      if (a.savings >= 0 && b.savings < 0) return -1;
      if (b.savings >= 0 && a.savings < 0) return 1;
      return (b.restaurant.rating || 0) - (a.restaurant.rating || 0);
    });

  const estimatedTaxesAndCharges = Math.round(foodBudget * gstRate);
  const estimatedTotalCost = foodBudget + estimatedTaxesAndCharges + travelBudget;
  const remainingBudget = totalOutingBudget - estimatedTotalCost;

  return {
    totalOutingBudget,
    guestCount,
    targetFoodBudget: foodBudget,
    estimatedTaxesAndCharges,
    estimatedTravelCost: travelBudget,
    estimatedTotalCost,
    remainingBudget,
    recommendedRestaurants: validRestaurants.slice(0, 8)
  };
}

/**
 * Dynamic Preparation-Time Engine:
 * Incorporates base dish prep time + kitchen workload modifier based on active occupancy
 */
export function calculateDynamicPrepTime(
  dish: MenuItem,
  restaurant: Restaurant
): { estimatedMinutes: number; workloadNote: string } {
  const base = dish.prepTimeMinutes || 15;
  const occupiedTables = restaurant.tables.filter(t => t.status === 'Occupied').length;
  const waitParties = restaurant.waitingPartyCount || 0;

  let workloadModifier = 0;
  let workloadNote = 'Kitchen operating at normal pace.';

  if (occupiedTables >= 3 || waitParties >= 3) {
    workloadModifier = 5;
    workloadNote = 'High peak dining rush: ~5 min kitchen queue adjustment applied.';
  } else if (occupiedTables >= 5 || waitParties >= 5) {
    workloadModifier = 10;
    workloadNote = 'Intense kitchen workload: ~10 min rush adjustment applied.';
  }

  return {
    estimatedMinutes: base + workloadModifier,
    workloadNote
  };
}
