import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, List, Map as MapIcon, MapPin, Search } from 'lucide-react';
import { DonationCard } from '../components/DonationCard';
import { DonationMap } from '../components/DonationMap';
import { useFoodBridge } from '../context/FoodBridgeContext';
import type { FoodCategory } from '../types/foodbridge';

const CATEGORIES: ('All' | FoodCategory)[] = [
  'All',
  'Cooked Meals',
  'Bakery & Bread',
  'Fresh Produce',
  'Dairy & Beverages',
  'Packaged Goods',
];

const DISTANCE_FILTERS = [
  { label: 'Any distance', maxKm: 999 },
  { label: 'Within 2 km', maxKm: 2 },
  { label: 'Within 5 km', maxKm: 5 },
];

export const ExplorePage: React.FC = () => {
  const { donations, claimDonation } = useFoodBridge();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') as FoodCategory | null;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FoodCategory>(
    initialCategory && CATEGORIES.includes(initialCategory)
      ? initialCategory
      : 'All'
  );
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(999);
  const [onlyVolunteerQueue, setOnlyVolunteerQueue] = useState(false);
  const [sortBy, setSortBy] = useState<'nearest' | 'expiring' | 'newest'>('nearest');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [claimedMessage, setClaimedMessage] = useState<string | null>(null);

  const filteredDonations = useMemo(() => {
    return donations.filter((item) => {
      if (item.status === 'Expired') return false;

      if (onlyVolunteerQueue) {
        return (
          item.pickupMode === 'volunteer' &&
          (item.status === 'Requested' || item.status === 'Accepted')
        );
      }

      const matchesSearch =
        item.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.donorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.locationName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesDistance = item.distanceKm <= maxDistanceKm;

      return matchesSearch && matchesCategory && matchesDistance;
    }).sort((a, b) => {
      if (sortBy === 'nearest') return a.distanceKm - b.distanceKm;
      if (sortBy === 'expiring') {
        return (
          new Date(a.pickupDeadline).getTime() -
          new Date(b.pickupDeadline).getTime()
        );
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    donations,
    searchQuery,
    selectedCategory,
    maxDistanceKm,
    onlyVolunteerQueue,
    sortBy,
  ]);

  const handleClaim = (id: string) => {
    const target = donations.find((d) => d.id === id);
    claimDonation(id);
    if (target) {
      setClaimedMessage(`Requested "${target.foodName}".`);
      setTimeout(() => setClaimedMessage(null), 3500);
    }
  };

  return (
    <div className="px-4 py-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1E1E1E]">Explore Donations</h1>
          <p className="text-xs text-[#6B655E]">
            {filteredDonations.length} listing{filteredDonations.length === 1 ? '' : 's'} found
          </p>
        </div>

        {/* List / Map Toggle */}
        <div className="inline-flex rounded-xl bg-white border border-[#E5DEC9] p-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#A91D24] text-white'
                : 'text-[#6B655E] hover:text-[#1E1E1E]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'map'
                ? 'bg-[#A91D24] text-white'
                : 'text-[#6B655E] hover:text-[#1E1E1E]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Map</span>
          </button>
        </div>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B655E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search food, donor, or area..."
            className="w-full bg-white border border-[#E5DEC9] rounded-2xl pl-10 pr-4 py-3 text-sm text-[#1E1E1E] placeholder:text-[#9A938A] focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'nearest' | 'expiring' | 'newest')}
          aria-label="Sort donations"
          className="bg-white border border-[#E5DEC9] rounded-2xl px-3 py-3 text-xs font-semibold text-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25"
        >
          <option value="nearest">Nearest</option>
          <option value="expiring">Expiring Soon</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      {/* Location Distance Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B655E] shrink-0">
          <MapPin className="w-3.5 h-3.5 text-[#A91D24]" />
        </span>
        {DISTANCE_FILTERS.map((df) => (
          <button
            key={df.label}
            type="button"
            onClick={() => {
              setOnlyVolunteerQueue(false);
              setMaxDistanceKm(df.maxKm);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
              !onlyVolunteerQueue && maxDistanceKm === df.maxKm
                ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                : 'bg-white text-[#4A453F] border-[#E5DEC9] hover:bg-[#EFE9DF]'
            }`}
          >
            {df.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setOnlyVolunteerQueue((prev) => !prev)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
            onlyVolunteerQueue
              ? 'bg-[#A91D24] text-white border-[#A91D24]'
              : 'bg-white text-[#4A453F] border-[#E5DEC9] hover:bg-[#EFE9DF]'
          }`}
        >
          Volunteer Deliveries
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
              selectedCategory === category
                ? 'bg-[#A91D24] text-white border-[#A91D24]'
                : 'bg-white text-[#4A453F] border-[#E5DEC9] hover:bg-[#EFE9DF]'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {claimedMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-3 flex items-center gap-2 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{claimedMessage}</span>
        </div>
      )}

      {/* Results */}
      {filteredDonations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[#1E1E1E]">
            No matching donations found
          </p>
          <p className="text-xs text-[#6B655E]">
            Try clearing your search or expanding the distance filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setMaxDistanceKm(999);
            }}
            className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-xs font-semibold text-[#1E1E1E] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'map' ? (
        <div className="space-y-3">
          <DonationMap donations={filteredDonations} />
          <p className="text-xs text-[#6B655E] text-center">
            Tap any pin on the map to view donation details.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDonations.map((donation) => (
            <DonationCard
              key={donation.id}
              donation={donation}
              onClaim={handleClaim}
            />
          ))}
        </div>
      )}
    </div>
  );
};
