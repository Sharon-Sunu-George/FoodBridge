import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Heart, PlusCircle, Users, Utensils } from 'lucide-react';
import { DonationCard } from '../components/DonationCard';
import { useFoodBridge } from '../context/FoodBridgeContext';

export const HomePage: React.FC = () => {
  const { user, donations, claimDonation } = useFoodBridge();
  const [claimedToast, setClaimedToast] = useState<string | null>(null);

  const nearbyAvailable = donations
    .filter((d) => d.status === 'Available')
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 12);

  const totalServingsShared = donations.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  const handleClaim = (id: string) => {
    const target = donations.find((d) => d.id === id);
    claimDonation(id);
    if (target) {
      setClaimedToast(`Requested "${target.foodName}". Check My Donations for updates.`);
      setTimeout(() => setClaimedToast(null), 4000);
    }
  };

  return (
    <div className="px-4 py-5 space-y-6">
      {/* Greeting & Hero */}
      <section className="space-y-3">
        <p className="text-sm font-medium text-[#6B655E]">
          {user ? `Hello, ${user.name.split(' ')[0]}` : 'Welcome to FoodBridge'}
          {user?.organization ? ` • ${user.organization}` : ''}
        </p>

        <h1 className="text-2xl font-bold text-[#1E1E1E] leading-tight tracking-tight">
          Reduce Food Waste. Feed a Better Tomorrow.
        </h1>

        <p className="text-sm text-[#4A453F] leading-relaxed">
          Connect surplus edible food from local kitchens, bakeries, and homes
          with nearby NGOs and community shelters before it goes to waste.
        </p>

        <div className="pt-1 flex gap-3 max-w-md">
          <Link
            to="/donate"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#A91D24] hover:bg-[#8E171D] active:scale-[0.99] text-white font-semibold text-sm py-3.5 px-5 rounded-2xl shadow-sm transition-all"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Donate Food</span>
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#EFE9DF] text-[#1E1E1E] font-semibold text-sm py-3.5 px-4 rounded-2xl border border-[#E5DEC9] transition-colors"
          >
            <span>Explore</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Category Quick Chips */}
      <section className="flex gap-2 overflow-x-auto pb-1">
        {[
          'Cooked Meals',
          'Bakery & Bread',
          'Fresh Produce',
          'Dairy & Beverages',
          'Packaged Goods',
        ].map((cat) => (
          <Link
            key={cat}
            to={`/explore?category=${encodeURIComponent(cat)}`}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5DEC9] text-xs font-medium text-[#4A453F] hover:border-[#A91D24] hover:text-[#A91D24] whitespace-nowrap transition-colors"
          >
            {cat}
          </Link>
        ))}
      </section>

      {claimedToast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-3.5 flex items-start gap-2.5 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <span>{claimedToast}</span>
        </div>
      )}

      {/* Nearby Donations */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1E1E1E]">Nearby Donations</h2>
          <Link
            to="/explore"
            className="text-xs font-semibold text-[#A91D24] hover:underline flex items-center gap-1"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {nearbyAvailable.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAE3D7] p-6 text-center space-y-2">
            <p className="text-sm font-medium text-[#1E1E1E]">
              No available donations nearby right now.
            </p>
            <p className="text-xs text-[#6B655E]">
              Check back soon or post surplus food to help your community.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyAvailable.map((donation) => (
              <DonationCard
                key={donation.id}
                donation={donation}
                onClaim={handleClaim}
              />
            ))}
          </div>
        )}
      </section>

      {/* Small Community Impact Section */}
      <section className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-[#A91D24]" />
          <h2 className="text-sm font-bold text-[#1E1E1E]">
            Community Impact
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF]">
            <div className="flex items-center gap-1.5 text-[#6B655E] text-xs">
              <Utensils className="w-3.5 h-3.5 text-[#A91D24]" />
              <span>Food Listed</span>
            </div>
            <p className="text-xl font-bold text-[#1E1E1E] mt-1">
              {totalServingsShared}+
            </p>
            <p className="text-[11px] text-[#6B655E]">portions & items</p>
          </div>
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF]">
            <div className="flex items-center gap-1.5 text-[#6B655E] text-xs">
              <Users className="w-3.5 h-3.5 text-[#A91D24]" />
              <span>Active Listings</span>
            </div>
            <p className="text-xl font-bold text-[#1E1E1E] mt-1">
              {donations.filter((d) => d.status === 'Available').length}
            </p>
            <p className="text-[11px] text-[#6B655E]">ready for pickup</p>
          </div>
        </div>
      </section>

      {/* How FoodBridge Works */}
      <section className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#1E1E1E]">
          How FoodBridge Works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF] space-y-1">
            <p className="font-bold text-[#A91D24]">1. Post Surplus</p>
            <p className="text-[#4A453F]">
              Kitchens, bakeries, and hosts list untouched food with pickup
              deadlines and FSSAI safety checks.
            </p>
          </div>
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF] space-y-1">
            <p className="font-bold text-[#A91D24]">2. Claim & Dispatch</p>
            <p className="text-[#4A453F]">
              Verified NGOs claim food for self-pickup or request a community
              volunteer rider.
            </p>
          </div>
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF] space-y-1">
            <p className="font-bold text-[#A91D24]">3. Safe Handover</p>
            <p className="text-[#4A453F]">
              A 4-digit handover PIN confirms collection and tracks community
              impact.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
