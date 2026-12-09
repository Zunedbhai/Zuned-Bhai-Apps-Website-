import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FolderKanban,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import {
  APP_CATEGORIES,
  AndroidAppRecord,
  AppCategory,
} from '../data/appsDatabase';

interface AppsMarketplaceProps {
  apps: AndroidAppRecord[];
  selectedCategory: 'All' | AppCategory;
  onSelectCategory: (category: 'All' | AppCategory) => void;
  onViewDetails: (app: AndroidAppRecord) => void;
  onDownloadClick: (app: AndroidAppRecord) => void;
}

export function AppsMarketplace({
  apps,
  selectedCategory,
  onSelectCategory,
  onViewDetails,
  onDownloadClick,
}: AppsMarketplaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  const filteredApps = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesCategory =
        selectedCategory === 'All' || app.category === selectedCategory;
      if (!matchesCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      const inName = app.name.toLowerCase().includes(query);
      const inShort = app.shortDescription.toLowerCase().includes(query);
      const inFull = app.fullDescription.toLowerCase().includes(query);
      const inCategory = app.category.toLowerCase().includes(query);
      const inFeatures = (app.features ?? []).some((f) =>
        f.title.toLowerCase().includes(query)
      );
      return inName || inShort || inFull || inCategory || inFeatures;
    });
  }, [apps, searchQuery, selectedCategory]);

  const availableApps = useMemo(
    () => filteredApps.filter((app) => app.status === 'Available'),
    [filteredApps]
  );

  const comingSoonApps = useMemo(
    () => filteredApps.filter((app) => app.status === 'Coming Soon'),
    [filteredApps]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of APP_CATEGORIES) {
      counts[cat.name] = apps.filter((a) => a.category === cat.name).length;
    }
    return counts;
  }, [apps]);

  const handleCategoryCardClick = (catName: AppCategory) => {
    onSelectCategory(catName);
    const section = document.getElementById('our-apps');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const renderAppCard = (app: AndroidAppRecord) => {
    const hasIcon = Boolean(app.icon && app.icon.trim().length > 0);
    const hasIconError = Boolean(failedIcons[app.id]) || !hasIcon;
    const isAvailable = app.status === 'Available';
    const hasApkUrl = Boolean(app.apkUrl && app.apkUrl.trim().length > 0);
    const displayVersion = app.version?.trim() ? `v${app.version}` : 'Version pending';
    const displaySize = app.appSize?.trim() ? app.appSize : null;
    const displayShortDesc =
      app.shortDescription?.trim() || 'No short description provided yet.';

    return (
      <article
        key={app.id}
        onClick={() => onViewDetails(app)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onViewDetails(app);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`View details for ${app.name}`}
        className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-[#111315] p-3.5 transition-all duration-200 hover:-translate-y-1 hover:border-[#16C9B7]/45 hover:shadow-[0_16px_40px_rgba(13,130,114,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:p-6"
      >
        <div>
          {/* Top Row: App Icon + Title + Unboxed Metadata */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#050505] sm:h-16 sm:w-16">
              {!hasIconError ? (
                <img
                  src={app.icon}
                  alt={`${app.name} app icon`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedIcons((prev) => ({ ...prev, [app.id]: true }))
                  }
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0D8272] to-[#050505] text-lg font-black text-white">
                  {app.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 text-base font-bold leading-snug text-white transition-colors group-hover:text-[#16C9B7] sm:text-xl">
                {app.name}
              </h3>

              {/* Clean unboxed metadata row */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A0A0A0]">
                <span className="font-medium text-[#16C9B7]">{app.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{displayVersion}</span>
                {displaySize && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{displaySize}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className={isAvailable ? 'text-white' : 'text-[#F59E0B]'}>
                  {app.status}
                </span>
              </div>
            </div>
          </div>

          {/* Short Description */}
          <p className="mt-3.5 line-clamp-3 text-xs leading-relaxed text-[#A0A0A0] sm:mt-4 sm:text-sm">
            {displayShortDesc}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-col gap-2 border-t border-white/8 pt-4 sm:mt-6 sm:flex-row sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onViewDetails(app);
            }}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#050505] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#16C9B7]/60 hover:text-[#16C9B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:min-h-[42px] sm:px-4 sm:text-sm"
          >
            <Eye className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="whitespace-nowrap">View Details</span>
          </button>

          {isAvailable && hasApkUrl ? (
            <a
              href={app.apkUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              onClick={(event) => event.stopPropagation()}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0D8272] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:min-h-[42px] sm:px-4 sm:text-sm"
            >
              <Download className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="whitespace-nowrap">Download APK</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ) : (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDownloadClick(app);
              }}
              disabled={!isAvailable}
              className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:min-h-[42px] sm:px-4 sm:text-sm ${
                isAvailable
                  ? 'bg-[#0D8272] text-white hover:bg-[#16C9B7] hover:text-[#050505]'
                  : 'cursor-not-allowed border border-white/10 bg-white/5 text-[#A0A0A0]'
              }`}
            >
              <Download className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="whitespace-nowrap">
                {isAvailable ? 'Download APK' : 'Coming Soon'}
              </span>
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <>
      {/* Categories Overview Section */}
      <section
        id="categories"
        className="border-b border-white/8 bg-[#050505] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#F59E0B] uppercase">
                App Ecosystem
              </p>
              <h2 className="section-display-heading mt-2 text-3xl text-white sm:text-4xl lg:text-5xl">
                Built for Every Android Category
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
              Select any category below to filter the marketplace. New apps added to the
              centralized database appear automatically.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
            {APP_CATEGORIES.map((category) => {
              const count = categoryCounts[category.name] || 0;
              const isSelected = selectedCategory === category.name;
              return (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => handleCategoryCardClick(category.name)}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:p-5 ${
                    isSelected
                      ? 'border-[#16C9B7] bg-[#0D8272]/15 shadow-[0_0_24px_rgba(22,201,183,0.14)]'
                      : 'border-white/10 bg-[#111315] hover:border-[#16C9B7]/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <FolderKanban
                      className={`h-5 w-5 shrink-0 ${
                        isSelected ? 'text-[#16C9B7]' : 'text-[#0D8272] group-hover:text-[#16C9B7]'
                      }`}
                    />
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A0A0A0] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </div>

                  <div className="mt-4">
                    <h3 className="text-sm font-bold text-white sm:text-base">
                      {category.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#A0A0A0]">
                      {category.summary}
                    </p>
                  </div>

                  <p className="mt-3 text-xs font-medium text-[#16C9B7] tabular-nums">
                    {count} {count === 1 ? 'App' : 'Apps'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Apps Marketplace Section */}
      <section
        id="our-apps"
        className="border-b border-white/8 bg-[#050505] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#16C9B7] uppercase">
                Android App Marketplace
              </p>
              <h2 className="section-display-heading mt-2 text-3xl text-white sm:text-4xl lg:text-5xl">
                Our Apps
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
                Browse official Android applications developed under Zuned Bhai Apps. Click
                any card to inspect full features, release notes, app size, and APK
                details.
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full lg:max-w-sm">
              <label htmlFor="app-search-input" className="sr-only">
                Search applications
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A0A0A0]" />
                <input
                  id="app-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search apps, features, categories..."
                  className="h-12 w-full rounded-xl border border-white/12 bg-[#111315] pr-10 pl-11 text-sm text-white placeholder-[#A0A0A0] transition-colors focus:border-[#16C9B7] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-3 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#A0A0A0] hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div
            role="tablist"
            aria-label="Filter applications by category"
            className="mt-8 flex items-center gap-2 overflow-x-auto pb-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => onSelectCategory('All')}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#0D8272] text-white'
                  : 'border border-white/10 bg-[#111315] text-[#A0A0A0] hover:border-white/25 hover:text-white'
              }`}
            >
              All Apps ({apps.length})
            </button>

            {APP_CATEGORIES.map((category) => {
              const count = categoryCounts[category.name] || 0;
              const isSelected = selectedCategory === category.name;
              return (
                <button
                  key={category.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(category.name)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#0D8272] text-white'
                      : 'border border-white/10 bg-[#111315] text-[#A0A0A0] hover:border-white/25 hover:text-white'
                  }`}
                >
                  {category.name}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>

          {/* Available Applications Block */}
          <div className="mt-10">
            <div className="mb-5 flex items-center justify-between border-b border-white/8 pb-3">
              <h3 className="text-xl font-bold text-white sm:text-2xl">
                Available Applications
              </h3>
              <span className="text-sm text-[#A0A0A0] tabular-nums">
                {availableApps.length} {availableApps.length === 1 ? 'App' : 'Apps'}
              </span>
            </div>

            {availableApps.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
                {availableApps.map(renderAppCard)}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#111315] p-8 text-center">
                <Smartphone className="mx-auto h-9 w-9 text-[#16C9B7]" />
                <p className="mt-3 text-lg font-bold text-white">
                  No matching applications found
                </p>
                <p className="mt-1 text-sm text-[#A0A0A0]">
                  {searchQuery
                    ? `No available apps matched "${searchQuery}". Try clearing your search or switching categories.`
                    : `No available apps are listed under "${selectedCategory}" yet.`}
                </p>
                {(searchQuery || selectedCategory !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      onSelectCategory('All');
                    }}
                    className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0D8272] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505]"
                  >
                    Show All Apps
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Coming Soon Applications Block */}
          <div className="mt-14">
            <div className="mb-5 flex items-center justify-between border-b border-white/8 pb-3">
              <h3 className="text-xl font-bold text-white sm:text-2xl">Coming Soon</h3>
              <span className="text-sm text-[#A0A0A0] tabular-nums">
                {comingSoonApps.length} Upcoming
              </span>
            </div>

            {comingSoonApps.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
                {comingSoonApps.map(renderAppCard)}
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-6 rounded-2xl border border-dashed border-white/15 bg-[#111315]/70 p-6 sm:flex-row sm:items-center sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B]">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white">
                      More Android Apps in Active Development
                    </h4>
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#A0A0A0]">
                      Zuned Bhai Apps is an expanding multi-app studio. Future Utility,
                      Android Tools, Gaming, Productivity, and Entertainment apps added to
                      the catalog will appear automatically in this Coming Soon showcase.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
