import React from 'react';
import {
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useFoodBridge } from '../context/FoodBridgeContext';
import type { UserRole } from '../types/foodbridge';

const ROLES: { role: UserRole; title: string; subtitle: string }[] = [
  {
    role: 'donor',
    title: 'Donor',
    subtitle: 'Restaurants, bakeries & individuals sharing surplus food',
  },
  {
    role: 'receiver',
    title: 'Receiver (NGO)',
    subtitle: 'Shelters & organizations claiming food donations',
  },
  {
    role: 'volunteer',
    title: 'Volunteer',
    subtitle: 'Community helpers assisting with pickup & delivery',
  },
];

export const ProfilePage: React.FC = () => {
  const { user, donations, loginAsRole, logout, resetDemoData } =
    useFoodBridge();

  if (!user) {
    return (
      <div className="px-4 py-8 space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-[#1E1E1E]">
            Sign in to FoodBridge
          </h1>
          <p className="text-sm text-[#6B655E]">
            Choose a demo role to explore the platform.
          </p>
        </div>

        <div className="space-y-3">
          {ROLES.map((item) => (
            <button
              key={item.role}
              type="button"
              onClick={() => loginAsRole(item.role)}
              className="w-full text-left bg-white hover:bg-[#FAF7F2] border border-[#EAE3D7] rounded-2xl p-4 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div>
                <p className="font-semibold text-sm text-[#1E1E1E]">
                  Continue as {item.title}
                </p>
                <p className="text-xs text-[#6B655E] mt-0.5">{item.subtitle}</p>
              </div>
              <UserCheck className="w-5 h-5 text-[#A91D24] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  const postedCount = donations.filter((d) => d.donorId === user.id).length;
  const claimedCount = donations.filter((d) => d.claimedById === user.id).length;
  const completedCount = donations.filter(
    (d) =>
      d.status === 'Completed' &&
      (d.donorId === user.id || d.claimedById === user.id)
  ).length;

  return (
    <div className="px-4 py-5 space-y-5 max-w-2xl mx-auto">
      {/* User Header Card */}
      <div className="bg-white rounded-2xl border border-[#EAE3D7] p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#A91D24] text-white font-bold text-lg flex items-center justify-center shrink-0">
          {user.avatarInitials}
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-[#1E1E1E] truncate">
            {user.name}
          </h1>
          {user.organization && (
            <p className="text-xs font-medium text-[#4A453F] truncate">
              {user.organization}
            </p>
          )}
          <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FAF7F2] border border-[#E5DEC9] text-[#A91D24] capitalize">
            <ShieldCheck className="w-3.5 h-3.5" />
            {user.role}
          </span>
        </div>
      </div>

      {/* Contact Details */}
      <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#1E1E1E]">Contact Details</h2>
        <div className="space-y-2.5 text-sm text-[#4A453F]">
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#A91D24]" />
            <span>{user.email}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#A91D24]" />
            <span>{user.phone}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#A91D24]" />
            <span>{user.area}</span>
          </div>
        </div>
      </div>

      {/* Donation Statistics */}
      <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#1E1E1E]">
          Donation Statistics
        </h2>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF]">
            <p className="text-lg font-bold text-[#1E1E1E]">{postedCount}</p>
            <p className="text-[11px] text-[#6B655E]">Posted</p>
          </div>
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF]">
            <p className="text-lg font-bold text-[#1E1E1E]">{claimedCount}</p>
            <p className="text-[11px] text-[#6B655E]">Claimed</p>
          </div>
          <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EFE9DF]">
            <p className="text-lg font-bold text-[#1E1E1E]">
              {completedCount}
            </p>
            <p className="text-[11px] text-[#6B655E]">Completed</p>
          </div>
        </div>
      </div>

      {/* Demo Role Switcher */}
      <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#1E1E1E]">
          Switch Demo Role
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.role}
              type="button"
              onClick={() => loginAsRole(r.role)}
              className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                user.role === r.role
                  ? 'bg-[#A91D24] text-white border-[#A91D24]'
                  : 'bg-[#FAF7F2] text-[#1E1E1E] border-[#E5DEC9] hover:bg-[#EFE9DF]'
              }`}
            >
              {r.role.charAt(0).toUpperCase() + r.role.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full flex items-center justify-center gap-2 bg-white hover:bg-[#EFE9DF] text-[#1E1E1E] font-semibold text-sm py-3 rounded-2xl border border-[#E5DEC9] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reset Demo Data</span>
        </button>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 bg-white hover:bg-red-50 text-[#A91D24] font-semibold text-sm py-3 rounded-2xl border border-[#EAE3D7] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 text-xs text-[#6B655E] space-y-1">
        <p className="font-semibold text-[#1E1E1E]">
          About FoodBridge (Prototype)
        </p>
        <p>
          Designed for community surplus food redistribution in India, aligned
          with FSSAI Save Food Share Food hygiene practices. Data is stored
          locally in your browser for demonstration.
        </p>
      </div>
    </div>
  );
};
