import { Download, ExternalLink, Info, ShieldAlert, X } from 'lucide-react';
import { AndroidAppRecord } from '../data/appsDatabase';

interface ApkDownloadModalProps {
  app: AndroidAppRecord | null;
  onClose: () => void;
  onViewDetails: (app: AndroidAppRecord) => void;
}

export function ApkDownloadModal({
  app,
  onClose,
  onViewDetails,
}: ApkDownloadModalProps) {
  if (!app) {
    return null;
  }

  const hasApkLink = Boolean(app.apkUrl && app.apkUrl.trim().length > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-white/12 bg-[#111315] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close download modal"
          className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#050505] text-[#A0A0A0] transition-colors hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-4 pr-10">
          {app.icon && app.icon.trim().length > 0 ? (
            <img
              src={app.icon}
              alt={`${app.name} icon`}
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-2xl border border-white/10 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-[#0D8272] to-[#050505] text-lg font-black text-white">
              {app.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h3 id="apk-modal-title" className="text-xl font-bold text-white">
              {app.name}
            </h3>
            <p className="mt-0.5 text-sm text-[#A0A0A0]">
              Version {app.version || 'Pending'}
              {app.appSize?.trim() ? ` · ${app.appSize}` : ''}
              {app.androidMinVersion?.trim() ? ` · ${app.androidMinVersion}` : ''}
            </p>
          </div>
        </div>

        {hasApkLink ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm leading-relaxed text-[#A0A0A0]">
              You are about to download the official Android package (.apk) hosted for{' '}
              <span className="font-medium text-white">{app.name}</span>.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={app.apkUrl}
                download
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0D8272] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505]"
              >
                <Download className="h-4 w-4" />
                <span>Start APK Download</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewDetails(app);
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#16C9B7]/60"
              >
                View Details
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Official APK Link Pending Upload
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#D4D4D4]">
                    The official APK download URL for {app.name} (v{app.version}) has not
                    been published yet. We never serve unverified or placeholder APK files.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-[#050505] p-3.5 text-xs leading-relaxed text-[#A0A0A0]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#16C9B7]" />
              <span>
                Site Owner Note: Add your verified APK URL in{' '}
                <code className="text-white">src/data/appsDatabase.ts</code> under{' '}
                <code className="text-[#16C9B7]">apkUrl</code> to enable instant 1-click
                downloads.
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewDetails(app);
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#0D8272] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505]"
              >
                Inspect App Details
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/5"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
