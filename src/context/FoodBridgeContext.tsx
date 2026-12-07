import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS, INITIAL_DONATIONS } from '../data/mockData';
import type {
  DietaryTag,
  DonationItem,
  DonationStatus,
  FoodCategory,
  PickupMode,
  UserProfile,
  UserRole,
} from '../types/foodbridge';

const DONATIONS_STORAGE_KEY = 'foodbridge_donations_v2';
const USER_STORAGE_KEY = 'foodbridge_user_v1';

interface NewDonationInput {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  description: string;
  imageUrl: string;
  preparedAt: string;
  pickupDeadline: string;
  dietaryTags: DietaryTag[];
  safetyConfirmed: boolean;
  locationName: string;
  address: string;
  contactPhone: string;
}

interface FoodBridgeContextValue {
  user: UserProfile | null;
  donations: DonationItem[];
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  addDonation: (input: NewDonationInput) => DonationItem;
  claimDonation: (donationId: string, pickupMode?: PickupMode) => void;
  assignVolunteer: (donationId: string) => void;
  updateDonationStatus: (donationId: string, status: DonationStatus) => void;
  resetDemoData: () => void;
}

const FoodBridgeContext = createContext<FoodBridgeContextValue | undefined>(
  undefined
);

const applyAutoExpiry = (items: DonationItem[]): DonationItem[] => {
  const now = Date.now();
  return items.map((item) => {
    if (
      item.status === 'Available' &&
      new Date(item.pickupDeadline).getTime() < now
    ) {
      return { ...item, status: 'Expired' };
    }
    return item;
  });
};

export const FoodBridgeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved === 'null') return null;
      if (saved) return JSON.parse(saved) as UserProfile;
    } catch {
      // ignore storage errors
    }
    return DEMO_USERS.receiver;
  });

  const [donations, setDonations] = useState<DonationItem[]>(() => {
    try {
      const saved = localStorage.getItem(DONATIONS_STORAGE_KEY);
      if (saved) return applyAutoExpiry(JSON.parse(saved) as DonationItem[]);
    } catch {
      // ignore storage errors
    }
    return applyAutoExpiry(INITIAL_DONATIONS);
  });

  useEffect(() => {
    try {
      localStorage.setItem(DONATIONS_STORAGE_KEY, JSON.stringify(donations));
    } catch {
      // ignore storage errors
    }
  }, [donations]);

  useEffect(() => {
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
  }, [user]);

  const loginAsRole = (role: UserRole) => {
    setUser(DEMO_USERS[role]);
  };

  const logout = () => {
    setUser(null);
  };

  const addDonation = (input: NewDonationInput): DonationItem => {
    const activeUser = user ?? DEMO_USERS.donor;
    const newItem: DonationItem = {
      id: `don-${Date.now()}`,
      foodName: input.foodName.trim(),
      category: input.category,
      quantity: input.quantity,
      unit: input.unit.trim() || 'servings',
      description: input.description.trim(),
      imageUrl:
        input.imageUrl.trim() ||
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
      preparedAt: input.preparedAt,
      pickupDeadline: input.pickupDeadline,
      freshnessNote: 'FSSAI safety attested • Ready for pickup',
      dietaryTags: input.dietaryTags.length ? input.dietaryTags : ['Veg'],
      safetyConfirmed: input.safetyConfirmed,
      locationName: input.locationName.trim(),
      address: input.address.trim() || input.locationName.trim(),
      distanceKm: Number((Math.random() * 3 + 0.5).toFixed(1)),
      lat: 12.9716 + (Math.random() - 0.5) * 0.04,
      lng: 77.6346 + (Math.random() - 0.5) * 0.04,
      donorId: activeUser.id,
      donorName: activeUser.organization || activeUser.name,
      donorType: activeUser.role === 'donor' ? 'Community Donor' : 'Partner',
      contactPhone: input.contactPhone.trim() || activeUser.phone,
      status: 'Available',
      createdAt: new Date().toISOString(),
    };

    setDonations((prev) => [newItem, ...prev]);
    return newItem;
  };

  const claimDonation = (
    donationId: string,
    pickupMode: PickupMode = 'self'
  ) => {
    if (!user) return;
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setDonations((prev) =>
      prev.map((item) =>
        item.id === donationId && item.status === 'Available'
          ? {
              ...item,
              status: 'Requested',
              pickupMode,
              handoverPin: pin,
              claimedById: user.id,
              claimedByName: user.organization || user.name,
            }
          : item
      )
    );
  };

  const assignVolunteer = (donationId: string) => {
    if (!user) return;
    setDonations((prev) =>
      prev.map((item) =>
        item.id === donationId &&
        (item.status === 'Requested' || item.status === 'Accepted')
          ? {
              ...item,
              status: 'Volunteer Assigned',
              volunteerId: user.id,
              volunteerName: user.name,
            }
          : item
      )
    );
  };

  const updateDonationStatus = (
    donationId: string,
    status: DonationStatus
  ) => {
    setDonations((prev) =>
      prev.map((item) =>
        item.id === donationId ? { ...item, status } : item
      )
    );
  };

  const resetDemoData = () => {
    const fresh = applyAutoExpiry(INITIAL_DONATIONS);
    setDonations(fresh);
    localStorage.setItem(DONATIONS_STORAGE_KEY, JSON.stringify(fresh));
  };

  return (
    <FoodBridgeContext.Provider
      value={{
        user,
        donations,
        loginAsRole,
        logout,
        addDonation,
        claimDonation,
        assignVolunteer,
        updateDonationStatus,
        resetDemoData,
      }}
    >
      {children}
    </FoodBridgeContext.Provider>
  );
};

export const useFoodBridge = () => {
  const ctx = useContext(FoodBridgeContext);
  if (!ctx) {
    throw new Error('useFoodBridge must be used within FoodBridgeProvider');
  }
  return ctx;
};
