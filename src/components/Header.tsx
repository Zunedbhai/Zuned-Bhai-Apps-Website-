import { useEffect, useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

export type NavDestination =
  | 'home'
  | 'our-apps'
  | 'categories'
  | 'features'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'admin';

interface HeaderProps {
  onNavigate: (destination: NavDestination) => void;
  activeDestination: string;
}

const NAV_ITEMS: { id: NavDestination; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'our-apps', label: 'Our Apps' },
  { id: 'categories', label: 'Categories' },
  { id: 'features', label: 'Features' },
  { id: 'faq', label: 'FAQ' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'contact', label: 'Contact Us' },
];

export function Header({ onNavigate, activeDestination }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLinkClick = (destination: NavDestination) => {
    setMobileMenuOpen(false);
    onNavigate(destination);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#050505]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[74px] sm:px-6 lg:px-8">
        {/* Left: Official Logo + Two-Line Brand Name */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="group flex shrink-0 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16C9B7]"
          aria-label="Zuned Bhai Apps Home"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-black shadow-[0_0_20px_rgba(22,201,183,0.14)] transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12">
            {!logoFailed ? (
              <img
                src={SITE_CONFIG.logoPath}
                alt="Zuned Bhai Apps Official Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0D8272] to-[#111315] text-base font-black text-white">
                ZB
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center leading-none">
            <span className="whitespace-nowrap text-[19px] font-extrabold tracking-[-0.03em] text-white transition-colors duration-200 group-hover:text-[#16C9B7] sm:text-[22px]">
              {SITE_CONFIG.brandFirstLine}
            </span>
            <span className="mt-0.5 whitespace-nowrap text-xs font-medium tracking-[0.14em] text-[#16C9B7] sm:text-[13px]">
              {SITE_CONFIG.brandSecondLine}
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeDestination === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1.5 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16C9B7] xl:text-sm ${
                  isActive
                    ? 'text-[#16C9B7]'
                    : 'text-[#A0A0A0] hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#16C9B7] transition-transform duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] ${
              activeDestination === 'admin'
                ? 'border-[#16C9B7] bg-[#0D8272]/20 text-[#16C9B7]'
                : 'border-white/15 bg-[#111315] text-white hover:border-[#16C9B7]/60 hover:text-[#16C9B7]'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Admin</span>
          </button>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#111315] text-white transition-colors hover:border-[#16C9B7]/50 hover:text-[#16C9B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] lg:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-white/10 bg-[#050505]/98 px-4 py-4 lg:hidden"
        >
          <div className="mb-3 flex items-center gap-3 border-b border-white/8 px-2 pb-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-black">
              {!logoFailed ? (
                <img
                  src={SITE_CONFIG.logoPath}
                  alt="Zuned Bhai Apps Official Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0D8272] to-[#111315] text-sm font-black text-white">
                  ZB
                </div>
              )}
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-base font-extrabold tracking-[-0.02em] text-white">
                {SITE_CONFIG.brandFirstLine}
              </span>
              <span className="mt-0.5 text-xs font-medium tracking-[0.14em] text-[#16C9B7]">
                {SITE_CONFIG.brandSecondLine}
              </span>
            </div>
          </div>

          <nav aria-label="Mobile Navigation" className="grid grid-cols-1 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeDestination === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0D8272]/20 text-[#16C9B7]'
                      : 'text-[#E5E5E5] hover:bg-[#111315] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={`mt-1 flex min-h-[44px] w-full items-center gap-2 rounded-xl border px-4 py-2.5 text-left text-base font-medium transition-colors ${
                activeDestination === 'admin'
                  ? 'border-[#16C9B7] bg-[#0D8272]/20 text-[#16C9B7]'
                  : 'border-white/12 bg-[#111315] text-white hover:border-[#16C9B7]/50'
              }`}
            >
              <Lock className="h-4 w-4 text-[#16C9B7]" />
              <span>Admin Dashboard</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
