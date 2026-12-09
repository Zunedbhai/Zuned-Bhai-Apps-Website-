import { useState } from 'react';
import { ArrowRight, Smartphone } from 'lucide-react';
import { APP_CATEGORIES, AndroidAppRecord } from '../data/appsDatabase';
import { SITE_CONFIG } from '../data/siteConfig';

interface HeroSectionProps {
  apps: AndroidAppRecord[];
  onExploreApps: () => void;
  onAboutUs: () => void;
}

export function HeroSection({ apps, onExploreApps, onAboutUs }: HeroSectionProps) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const availableCount = apps.filter((app) => app.status === 'Available').length;
  const totalCount = apps.length;

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/8 bg-[#050505] pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      {/* Subtle Ambient Teal & Gold Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#0D8272]/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/6 h-80 w-80 rounded-full bg-[#F59E0B]/8 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Primary Hero Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#16C9B7]" aria-hidden="true" />
              <p className="text-xs font-semibold tracking-[0.16em] text-[#16C9B7] sm:text-[13px]">
                OFFICIAL APP HUB • ZUNED BHAI APPS
              </p>
            </div>

            <h1 className="hero-display-heading max-w-2xl text-[46px] text-white sm:text-[56px] lg:text-[68px] xl:text-[78px]">
              Discover{' '}
              <span className="bg-gradient-to-r from-white via-[#16C9B7] to-[#F59E0B] bg-clip-text text-transparent">
                Amazing
              </span>{' '}
              Apps
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A0A0A0] sm:text-lg">
              Explore our collection of useful Android apps, games, rewards and digital
              experiences. Everything you need, all in one place.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreApps}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#0D8272] px-7 py-3.5 text-base font-medium text-white shadow-[0_0_28px_rgba(22,201,183,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#16C9B7] hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7]"
              >
                <span>Explore All Apps</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onAboutUs}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/15 bg-[#111315] px-7 py-3.5 text-base font-medium text-white transition-all duration-200 hover:border-[#16C9B7]/60 hover:bg-[#171A1D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7]"
              >
                About Us
              </button>
            </div>

            {/* Clean Unboxed Hub Metadata Line */}
            <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-6 text-sm text-[#A0A0A0]">
              <span className="font-medium text-white tabular-nums">
                {availableCount} {availableCount === 1 ? 'Live Release' : 'Live Releases'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {APP_CATEGORIES.length} Android Categories
              </span>
              <span aria-hidden="true">·</span>
              <span>Direct Official APK Hub</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{totalCount} Listed Catalog App</span>
            </div>
          </div>

          {/* Showcase Visual Column */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-white/10 bg-[#111315] shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:min-h-[340px]">
              {!heroImageFailed ? (
                <img
                  src={SITE_CONFIG.heroShowcaseImage}
                  alt="Zuned Bhai Apps Android showcase"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageFailed(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-[#0D8272]/25 via-[#111315] to-[#050505] p-8 text-center">
                  <Smartphone className="mb-4 h-12 w-12 text-[#16C9B7]" />
                  <p className="text-xl font-bold text-white">Zuned Bhai Apps Hub</p>
                  <p className="mt-2 text-sm text-[#A0A0A0]">
                    Multi-category Android marketplace
                  </p>
                </div>
              )}

              {/* Measured Scrim Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-xs font-medium tracking-[0.12em] text-[#F59E0B]">
                  ANDROID ECOSYSTEM
                </p>
                <p className="mt-1 text-lg font-bold text-white sm:text-xl">
                  Built for Everyday Android Users
                </p>
                <p className="mt-1 text-sm text-[#D4D4D4]">
                  One centralized home for current releases and upcoming studio apps.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
