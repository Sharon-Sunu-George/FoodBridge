import React from 'react';
import type { DonationStatus } from '../types/foodbridge';

const STATUS_STYLES: Record<DonationStatus, string> = {
  Available: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Requested: 'bg-amber-50 text-amber-800 border-amber-200',
  Accepted: 'bg-sky-50 text-sky-800 border-sky-200',
  'Volunteer Assigned': 'bg-purple-50 text-purple-800 border-purple-200',
  Collected: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Completed: 'bg-stone-100 text-stone-700 border-stone-200',
  Expired: 'bg-red-50 text-red-700 border-red-200',
};

export const StatusBadge: React.FC<{ status: DonationStatus }> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
};
