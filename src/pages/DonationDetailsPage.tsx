import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  Clock,
  KeyRound,
  MapPin,
  Navigation,
  Package,
  Phone,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useFoodBridge } from '../context/FoodBridgeContext';
import { FALLBACK_FOOD_IMAGE } from '../data/mockData';
import type { PickupMode } from '../types/foodbridge';
import { formatDateTime } from '../utils/dateFormat';

export const DonationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    user,
    donations,
    claimDonation,
    assignVolunteer,
    updateDonationStatus,
  } = useFoodBridge();

  const [pickupMode, setPickupMode] = useState<PickupMode>('self');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const donation = donations.find((d) => d.id === id);

  if (!donation) {
    return (
      <div className="px-4 py-10 text-center space-y-3">
        <p className="text-base font-semibold text-[#1E1E1E]">
          Donation not found
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#A91D24] text-white text-sm font-semibold"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const directionsUrl = `https://www.openstreetmap.org/directions?to=${donation.lat},${donation.lng}`;
  const canVolunteerClaim =
    user?.role === 'volunteer' &&
    donation.pickupMode === 'volunteer' &&
    (donation.status === 'Requested' || donation.status === 'Accepted');

  const handleMarkCollected = () => {
    if (donation.handoverPin && pinInput.trim() !== donation.handoverPin) {
      setPinError('Incorrect 4-digit Handover PIN. Please check with the receiver/volunteer.');
      return;
    }
    setPinError(null);
    updateDonationStatus(donation.id, 'Collected');
  };

  return (
    <div className="pb-6 max-w-3xl mx-auto md:pt-4">
      {/* Hero Image */}
      <div className="relative md:rounded-2xl md:overflow-hidden">
        <img
          src={donation.imageUrl}
          alt={donation.foodName}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_FOOD_IMAGE;
          }}
          className="w-full h-60 object-cover bg-[#EFE9DF]"
        />
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-white/95 backdrop-blur-xs border border-[#EAE3D7] flex items-center justify-center text-[#1E1E1E] shadow-xs cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="absolute bottom-3 left-4">
          <StatusBadge status={donation.status} />
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        <div>
          <span className="text-xs font-semibold text-[#A91D24] uppercase tracking-wide">
            {donation.category}
          </span>
          <h1 className="text-2xl font-bold text-[#1E1E1E] mt-0.5 leading-snug">
            {donation.foodName}
          </h1>
          {donation.dietaryTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {donation.dietaryTags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-white border border-[#E5DEC9] text-[#4A453F]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Key Details Card */}
        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2.5">
              <Package className="w-4 h-4 text-[#A91D24] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#6B655E]">Quantity</p>
                <p className="font-semibold text-[#1E1E1E]">
                  {donation.quantity} {donation.unit}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#A91D24] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#6B655E]">Pickup Deadline</p>
                <p className="font-semibold text-[#1E1E1E]">
                  {formatDateTime(donation.pickupDeadline)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CalendarClock className="w-4 h-4 text-[#A91D24] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#6B655E]">Prepared</p>
                <p className="font-semibold text-[#1E1E1E]">
                  {formatDateTime(donation.preparedAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#6B655E]">Freshness</p>
                <p className="font-semibold text-[#1E1E1E]">
                  {donation.freshnessNote}
                </p>
              </div>
            </div>
          </div>

          <hr className="border-[#EFE9DF]" />

          <p className="text-sm text-[#4A453F] leading-relaxed">
            {donation.description}
          </p>
        </div>

        {/* Location & Donor Info */}
        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#1E1E1E]">
            Donor & Pickup Location
          </h2>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-start gap-2.5">
              <Store className="w-4 h-4 text-[#A91D24] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#1E1E1E]">
                  {donation.donorName}
                </p>
                <p className="text-xs text-[#6B655E]">{donation.donorType}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#A91D24] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#1E1E1E]">
                  {donation.locationName} ({donation.distanceKm} km away)
                </p>
                <p className="text-xs text-[#6B655E]">{donation.address}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`tel:${donation.contactPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-xs font-semibold text-[#1E1E1E] hover:bg-[#EFE9DF]"
              >
                <Phone className="w-3.5 h-3.5 text-[#A91D24]" />
                <span>Call {donation.contactPhone}</span>
              </a>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] text-xs font-semibold text-[#1E1E1E] hover:bg-[#EFE9DF]"
              >
                <Navigation className="w-3.5 h-3.5 text-[#A91D24]" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-1">
          {donation.status === 'Available' ? (
            <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
              <p className="text-xs font-semibold text-[#1E1E1E]">
                Choose Pickup Method
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPickupMode('self')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                    pickupMode === 'self'
                      ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                      : 'bg-[#FAF7F2] text-[#4A453F] border-[#E5DEC9]'
                  }`}
                >
                  Self-Pickup (NGO)
                </button>
                <button
                  type="button"
                  onClick={() => setPickupMode('volunteer')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                    pickupMode === 'volunteer'
                      ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                      : 'bg-[#FAF7F2] text-[#4A453F] border-[#E5DEC9]'
                  }`}
                >
                  Request Volunteer
                </button>
              </div>
              <button
                type="button"
                onClick={() => claimDonation(donation.id, pickupMode)}
                className="w-full bg-[#A91D24] hover:bg-[#8E171D] active:scale-[0.99] text-white font-semibold text-sm py-3.5 rounded-2xl shadow-sm transition-all cursor-pointer"
              >
                Claim Donation
              </button>
            </div>
          ) : donation.status === 'Expired' ? (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 text-xs font-medium">
              This listing has passed its pickup deadline and is no longer
              available for claiming.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#6B655E]">
                  Status:{' '}
                  <strong className="text-[#1E1E1E]">{donation.status}</strong>
                  {donation.claimedByName
                    ? ` • Claimed by ${donation.claimedByName}`
                    : ''}
                  {donation.volunteerName
                    ? ` • Volunteer: ${donation.volunteerName}`
                    : ''}
                </p>
                {donation.handoverPin && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E5DEC9] text-xs font-bold text-[#1E1E1E]">
                    <KeyRound className="w-3.5 h-3.5 text-[#A91D24]" />
                    PIN: {donation.handoverPin}
                  </span>
                )}
              </div>

              {canVolunteerClaim && (
                <button
                  type="button"
                  onClick={() => assignVolunteer(donation.id)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#A91D24] text-white text-sm font-semibold py-2.5 rounded-xl cursor-pointer"
                >
                  <Truck className="w-4 h-4" />
                  <span>Accept Volunteer Delivery Shift</span>
                </button>
              )}

              {donation.status === 'Requested' && (
                <button
                  type="button"
                  onClick={() => updateDonationStatus(donation.id, 'Accepted')}
                  className="w-full bg-[#1E1E1E] text-white text-sm font-semibold py-2.5 rounded-xl cursor-pointer"
                >
                  Confirm Handover (Accept)
                </button>
              )}

              {(donation.status === 'Accepted' ||
                donation.status === 'Volunteer Assigned') && (
                <div className="space-y-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter 4-digit Handover PIN"
                    className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3 py-2 text-sm"
                  />
                  {pinError && (
                    <p className="text-xs text-red-700 font-medium">{pinError}</p>
                  )}
                  <button
                    type="button"
                    onClick={handleMarkCollected}
                    className="w-full bg-[#1E1E1E] text-white text-sm font-semibold py-2.5 rounded-xl cursor-pointer"
                  >
                    Verify PIN & Mark Collected
                  </button>
                </div>
              )}

              {donation.status === 'Collected' && (
                <button
                  type="button"
                  onClick={() => updateDonationStatus(donation.id, 'Completed')}
                  className="w-full bg-emerald-700 text-white text-sm font-semibold py-2.5 rounded-xl cursor-pointer"
                >
                  Mark as Completed
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
