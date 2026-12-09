import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  HardDrive,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { AndroidAppRecord } from '../data/appsDatabase';

interface AppDetailsViewProps {
  app: AndroidAppRecord;
  onBack: () => void;
  onDownloadClick: (app: AndroidAppRecord) => void;
}

export function AppDetailsView({
  app,
  onBack,
  onDownloadClick,
}: AppDetailsViewProps) {
  const [iconError, setIconError] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    caption: string;
  } | null>(null);

  const isAvailable = app.status === 'Available';
  const hasApkUrl = Boolean(app.apkUrl && app.apkUrl.trim().length > 0);
  const hasIcon = Boolean(app.icon && app.icon.trim().length > 0);

  const displayVersion = app.version?.trim() || 'Pending';
  const displaySize = app.appSize?.trim() || 'Not specified yet';
  const displayReleaseDate = app.releaseDate?.trim() || 'Pending';
  const displayAndroidMin = app.androidMinVersion?.trim() || 'Not specified';
  const displayDeveloper = app.developer?.name?.trim() || 'Zuned Bhai Apps';
  const displayShortDesc =
    app.shortDescription?.trim() || 'No short description provided yet.';
  const displayFullDesc =
    app.fullDescription?.trim() ||
    'Detailed description has not been added for this application yet.';
  const whatsNewItems = (app.whatsNew ?? []).filter((item) => item.trim().length > 0);
  const featuresList = app.features ?? [];

  return (
    <div className="bg-[#050505] py-10 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Back Navigation */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-[#111315] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#16C9B7]/60 hover:text-[#16C9B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Apps</span>
        </button>

        {/* App Overview Header Card */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#050505] shadow-[0_12px_36px_rgba(0,0,0,0.5)] sm:h-28 sm:w-28">
                {!iconError && hasIcon ? (
                  <img
                    src={app.icon}
                    alt={`${app.name} official icon`}
                    referrerPolicy="no-referrer"
                    onError={() => setIconError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0D8272] to-[#050505] text-2xl font-black text-white">
                    {app.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium sm:text-sm">
                  <span className="text-[#16C9B7]">{app.category}</span>
                  <span aria-hidden="true" className="text-[#A0A0A0]">
                    ·
                  </span>
                  <span className="text-[#A0A0A0] tabular-nums">
                    Version {displayVersion}
                  </span>
                  <span aria-hidden="true" className="text-[#A0A0A0]">
                    ·
                  </span>
                  <span className={isAvailable ? 'text-white' : 'text-[#F59E0B]'}>
                    {app.status}
                  </span>
                </div>

                <h1 className="section-display-heading mt-2 text-3xl text-white sm:text-5xl">
                  {app.name}
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
                  {displayShortDesc}
                </p>
              </div>
            </div>

            {/* Download Action Block */}
            <div className="flex shrink-0 flex-col gap-2.5 lg:items-end">
              {isAvailable && hasApkUrl ? (
                <a
                  href={app.apkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#0D8272] px-7 py-3.5 text-base font-medium text-white shadow-[0_0_28px_rgba(22,201,183,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#16C9B7] hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:w-auto"
                >
                  <Download className="h-5 w-5" />
                  <span>Download APK</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onDownloadClick(app)}
                  disabled={!isAvailable}
                  className={`inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-base font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:w-auto ${
                    isAvailable
                      ? 'bg-[#0D8272] text-white shadow-[0_0_28px_rgba(22,201,183,0.2)] hover:-translate-y-0.5 hover:bg-[#16C9B7] hover:text-[#050505]'
                      : 'cursor-not-allowed border border-white/12 bg-white/5 text-[#A0A0A0]'
                  }`}
                >
                  <Download className="h-5 w-5" />
                  <span>
                    {isAvailable ? 'Download APK (Pending Link)' : 'Coming Soon'}
                  </span>
                </button>
              )}
              <p className="text-xs text-[#A0A0A0]">
                {hasApkUrl
                  ? `${displaySize} · ${displayAndroidMin}`
                  : `APK link pending upload · ${displayAndroidMin}`}
              </p>
            </div>
          </div>

          {/* Technical Metadata Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/8 pt-6 sm:grid-cols-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#A0A0A0]">
                <Layers className="h-3.5 w-3.5 text-[#16C9B7]" />
                <span>Version</span>
              </p>
              <p className="mt-1 text-base font-bold text-white tabular-nums">
                {displayVersion}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#A0A0A0]">
                <HardDrive className="h-3.5 w-3.5 text-[#16C9B7]" />
                <span>App Size</span>
              </p>
              <p className="mt-1 text-base font-bold text-white tabular-nums">
                {displaySize}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#A0A0A0]">
                <Calendar className="h-3.5 w-3.5 text-[#16C9B7]" />
                <span>Release Date</span>
              </p>
              <p className="mt-1 text-base font-bold text-white tabular-nums">
                {displayReleaseDate}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#A0A0A0]">
                <UserCheck className="h-3.5 w-3.5 text-[#16C9B7]" />
                <span>Developer</span>
              </p>
              <p className="mt-1 text-base font-bold text-white">
                {displayDeveloper}
              </p>
            </div>
          </div>
        </section>

        {/* Full Description, What's New, Features & Screenshots */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: About, What's New, Features */}
          <div className="space-y-8 lg:col-span-7">
            <section className="rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-white">About {app.name}</h2>
              <p className="mt-4 text-base leading-relaxed text-[#A0A0A0]">
                {displayFullDesc}
              </p>
            </section>

            {/* What's New Section */}
            <section className="rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2.5 text-2xl font-bold text-white">
                  <Sparkles className="h-5 w-5 text-[#F59E0B]" />
                  <span>What&apos;s New</span>
                </h2>
                <span className="text-sm font-medium text-[#16C9B7] tabular-nums">
                  v{displayVersion}
                </span>
              </div>

              {whatsNewItems.length > 0 ? (
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
                  {whatsNewItems.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16C9B7]"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-[#A0A0A0]">
                  Release notes have not been added for this version yet.
                </p>
              )}
            </section>

            {/* Key Features */}
            <section className="rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-white">Key Features</h2>
                <span className="text-sm text-[#16C9B7] tabular-nums">
                  {featuresList.length} Features
                </span>
              </div>

              {featuresList.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {featuresList.map((feature) => (
                    <div
                      key={feature.title}
                      className="rounded-xl border border-white/8 bg-[#050505] p-4"
                    >
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16C9B7]" />
                        <h3 className="text-base font-bold text-white">
                          {feature.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">
                        {feature.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#A0A0A0]">
                  Detailed feature highlights have not been added yet.
                </p>
              )}
            </section>
          </div>

          {/* Right Column: Screenshots Gallery & Package Specifications */}
          <div className="space-y-8 lg:col-span-5">
            <section className="rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-white">Screenshots</h2>

              {app.screenshots.length > 0 ? (
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {app.screenshots.map((shot, index) => (
                    <button
                      key={`${shot.url}-${index}`}
                      type="button"
                      onClick={() => setLightboxImage(shot)}
                      className="group overflow-hidden rounded-xl border border-white/10 bg-[#050505] text-left focus-visible:outline-2 focus-visible:outline-[#16C9B7]"
                    >
                      <img
                        src={shot.url}
                        alt={shot.caption}
                        referrerPolicy="no-referrer"
                        className="aspect-[9/16] w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <p className="truncate px-3 py-2 text-xs text-[#A0A0A0]">
                        {shot.caption}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-[#050505] p-6 text-center">
                  <ImageIcon className="mx-auto h-9 w-9 text-[#16C9B7]" />
                  <p className="mt-3 text-base font-bold text-white">
                    Official Screenshots Pending
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A0A0A0]">
                    Actual in-app screenshots for {app.name} will be added here once the
                    final production build captures are uploaded. We never display fake or
                    fabricated screenshots.
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-white">Package Information</h2>
              <dl className="mt-5 divide-y divide-white/8 text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A0A0A0]">App Name</dt>
                  <dd className="font-medium text-white">{app.name}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A0A0A0]">Category</dt>
                  <dd className="font-medium text-[#16C9B7]">{app.category}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A0A0A0]">Version</dt>
                  <dd className="font-medium text-white tabular-nums">
                    {displayVersion}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A0A0A0]">App Size</dt>
                  <dd className="font-medium text-white tabular-nums">
                    {displaySize}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A0A0A0]">Minimum Android</dt>
                  <dd className="font-medium text-white">{displayAndroidMin}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A0A0A0]">Release Date</dt>
                  <dd className="font-medium text-white tabular-nums">
                    {displayReleaseDate}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A0A0A0]">Publisher</dt>
                  <dd className="font-medium text-white">{displayDeveloper}</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-white/8 bg-[#050505] p-3.5 text-xs leading-relaxed text-[#A0A0A0]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D8272]" />
                <span>
                  Always verify you are downloading APK files directly from the official
                  Zuned Bhai Apps website before installing on your Android device.
                </span>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Screenshot Lightbox */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#111315]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close screenshot preview"
              className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-black/70 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto object-contain"
            />
            <p className="p-4 text-center text-sm text-[#A0A0A0]">
              {lightboxImage.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
