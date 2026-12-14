export type VenueType = 'food' | 'entertainment';

export type FoodCategory =
  | 'best_overall'
  | 'date_night'
  | 'pick_crabs'
  | 'carryout_crabs'
  | 'sunsets'
  | 'happy_hour'
  | 'late_night'
  | 'steakhouse'
  | 'breakfast'
  | 'kid_friendly'
  | 'sweets'
  | 'bars';

export type EntertainmentCategory =
  | 'live_music'
  | 'kids_family'
  | 'mini_golf'
  | 'rainy_day'
  | 'dog_friendly'
  | 'free_fun';

export type VenueCategory = FoodCategory | EntertainmentCategory;

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  category: VenueCategory;
  categoryLabel: string;
  subcategories: string[];
  zone: string;
  zoneType: 'in_town' | 'west_oc' | 'berlin' | 'fenwick';
  isRegional: boolean;
  address: string;
  phone: string;
  priceTier: '$' | '$$' | '$$$' | '$$$$';
  rating: number;
  reviewCount: number;
  insiderTip: string;
  signatureItems: string[];
  currentSpecials?: string;
  hours: string;
  lat: number;
  lng: number;
  menuUrl?: string;
  websiteUrl?: string;
  image?: string;
  features?: {
    waterfront?: boolean;
    dogFriendly?: boolean;
    kidsPlayground?: boolean;
    indoorRainProof?: boolean;
    liveMusic?: boolean;
    crabMallets?: boolean;
    takeout?: boolean;
  };
}

export interface Property {
  id: string;
  name: string;
  tagline: string;
  location: string;
  zone: string;
  bedrooms: number;
  bathrooms: number;
  sleeps: number;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  image: string;
  doorCode: string;
  wifiSsid: string;
  wifiPassword: string;
  parkingInfo: string;
  trashInstructions: string;
  poolAccess: string;
  checkInTime: string;
  checkOutTime: string;
  amenities: string[];
  highlights: string[];
}

export interface Review {
  id: string;
  targetId: string;
  targetName: string;
  targetType: 'venue' | 'property';
  author: string;
  rating: number;
  date: string;
  comment: string;
  insiderTip?: string;
  verifiedGuest: boolean;
}

export interface WorkOrderTicket {
  id: string;
  propertyId: string;
  propertyName: string;
  guestName: string;
  guestPhone: string;
  category: 'ac_heating' | 'plumbing' | 'door_lock' | 'cleanliness_linens' | 'amenities_gear' | 'urgent_other';
  categoryLabel: string;
  description: string;
  priority: 'normal' | 'urgent';
  status: 'dispatched' | 'in_progress' | 'resolved';
  createdAt: string;
  escalatedToHost: boolean;
}

export interface PackageDeal {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  badge: string;
  inclusions: string[];
  category: 'dining' | 'romance' | 'seafood' | 'family' | 'adventure';
  savingsEstimate: number;
  popular?: boolean;
}

export type DateFlexibility = 'exact' | 'plus_minus_1' | 'plus_minus_3' | 'weekend' | 'full_week_discount';

export interface BookingReservation {
  id: string;
  propertyId: string;
  propertyName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guestsCount: number;
  subtotal: number;
  cleaningFee: number;
  tax: number;
  selectedPackage?: PackageDeal;
  packagePrice?: number;
  flexibilityRange?: DateFlexibility;
  isFlexibleDates?: boolean;
  totalPrice: number;
  savingsVsAirbnb: number;
  doorCodeGenerated: string;
  status: 'confirmed' | 'pending';
  bookingType: 'current' | 'upcoming' | 'past';
  paymentStatus: 'paid_in_full' | 'deposit_paid';
  createdAt: string;
  specialRequests?: string;
  googleCalendarEventId?: string;
  googleCalendarEventLink?: string;
  googleCalendarId?: string;
  googleCalendarSyncedAt?: string;
}

export interface LocalEvent {
  id: string;
  title: string;
  category: 'festival' | 'music' | 'sports' | 'family' | 'seasonal' | 'food';
  categoryLabel: string;
  dateRange: string;
  month: string;
  location: string;
  zone: string;
  admission: string;
  description: string;
  highlights: string[];
  insiderTip: string;
  websiteUrl?: string;
  featured?: boolean;
}

export type GuestInterest =
  | 'history'
  | 'nightlife'
  | 'relaxation'
  | 'adventure'
  | 'foodie'
  | 'family';

export interface GuestInterestProfile {
  interests: GuestInterest[];
  groupType: 'couple' | 'family' | 'friends' | 'solo';
  preferredPace: 'relaxed' | 'balanced' | 'action_packed';
}

export interface PersonalizedRecommendation {
  vibeSummary: string;
  curatedVenues: Venue[];
  matchingEvents: LocalEvent[];
  hostDayPlan: {
    morning: string;
    afternoon: string;
    evening: string;
    nightCap: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  suggestedAction?: {
    type: 'call_host' | 'directions' | 'menu' | 'work_order' | 'view_event' | 'book_package';
    label: string;
    payload?: string;
  };
}
