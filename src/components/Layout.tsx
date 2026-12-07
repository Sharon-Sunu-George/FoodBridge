import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Home, Compass, ClipboardList, User, HeartHandshake } from 'lucide-react';
import { useFoodBridge } from '../context/FoodBridgeContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/my-donations', label: 'My Donations', icon: ClipboardList },
  { to: '/profile', label: 'Profile', icon: User },
];

export const Layout: React.FC = () => {
  const { user } = useFoodBridge();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#EAE3D7] pt-safe">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#A91D24] text-white flex items-center justify-center shadow-xs">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-[#1E1E1E] block leading-none">
                FoodBridge
              </span>
              <span className="text-[11px] text-[#6B655E] font-medium">
                Community Food Sharing
              </span>
            </div>
          </NavLink>

          {/* Desktop Navigation */}
          <nav aria-label="Desktop" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const isActive =
                to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(to);

              return (
                <NavLink
                  key={to}
                  to={to}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm transition-colors ${
                    isActive
                      ? 'bg-[#A91D24]/10 text-[#A91D24] font-semibold'
                      : 'text-[#6B655E] hover:text-[#1E1E1E] hover:bg-[#EFE9DF]/60 font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              );
            })}
          </nav>

          {user && (
            <NavLink
              to="/profile"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5DEC9] text-xs font-medium text-[#1E1E1E] shadow-2xs shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-[#A91D24]" />
              <span className="capitalize">{user.role}</span>
            </NavLink>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto pb-24 md:pb-10 sm:px-2">
        <Outlet />
      </main>

      {/* Fixed Bottom Navigation (Mobile Only) */}
      <nav
        aria-label="Primary"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE3D7] px-2 pt-2 pb-safe"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const isActive =
              to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(to);

            return (
              <NavLink
                key={to}
                to={to}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  isActive
                    ? 'text-[#A91D24] font-semibold'
                    : 'text-[#6B655E] hover:text-[#1E1E1E]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-0.5 ${
                    isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'
                  }`}
                />
                <span className="text-[11px] leading-tight">{label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
