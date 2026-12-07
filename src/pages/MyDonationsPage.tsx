import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, PlusCircle } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useFoodBridge } from '../context/FoodBridgeContext';
import type { DonationStatus } from '../types/foodbridge';
import { formatDateTime } from '../utils/dateFormat';

const NEXT_STATUS: Partial<Record<DonationStatus, { label: string; next: DonationStatus }>> = {
  Requested: { label: 'Accept Request', next: 'Accepted' },
  Accepted: { label: 'Mark Collected', next: 'Collected' },
  'Volunteer Assigned': { label: 'Mark Collected', next: 'Collected' },
  Collected: { label: 'Mark Completed', next: 'Completed' },
};

export const MyDonationsPage: React.FC = () => {
  const { user, donations, updateDonationStatus } = useFoodBridge();
  const [activeTab, setActiveTab] = useState<'all' | 'posted' | 'claimed'>('all');

  const myPosted = donations.filter((d) => user && d.donorId === user.id);
  const myClaimed = donations.filter((d) => user && d.claimedById === user.id);

  const displayed =
    activeTab === 'posted'
      ? myPosted
      : activeTab === 'claimed'
      ? myClaimed
      : donations.filter(
          (d) =>
            (user && (d.donorId === user.id || d.claimedById === user.id)) ||
            d.status !== 'Available'
        );

  return (
    <div className="px-4 py-5 space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1E1E1E]">My Donations</h1>
          <p className="text-xs text-[#6B655E]">
            Track your posted & claimed food pickups
          </p>
        </div>
        <Link
          to="/donate"
          className="inline-flex items-center gap-1.5 bg-[#A91D24] text-white text-xs font-semibold px-3 py-2 rounded-xl"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>New</span>
        </Link>
      </div>

      {/* Status Guide */}
      <div className="bg-white rounded-2xl border border-[#EAE3D7] p-3.5 text-[11px] text-[#6B655E] flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold text-[#1E1E1E]">Workflow:</span>
        <span>Available → Requested → Accepted / Volunteer Assigned → Collected → Completed</span>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-white p-1 rounded-2xl border border-[#E5DEC9]">
        {[
          { key: 'all', label: 'All Activity' },
          { key: 'posted', label: 'Posted' },
          { key: 'claimed', label: 'Claimed' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as 'all' | 'posted' | 'claimed')}
            className={`py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-[#A91D24] text-white'
                : 'text-[#6B655E] hover:text-[#1E1E1E]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-8 text-center space-y-2.5">
          <p className="text-sm font-semibold text-[#1E1E1E]">
            No donations in this view yet
          </p>
          <p className="text-xs text-[#6B655E]">
            Post surplus food or claim an available listing from Explore.
          </p>
          <div className="pt-1 flex justify-center gap-2">
            <Link
              to="/donate"
              className="px-4 py-2 rounded-xl bg-[#A91D24] text-white text-xs font-semibold"
            >
              Donate Food
            </Link>
            <Link
              to="/explore"
              className="px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-[#1E1E1E] text-xs font-semibold"
            >
              Explore
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((item) => {
            const action = NEXT_STATUS[item.status];
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3 shadow-2xs"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={item.imageUrl}
                    alt={item.foodName}
                    className="w-16 h-16 rounded-xl object-cover bg-[#EFE9DF] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/donations/${item.id}`}
                        className="font-semibold text-sm text-[#1E1E1E] truncate hover:text-[#A91D24]"
                      >
                        {item.foodName}
                      </Link>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-xs text-[#6B655E] mt-0.5">
                      {item.quantity} {item.unit} • {item.donorName}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#6B655E]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#A91D24]" />
                        {item.locationName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#A91D24]" />
                        {formatDateTime(item.pickupDeadline)}
                      </span>
                    </div>
                  </div>
                </div>

                {action ? (
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateDonationStatus(item.id, action.next)}
                      className="flex-1 bg-[#1E1E1E] hover:bg-[#333] text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition-colors cursor-pointer"
                    >
                      {action.label}
                    </button>
                    <Link
                      to={`/donations/${item.id}`}
                      className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-xs font-semibold text-[#1E1E1E]"
                    >
                      Details
                    </Link>
                  </div>
                ) : item.status === 'Completed' ? (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium pt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Handover completed</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
