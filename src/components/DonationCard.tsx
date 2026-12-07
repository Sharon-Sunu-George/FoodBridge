import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Package, Sparkles } from 'lucide-react';
import { FALLBACK_FOOD_IMAGE } from '../data/mockData';
import type { DonationItem } from '../types/foodbridge';
import { formatDateTime } from '../utils/dateFormat';
import { StatusBadge } from './StatusBadge';

interface DonationCardProps {
  donation: DonationItem;
  onClaim?: (id: string) => void;
  showClaimButton?: boolean;
}

export const DonationCard: React.FC<DonationCardProps> = ({
  donation,
  onClaim,
  showClaimButton = true,
}) => {
  const isAvailable = donation.status === 'Available';

  return (
    <article className="bg-white rounded-2xl border border-[#EAE3D7] shadow-xs overflow-hidden transition-shadow hover:shadow-sm">
      <Link to={`/donations/${donation.id}`} className="block relative">
        <img
          src={donation.imageUrl}
          alt={donation.foodName}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_FOOD_IMAGE;
          }}
          className="w-full h-44 object-cover bg-[#EFE9DF]"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <StatusBadge status={donation.status} />
        </div>
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs text-[#1E1E1E] text-xs font-medium px-2.5 py-1 rounded-full border border-[#EAE3D7] flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-[#A91D24]" />
          <span>{donation.distanceKm} km</span>
        </div>
      </Link>

      <div className="p-4 space-y-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/donations/${donation.id}`}
              className="font-semibold text-base text-[#1E1E1E] leading-snug hover:text-[#A91D24] transition-colors"
            >
              {donation.foodName}
            </Link>
          </div>
          <p className="text-xs text-[#6B655E] mt-0.5">
            {donation.donorName} • {donation.category}
          </p>
          {donation.dietaryTags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {donation.dietaryTags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E5DEC9] text-[#4A453F]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-[#4A453F]">
          <div className="flex items-center gap-1.5 bg-[#FAF7F2] px-2.5 py-1.5 rounded-lg">
            <Package className="w-3.5 h-3.5 text-[#A91D24] shrink-0" />
            <span className="truncate font-medium">
              {donation.quantity} {donation.unit}
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#FAF7F2] px-2.5 py-1.5 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-[#A91D24] shrink-0" />
            <span className="truncate">{formatDateTime(donation.pickupDeadline)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#6B655E]">
          <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span className="truncate">{donation.freshnessNote}</span>
        </div>

        <div className="pt-1 flex items-center gap-2">
          {showClaimButton && isAvailable && onClaim ? (
            <button
              type="button"
              onClick={() => onClaim(donation.id)}
              className="flex-1 bg-[#A91D24] hover:bg-[#8E171D] active:scale-[0.99] text-white text-sm font-semibold py-2.5 px-4 rounded-xl transition-all cursor-pointer"
            >
              Claim Donation
            </button>
          ) : (
            <Link
              to={`/donations/${donation.id}`}
              className="flex-1 text-center bg-[#FAF7F2] hover:bg-[#EFE9DF] text-[#1E1E1E] text-sm font-semibold py-2.5 px-4 rounded-xl border border-[#E5DEC9] transition-colors"
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};
