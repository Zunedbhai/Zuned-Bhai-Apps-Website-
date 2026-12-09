import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  APP_CATEGORIES,
  AndroidAppRecord,
  AppCategory,
  AppFeatureItem,
  AppScreenshot,
  AppStatus,
} from '../data/appsDatabase';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  SaveAppPayload,
  createAppRecord,
  deleteAppRecord,
  ensureInitialCatalogSynced,
  isSafeHttpOrRelativeUrl,
  slugifyAppId,
  updateAppRecord,
  uploadAppImageFile,
} from '../services/appsService';

interface AdminDashboardProps {
  apps: AndroidAppRecord[];
  user: User | null;
  authReady: boolean;
  onBackToSite: () => void;
  onViewAppDetails: (app: AndroidAppRecord) => void;
}

interface FormState {
  id: string;
  name: string;
  icon: string;
  category: AppCategory;
  status: AppStatus;
  shortDescription: string;
  fullDescription: string;
  version: string;
  appSize: string;
  apkUrl: string;
  androidMinVersion: string;
  releaseDate: string;
  whatsNewText: string;
  screenshots: AppScreenshot[];
  features: AppFeatureItem[];
}

const EMPTY_FORM: FormState = {
  id: '',
  name: '',
  icon: '',
  category: 'Utility Apps',
  status: 'Available',
  shortDescription: '',
  fullDescription: '',
  version: '1.0',
  appSize: '',
  apkUrl: '',
  androidMinVersion: 'Android 7.0+',
  releaseDate: String(new Date().getFullYear()),
  whatsNewText: '',
  screenshots: [],
  features: [],
};

export function AdminDashboard({
  apps,
  user,
  authReady,
  onBackToSite,
  onViewAppDetails,
}: AdminDashboardProps) {
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [newScreenshotUrl, setNewScreenshotUrl] = useState('');
  const [newScreenshotCaption, setNewScreenshotCaption] = useState('');
  const [newFeatureTitle, setNewFeatureTitle] = useState('');
  const [newFeatureDesc, setNewFeatureDesc] = useState('');

  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [uploadingScreenshots, setUploadingScreenshots] = useState(false);
  const [formMessage, setFormMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [syncingInitial, setSyncingInitial] = useState(false);

  const isVerifiedAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  // Sync built-in catalog to Firestore once when verified admin opens dashboard
  useEffect(() => {
    if (!isVerifiedAdmin || !user) {
      return;
    }
    let active = true;
    setSyncingInitial(true);
    void ensureInitialCatalogSynced(user.uid)
      .catch((err) => {
        if (active) {
          setFormMessage({
            type: 'error',
            text:
              err instanceof Error
                ? err.message
                : 'Could not sync initial catalog with Firestore.',
          });
        }
      })
      .finally(() => {
        if (active) {
          setSyncingInitial(false);
        }
      });
    return () => {
      active = false;
    };
  }, [isVerifiedAdmin, user]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Google sign-in was cancelled or failed.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleResetForm = () => {
    setEditingAppId(null);
    setForm(EMPTY_FORM);
    setNewScreenshotUrl('');
    setNewScreenshotCaption('');
    setNewFeatureTitle('');
    setNewFeatureDesc('');
  };

  const handleStartEdit = (app: AndroidAppRecord) => {
    setEditingAppId(app.id);
    setForm({
      id: app.id,
      name: app.name,
      icon: app.icon,
      category: app.category,
      status: app.status,
      shortDescription: app.shortDescription,
      fullDescription: app.fullDescription,
      version: app.version,
      appSize: app.appSize || '',
      apkUrl: app.apkUrl || '',
      androidMinVersion: app.androidMinVersion || '',
      releaseDate: app.releaseDate || '',
      whatsNewText: (app.whatsNew || []).join('\n'),
      screenshots: app.screenshots || [],
      features: app.features || [],
    });
    setFormMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleIconFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setUploadingIcon(true);
    setFormMessage(null);
    try {
      const uploadedUrl = await uploadAppImageFile(file, 'icon');
      setForm((prev) => ({ ...prev, icon: uploadedUrl }));
      setFormMessage({
        type: 'success',
        text: 'App icon uploaded successfully.',
      });
    } catch (error) {
      setFormMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Icon upload failed.',
      });
    } finally {
      setUploadingIcon(false);
    }
  };

  const handleScreenshotsFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) {
      return;
    }

    const remainingSlots = Math.max(0, 10 - form.screenshots.length);
    if (remainingSlots === 0) {
      setFormMessage({
        type: 'error',
        text: 'Maximum of 10 screenshots reached for one app.',
      });
      return;
    }

    setUploadingScreenshots(true);
    setFormMessage(null);
    try {
      const uploaded: AppScreenshot[] = [];
      for (const file of files.slice(0, remainingSlots)) {
        const url = await uploadAppImageFile(file, 'screenshot');
        uploaded.push({
          url,
          caption: file.name.replace(/\.[^.]+$/, '').slice(0, 100) || 'App screen',
        });
      }
      setForm((prev) => ({
        ...prev,
        screenshots: [...prev.screenshots, ...uploaded],
      }));
      setFormMessage({
        type: 'success',
        text: `${uploaded.length} screenshot(s) uploaded.`,
      });
    } catch (error) {
      setFormMessage({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Screenshot upload failed.',
      });
    } finally {
      setUploadingScreenshots(false);
    }
  };

  const handleAddScreenshotUrl = () => {
    const url = newScreenshotUrl.trim();
    if (!url) {
      return;
    }
    if (!isSafeHttpOrRelativeUrl(url)) {
      setFormMessage({
        type: 'error',
        text: 'Screenshot URL must start with https://, http://, or /.',
      });
      return;
    }
    if (form.screenshots.length >= 10) {
      setFormMessage({
        type: 'error',
        text: 'Maximum of 10 screenshots allowed.',
      });
      return;
    }
    setForm((prev) => ({
      ...prev,
      screenshots: [
        ...prev.screenshots,
        {
          url,
          caption: newScreenshotCaption.trim() || 'App screenshot',
        },
      ],
    }));
    setNewScreenshotUrl('');
    setNewScreenshotCaption('');
    setFormMessage(null);
  };

  const handleAddFeature = () => {
    const title = newFeatureTitle.trim();
    if (!title) {
      return;
    }
    if (form.features.length >= 20) {
      setFormMessage({
        type: 'error',
        text: 'Maximum of 20 features allowed.',
      });
      return;
    }
    setForm((prev) => ({
      ...prev,
      features: [
        ...prev.features,
        { title, description: newFeatureDesc.trim() },
      ],
    }));
    setNewFeatureTitle('');
    setNewFeatureDesc('');
  };

  const handleSubmitApp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !isVerifiedAdmin) {
      return;
    }

    setFormMessage(null);
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setFormMessage({ type: 'error', text: 'App Name is required.' });
      return;
    }

    if (form.icon.trim() && !isSafeHttpOrRelativeUrl(form.icon)) {
      setFormMessage({
        type: 'error',
        text: 'App Icon URL must start with https://, http://, or /.',
      });
      return;
    }

    if (form.apkUrl.trim() && !isSafeHttpOrRelativeUrl(form.apkUrl)) {
      setFormMessage({
        type: 'error',
        text: 'APK Download URL must start with https://, http://, or /.',
      });
      return;
    }

    const appId = editingAppId ?? (form.id.trim() || slugifyAppId(trimmedName));
    if (!/^[a-zA-Z0-9_-]+$/.test(appId)) {
      setFormMessage({
        type: 'error',
        text: 'App ID can only contain letters, numbers, hyphens, and underscores.',
      });
      return;
    }

    if (!editingAppId && apps.some((existing) => existing.id === appId)) {
      setFormMessage({
        type: 'error',
        text: `An app with ID "${appId}" already exists. Use Edit or change the App ID.`,
      });
      return;
    }

    const whatsNewLines = form.whatsNewText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload: SaveAppPayload = {
      id: appId,
      name: trimmedName,
      icon: form.icon.trim(),
      category: form.category,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      version: form.version.trim() || '1.0',
      appSize: form.appSize.trim(),
      apkUrl: form.apkUrl.trim(),
      androidMinVersion: form.androidMinVersion.trim(),
      screenshots: form.screenshots,
      releaseDate: form.releaseDate.trim(),
      whatsNew: whatsNewLines,
      features: form.features,
      status: form.status,
      developerName: 'Zuned Bhai Apps',
    };

    setSaving(true);
    try {
      if (editingAppId) {
        await updateAppRecord(payload);
        setFormMessage({
          type: 'success',
          text: `"${trimmedName}" updated and synced live for all visitors.`,
        });
      } else {
        await createAppRecord(payload, user.uid);
        setFormMessage({
          type: 'success',
          text: `"${trimmedName}" published to ${form.category} and All Apps.`,
        });
      }
      handleResetForm();
    } catch (error) {
      setFormMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Failed to save app to Firestore.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (appId: string) => {
    setDeletingId(appId);
    setFormMessage(null);
    try {
      await deleteAppRecord(appId);
      if (editingAppId === appId) {
        handleResetForm();
      }
      setConfirmDeleteId(null);
      setFormMessage({
        type: 'success',
        text: 'Application removed from the live catalog.',
      });
    } catch (error) {
      setFormMessage({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Could not delete application.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#050505] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/12 bg-[#111315] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#16C9B7]/60 hover:text-[#16C9B7]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Website</span>
            </button>
            <h1 className="section-display-heading mt-4 text-3xl text-white sm:text-4xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#A0A0A0]">
              Manage Android applications, icons, screenshots, and APK download links
              with live Firestore sync.
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-[#A0A0A0]">Signed in as</p>
                <p className="text-sm font-semibold text-white">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#111315] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#F59E0B]/60 hover:text-[#F59E0B]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="mt-12 flex items-center justify-center rounded-2xl border border-white/10 bg-[#111315] p-12">
            <Loader2 className="mr-3 h-5 w-5 animate-spin text-[#16C9B7]" />
            <span className="text-sm text-[#A0A0A0]">
              Verifying authentication session...
            </span>
          </div>
        ) : !user ? (
          <div className="mx-auto mt-12 max-w-md rounded-2xl border border-white/12 bg-[#111315] p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D8272]/20 text-[#16C9B7]">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-white">
              Admin Sign-In Required
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">
              Sign in with your authorized Zuned Bhai Apps Google account to add, edit,
              or remove Android applications.
            </p>
            {authError && (
              <p className="mt-4 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-xs text-[#F59E0B]">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={authBusy}
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#0D8272] px-6 py-3 text-base font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505] disabled:opacity-60"
            >
              {authBusy ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : !isVerifiedAdmin ? (
          <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-[#F59E0B]/35 bg-[#111315] p-8 text-center">
            <ShieldAlert className="mx-auto h-12 w-12 text-[#F59E0B]" />
            <h2 className="mt-4 text-2xl font-bold text-white">
              Access Restricted
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">
              The account <strong className="text-white">{user.email}</strong> does not
              have admin permissions for Zuned Bhai Apps. Please sign out and sign in
              with the authorized owner Google account.
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0D8272] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#16C9B7] hover:text-[#050505]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Add / Edit App Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
                  <h2 className="text-2xl font-bold text-white">
                    {editingAppId ? `Edit App: ${form.name}` : 'Add New App'}
                  </h2>
                  {editingAppId && (
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-medium text-[#A0A0A0] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Cancel Edit</span>
                    </button>
                  )}
                </div>

                {syncingInitial && (
                  <p className="mt-4 flex items-center gap-2 text-xs text-[#16C9B7]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Synchronizing default catalog with Firestore...</span>
                  </p>
                )}

                {formMessage && (
                  <div
                    role="status"
                    className={`mt-5 flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
                      formMessage.type === 'success'
                        ? 'border-[#16C9B7]/40 bg-[#0D8272]/15 text-white'
                        : 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]'
                    }`}
                  >
                    {formMessage.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16C9B7]" />
                    ) : (
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                    )}
                    <span>{formMessage.text}</span>
                  </div>
                )}

                <form onSubmit={handleSubmitApp} className="mt-6 space-y-5">
                  {/* App Name & Slug */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-app-name"
                        className="mb-1.5 block text-sm font-medium text-white"
                      >
                        App Name *
                      </label>
                      <input
                        id="admin-app-name"
                        type="text"
                        required
                        maxLength={120}
                        value={form.name}
                        onChange={(e) => {
                          const nextName = e.target.value;
                          setForm((prev) => ({
                            ...prev,
                            name: nextName,
                            id: editingAppId ? prev.id : slugifyAppId(nextName),
                          }));
                        }}
                        placeholder="e.g. Quick Notes Pro"
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-app-id"
                        className="mb-1.5 block text-sm font-medium text-white"
                      >
                        App ID (URL Slug)
                      </label>
                      <input
                        id="admin-app-id"
                        type="text"
                        maxLength={100}
                        disabled={Boolean(editingAppId)}
                        value={form.id}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, id: e.target.value }))
                        }
                        placeholder="auto-generated-from-name"
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-[#A0A0A0] placeholder-[#666] focus:border-[#16C9B7] focus:outline-none disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {/* Category & Status */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-category"
                        className="mb-1.5 block text-sm font-medium text-white"
                      >
                        Category *
                      </label>
                      <select
                        id="admin-category"
                        value={form.category}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            category: e.target.value as AppCategory,
                          }))
                        }
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-white focus:border-[#16C9B7] focus:outline-none"
                      >
                        {APP_CATEGORIES.map((cat) => (
                          <option key={cat.name} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-status"
                        className="mb-1.5 block text-sm font-medium text-white"
                      >
                        Status
                      </label>
                      <select
                        id="admin-status"
                        value={form.status}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            status: e.target.value as AppStatus,
                          }))
                        }
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-white focus:border-[#16C9B7] focus:outline-none"
                      >
                        <option value="Available">Available</option>
                        <option value="Coming Soon">Coming Soon</option>
                      </select>
                    </div>
                  </div>

                  {/* App Icon Upload + URL */}
                  <div className="rounded-xl border border-white/10 bg-[#050505] p-4">
                    <label className="block text-sm font-medium text-white">
                      App Icon (Upload Image or Paste URL)
                    </label>
                    <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#111315]">
                        {form.icon ? (
                          <img
                            src={form.icon}
                            alt="App icon preview"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#A0A0A0]">
                            No Icon
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#0D8272] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505]">
                            {uploadingIcon ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                            <span>
                              {uploadingIcon ? 'Uploading...' : 'Upload Icon File'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={handleIconFileChange}
                              disabled={uploadingIcon}
                              className="sr-only"
                            />
                          </label>
                          {form.icon && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({ ...prev, icon: '' }))
                              }
                              className="inline-flex min-h-[40px] items-center rounded-xl border border-white/12 px-3 py-1.5 text-xs text-[#A0A0A0] hover:text-white"
                            >
                              Remove Icon
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          maxLength={500}
                          value={form.icon}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, icon: e.target.value }))
                          }
                          placeholder="Or paste image URL (https://... or /uploads/...)"
                          className="h-10 w-full rounded-xl border border-white/12 bg-[#111315] px-3 text-xs text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Version, App Size, Release Date, Min Android */}
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                      <label
                        htmlFor="admin-version"
                        className="mb-1.5 block text-xs font-medium text-white"
                      >
                        Version
                      </label>
                      <input
                        id="admin-version"
                        type="text"
                        maxLength={40}
                        value={form.version}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, version: e.target.value }))
                        }
                        placeholder="1.0"
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-3 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-size"
                        className="mb-1.5 block text-xs font-medium text-white"
                      >
                        App Size
                      </label>
                      <input
                        id="admin-size"
                        type="text"
                        maxLength={40}
                        value={form.appSize}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, appSize: e.target.value }))
                        }
                        placeholder="e.g. 18.5 MB"
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-3 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-release"
                        className="mb-1.5 block text-xs font-medium text-white"
                      >
                        Release Date
                      </label>
                      <input
                        id="admin-release"
                        type="text"
                        maxLength={60}
                        value={form.releaseDate}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            releaseDate: e.target.value,
                          }))
                        }
                        placeholder="2026"
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-3 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-android"
                        className="mb-1.5 block text-xs font-medium text-white"
                      >
                        Min Android
                      </label>
                      <input
                        id="admin-android"
                        type="text"
                        maxLength={60}
                        value={form.androidMinVersion}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            androidMinVersion: e.target.value,
                          }))
                        }
                        placeholder="Android 7.0+"
                        className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-3 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* APK Download URL */}
                  <div>
                    <label
                      htmlFor="admin-apk-url"
                      className="mb-1.5 block text-sm font-medium text-white"
                    >
                      APK Download URL
                    </label>
                    <input
                      id="admin-apk-url"
                      type="text"
                      maxLength={1000}
                      value={form.apkUrl}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, apkUrl: e.target.value }))
                      }
                      placeholder="https://your-host.com/downloads/app-v1.0.apk (leave empty if pending)"
                      className="h-11 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                    />
                  </div>

                  {/* Short Description */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="admin-short-desc"
                        className="text-sm font-medium text-white"
                      >
                        Short Description
                      </label>
                      <span className="text-xs text-[#A0A0A0] tabular-nums">
                        {form.shortDescription.length}/300
                      </span>
                    </div>
                    <textarea
                      id="admin-short-desc"
                      rows={2}
                      maxLength={300}
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          shortDescription: e.target.value,
                        }))
                      }
                      placeholder="1–2 line summary displayed on the app card..."
                      className="w-full rounded-xl border border-white/12 bg-[#050505] p-3 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                    />
                  </div>

                  {/* Full Description */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="admin-full-desc"
                        className="text-sm font-medium text-white"
                      >
                        Full Description
                      </label>
                      <span className="text-xs text-[#A0A0A0] tabular-nums">
                        {form.fullDescription.length}/5000
                      </span>
                    </div>
                    <textarea
                      id="admin-full-desc"
                      rows={4}
                      maxLength={5000}
                      value={form.fullDescription}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          fullDescription: e.target.value,
                        }))
                      }
                      placeholder="Detailed overview shown on the individual App Details page..."
                      className="w-full rounded-xl border border-white/12 bg-[#050505] p-3 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                    />
                  </div>

                  {/* What's New */}
                  <div>
                    <label
                      htmlFor="admin-whats-new"
                      className="mb-1.5 block text-sm font-medium text-white"
                    >
                      What&apos;s New (one release note per line)
                    </label>
                    <textarea
                      id="admin-whats-new"
                      rows={3}
                      value={form.whatsNewText}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          whatsNewText: e.target.value,
                        }))
                      }
                      placeholder={'Initial v1.0 release\nAdded dark mode support'}
                      className="w-full rounded-xl border border-white/12 bg-[#050505] p-3 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                    />
                  </div>

                  {/* Screenshots Upload */}
                  <div className="rounded-xl border border-white/10 bg-[#050505] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-sm font-medium text-white">
                        Screenshots ({form.screenshots.length}/10)
                      </label>
                      <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl bg-[#0D8272] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505]">
                        {uploadingScreenshots ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {uploadingScreenshots
                            ? 'Uploading...'
                            : 'Upload Screenshots'}
                        </span>
                        <input
                          type="file"
                          multiple
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleScreenshotsFileChange}
                          disabled={uploadingScreenshots}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <p className="mt-2 text-xs text-[#A0A0A0]">
                      Uploaded images save to the app server (`/uploads/`). For
                      permanent cross-deployment image hosting, you can also paste
                      any `https://` image URL below.
                    </p>

                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={newScreenshotUrl}
                        onChange={(e) => setNewScreenshotUrl(e.target.value)}
                        placeholder="Screenshot URL (https://...)"
                        className="h-10 flex-1 rounded-xl border border-white/12 bg-[#111315] px-3 text-xs text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={newScreenshotCaption}
                        onChange={(e) => setNewScreenshotCaption(e.target.value)}
                        placeholder="Caption (optional)"
                        className="h-10 rounded-xl border border-white/12 bg-[#111315] px-3 text-xs text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none sm:w-40"
                      />
                      <button
                        type="button"
                        onClick={handleAddScreenshotUrl}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#111315] px-3 text-xs font-medium text-white hover:border-[#16C9B7]/60"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add URL</span>
                      </button>
                    </div>

                    {form.screenshots.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {form.screenshots.map((shot, idx) => (
                          <div
                            key={`${shot.url}-${idx}`}
                            className="relative overflow-hidden rounded-xl border border-white/10 bg-[#111315]"
                          >
                            <img
                              src={shot.url}
                              alt={shot.caption}
                              referrerPolicy="no-referrer"
                              className="aspect-[9/16] w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  screenshots: prev.screenshots.filter(
                                    (_, i) => i !== idx
                                  ),
                                }))
                              }
                              aria-label="Remove screenshot"
                              className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/80 text-white hover:bg-black"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            <p className="truncate px-2 py-1.5 text-[11px] text-[#A0A0A0]">
                              {shot.caption}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Key Features (Optional) */}
                  <div className="rounded-xl border border-white/10 bg-[#050505] p-4">
                    <label className="block text-sm font-medium text-white">
                      Key Features ({form.features.length}/20)
                    </label>
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={newFeatureTitle}
                        onChange={(e) => setNewFeatureTitle(e.target.value)}
                        placeholder="Feature title"
                        className="h-10 rounded-xl border border-white/12 bg-[#111315] px-3 text-xs text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none sm:w-44"
                      />
                      <input
                        type="text"
                        value={newFeatureDesc}
                        onChange={(e) => setNewFeatureDesc(e.target.value)}
                        placeholder="Short feature description"
                        className="h-10 flex-1 rounded-xl border border-white/12 bg-[#111315] px-3 text-xs text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddFeature}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#111315] px-3 text-xs font-medium text-white hover:border-[#16C9B7]/60"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>

                    {form.features.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {form.features.map((feat, idx) => (
                          <div
                            key={`${feat.title}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-white/8 bg-[#111315] px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-white">
                                {feat.title}
                              </span>
                              {feat.description && (
                                <span className="text-[#A0A0A0]">
                                  {' '}
                                  — {feat.description}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  features: prev.features.filter(
                                    (_, i) => i !== idx
                                  ),
                                }))
                              }
                              aria-label={`Remove ${feat.title}`}
                              className="shrink-0 text-[#A0A0A0] hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit / Save App */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0D8272] px-7 py-3 text-base font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505] disabled:opacity-60"
                    >
                      {saving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      <span>
                        {saving
                          ? 'Saving...'
                          : editingAppId
                          ? 'Update App'
                          : 'Save App'}
                      </span>
                    </button>

                    {editingAppId && (
                      <button
                        type="button"
                        onClick={handleResetForm}
                        className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-white hover:bg-white/5"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* Right Column: Live Managed Apps List */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#111315] p-6">
                <div className="flex items-center justify-between border-b border-white/8 pb-4">
                  <h2 className="text-xl font-bold text-white">
                    Published Apps ({apps.length})
                  </h2>
                  <span className="text-xs font-medium text-[#16C9B7]">
                    Firestore Live Sync
                  </span>
                </div>

                {apps.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#A0A0A0]">
                    No apps in the catalog yet. Use the form on the left to add your
                    first app.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {apps.map((app) => {
                      const isConfirmingDelete = confirmDeleteId === app.id;
                      const isDeleting = deletingId === app.id;

                      return (
                        <div
                          key={app.id}
                          className="rounded-xl border border-white/10 bg-[#050505] p-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111315]">
                              {app.icon ? (
                                <img
                                  src={app.icon}
                                  alt={app.name}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#A0A0A0]">
                                  {app.name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="truncate text-base font-bold text-white">
                                {app.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#A0A0A0]">
                                <span className="text-[#16C9B7]">{app.category}</span> ·
                                v{app.version || 'Pending'}
                                {app.appSize ? ` · ${app.appSize}` : ''} ·{' '}
                                {app.status}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(app)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#111315] px-3 py-1.5 text-xs font-medium text-white hover:border-[#16C9B7]/60 hover:text-[#16C9B7]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit App</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onViewAppDetails(app)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#111315] px-3 py-1.5 text-xs font-medium text-[#A0A0A0] hover:text-white"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>View</span>
                            </button>

                            {isConfirmingDelete ? (
                              <div className="ml-auto flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => handleConfirmDelete(app.id)}
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#F59E0B] px-3 py-1.5 text-xs font-semibold text-[#050505] hover:bg-[#F59E0B]/90 disabled:opacity-60"
                                >
                                  {isDeleting ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                  <span>Confirm</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex min-h-[36px] items-center rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-[#A0A0A0] hover:text-white"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(app.id)}
                                className="ml-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-[#A0A0A0] hover:border-[#F59E0B]/60 hover:text-[#F59E0B]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
