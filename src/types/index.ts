/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ExperienceCategory = 'Casual' | 'Comfortable' | 'Modern' | 'Premium' | 'Luxury';

export type AmbienceType = 
  | 'Cozy' 
  | 'Romantic' 
  | 'Rooftop' 
  | 'Elegant' 
  | 'Family-friendly' 
  | 'Outdoor' 
  | 'Modern' 
  | 'Traditional'
  | 'Casual';

export type CuisineType = 
  | 'North Indian' 
  | 'South Indian' 
  | 'Telangana' 
  | 'Andhra' 
  | 'Chinese' 
  | 'Italian' 
  | 'Continental' 
  | 'Arabian' 
  | 'Mexican' 
  | 'Multi-cuisine';

export type FacilityType = 
  | 'Air conditioning' 
  | 'Parking' 
  | 'Rooftop seating' 
  | 'Outdoor seating' 
  | 'Private dining' 
  | 'Family seating' 
  | 'Wheelchair accessibility' 
  | 'Live music';

export type OccasionType = 
  | 'Date night' 
  | 'Birthday' 
  | 'Family dinner' 
  | 'Friends outing' 
  | 'Business meeting' 
  | 'Casual meal' 
  | 'Celebration';

export type VerificationStatus = 'Unverified' | 'Pending Review' | 'Verified' | 'Suspended';

export type TableStatus = 'Available' | 'Occupied' | 'Reserved' | 'Cleaning';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string; // e.g. 'Biryani', 'Starters', 'Main Course', 'Breads & Rice', 'Desserts', 'Beverages'
  isVeg: boolean;
  isVegan?: boolean;
  isJainFriendly?: boolean;
  isSignature?: boolean;
  isAvailable: boolean;
  prepTimeMinutes: number; // Base preparation time in minutes
  popularScore?: number; // 1-100 demo popularity
  moodTags?: string[]; // e.g. ['Spicy', 'Filling', 'Comfort', 'Celebratory']
  imageUrl?: string;
}

export type VenueThemeId =
  | 'lakeside-pavilion'
  | 'rooftop-skyline'
  | 'botanica-glasshouse'
  | 'onyx-flame';

export interface RestaurantThemeConfig {
  themeId: VenueThemeId;
  architectureLabel: string;
  floorMaterial: 'scandinavian-oak' | 'dark-slate' | 'terracotta-tile' | 'charcoal-stone';
  accentHex: string;
  lightingColorHex: string;
  skyMode: 'sunset-lake' | 'twilight-skyline' | 'sunlit-conservatory' | 'charcoal-theatre';
  focalViewType: 'Lakefront Window' | 'City Skyline' | 'Botanical Courtyard' | 'Teppanyaki Stage';
  heroImageUrl: string;
  interiorMaterialsSummary: string;
  seatViewSummary: string;
}

export interface DiningTable {
  id: string;
  tableNumber: string;
  capacity: number;
  section: 'Indoor A/C' | 'Outdoor Patio' | 'Rooftop Terrace' | 'Private Dining';
  status: TableStatus;
  has3DView?: boolean;
  experienceTag?:
    | 'Lakefront Window'
    | 'City Skyline'
    | 'Botanical Courtyard'
    | 'Teppanyaki Stage'
    | 'Fire-Pit Booth'
    | 'Koi Pond Edge'
    | "Chef's Counter"
    | 'Patio'
    | 'Garden Booth'
    | 'Main Hall';
  lockedByUserId?: string | null;
  position3D?: {
    x: number;
    z: number;
    rotationY?: number;
  };
}

export interface CustomerReview {
  id: string;
  authorName: string;
  rating: number;
  date: string;
  comment: string;
  verifiedDiner: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  coverImage: string;
  galleryImages: string[];
  cuisines: CuisineType[];
  avgCostPerPerson: number;
  costForTwo: number;
  rating: number | null; // null if unverified
  reviewCount: number;
  area: string; // e.g., 'Hanamkonda', 'Naimnagar', 'Kazipet', 'Warangal City'
  city: string; // 'Warangal'
  address: string;
  distanceKm: number; // Demo distance from city center
  experienceCategory: ExperienceCategory;
  ambiences: AmbienceType[];
  facilities: FacilityType[];
  occasions: OccasionType[];
  signatureDish: string;
  isVegFriendly: boolean;
  dineInAvailable: boolean;
  isOpenNow: boolean; // demo indicator
  openingHours: string;
  verificationStatus: VerificationStatus;
  isDemoData: boolean;
  lastVerifiedDate: string | null;
  phoneNumber?: string;
  menu: MenuItem[];
  tables: DiningTable[];
  reviews: CustomerReview[];
  currentWaitTimeMinutes: number;
  waitingPartyCount: number;
  themeConfig?: RestaurantThemeConfig;
}

export interface Reservation {
  id: string;
  bookingCode: string;
  restaurantId: string;
  restaurantName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string;
  timeSlot: string;
  guestCount: number;
  seatingPreference: 'Indoor A/C' | 'Outdoor Patio' | 'Rooftop Terrace' | 'Private Dining';
  tableId?: string;
  tableNumber?: string;
  specialRequests?: string;
  status: 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled';
  cancellationReason?: string;
  createdAt: string;
}

export interface QueueToken {
  id: string;
  tokenNumber: string;
  restaurantId: string;
  restaurantName: string;
  customerName: string;
  customerPhone: string;
  guestCount: number;
  positionInQueue: number;
  estimatedWaitMinutes: number;
  status: 'Waiting' | 'Called' | 'Seated' | 'Left';
  joinedAt: string;
}

export interface MoodBiteQuery {
  mood: 'Comfort' | 'Happy' | 'Relaxed' | 'Adventurous' | 'Energetic' | 'Tired' | 'Refreshed' | 'Celebratory' | null;
  taste: 'Spicy' | 'Sweet' | 'Creamy' | 'Crispy' | 'Tangy' | 'Mild' | 'Rich' | 'Refreshing' | 'Savory' | null;
  appetite: 'Light' | 'Filling' | 'Snack' | 'Dessert' | 'Full meal' | null;
  dietary: 'Vegetarian' | 'Vegan' | 'Jain' | 'No preference';
}

export interface MoodBiteRecommendation {
  dish: MenuItem;
  restaurant: Restaurant;
  matchScore: number;
  matchExplanation: string;
  tagsMatched: string[];
}

export interface BudgetPlanInput {
  totalOutingBudget: number;
  guestCount: number;
  foodBudgetRatio: number; // e.g. 80% food, 20% travel/buffer
  travelBudget: number;
}

export interface BudgetPlanResult {
  totalOutingBudget: number;
  guestCount: number;
  targetFoodBudget: number;
  estimatedTaxesAndCharges: number; // 5% GST
  estimatedTravelCost: number;
  estimatedTotalCost: number;
  remainingBudget: number;
  recommendedRestaurants: {
    restaurant: Restaurant;
    estimatedBillForParty: number;
    fitLevel: 'Ideal Fit' | 'Comfortable' | 'Near Limit';
    savings: number;
  }[];
}

export * from './kitchen_waiter.ts';
