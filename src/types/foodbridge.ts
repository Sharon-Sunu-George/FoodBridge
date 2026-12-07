export type UserRole = 'donor' | 'receiver' | 'volunteer';

export type DonationStatus =
  | 'Available'
  | 'Requested'
  | 'Accepted'
  | 'Volunteer Assigned'
  | 'Collected'
  | 'Completed'
  | 'Expired';

export type FoodCategory =
  | 'Cooked Meals'
  | 'Bakery & Bread'
  | 'Fresh Produce'
  | 'Dairy & Beverages'
  | 'Packaged Goods';

export type DietaryTag =
  | 'Veg'
  | 'Non-Veg'
  | 'Vegan'
  | 'Contains Dairy'
  | 'Contains Nuts'
  | 'Contains Gluten';

export type PickupMode = 'self' | 'volunteer';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  organization?: string;
  email: string;
  phone: string;
  area: string;
  avatarInitials: string;
}

export interface DonationItem {
  id: string;
  foodName: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  description: string;
  imageUrl: string;
  preparedAt: string; // ISO datetime string
  pickupDeadline: string; // ISO datetime string
  freshnessNote: string;
  dietaryTags: DietaryTag[];
  safetyConfirmed: boolean;
  locationName: string;
  address: string;
  distanceKm: number;
  lat: number;
  lng: number;
  donorId: string;
  donorName: string;
  donorType: string;
  contactPhone: string;
  status: DonationStatus;
  pickupMode?: PickupMode;
  handoverPin?: string;
  claimedById?: string;
  claimedByName?: string;
  volunteerId?: string;
  volunteerName?: string;
  createdAt: string;
}
