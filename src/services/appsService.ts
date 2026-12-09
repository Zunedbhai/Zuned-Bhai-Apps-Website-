import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  APPS_DATABASE,
  APP_CATEGORIES,
  AndroidAppRecord,
  AppCategory,
  AppFeatureItem,
  AppScreenshot,
  AppStatus,
} from '../data/appsDatabase';
import { OperationType, auth, db, handleFirestoreError } from '../lib/firebase';

const VALID_CATEGORIES = new Set<string>(APP_CATEGORIES.map((c) => c.name));

export function isSafeHttpOrRelativeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  return /^https?:\/\/.+$/i.test(trimmed) || /^\/[a-zA-Z0-9_./\-]+$/.test(trimmed);
}

export function slugifyAppId(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return slug || `app-${Date.now()}`;
}

function mapDocToAndroidApp(raw: Record<string, unknown>, docId: string): AndroidAppRecord {
  const category =
    typeof raw.category === 'string' && VALID_CATEGORIES.has(raw.category)
      ? (raw.category as AppCategory)
      : 'Other Android Applications';

  const status: AppStatus =
    raw.status === 'Coming Soon' ? 'Coming Soon' : 'Available';

  const screenshots: AppScreenshot[] = Array.isArray(raw.screenshots)
    ? raw.screenshots
        .filter(
          (item): item is { url: string; caption?: string } =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as { url?: unknown }).url === 'string'
        )
        .slice(0, 10)
        .map((item) => ({
          url: item.url.slice(0, 500),
          caption:
            typeof item.caption === 'string'
              ? item.caption.slice(0, 160)
              : 'App screenshot',
        }))
    : [];

  const whatsNew: string[] = Array.isArray(raw.whatsNew)
    ? raw.whatsNew
        .filter((item): item is string => typeof item === 'string')
        .map((s) => s.slice(0, 300))
        .slice(0, 20)
    : [];

  const features: AppFeatureItem[] = Array.isArray(raw.features)
    ? raw.features
        .filter(
          (item): item is { title: string; description?: string } =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as { title?: unknown }).title === 'string'
        )
        .slice(0, 20)
        .map((item) => ({
          title: item.title.slice(0, 100),
          description:
            typeof item.description === 'string'
              ? item.description.slice(0, 300)
              : '',
        }))
    : [];

  return {
    id: typeof raw.id === 'string' ? raw.id : docId,
    name: typeof raw.name === 'string' ? raw.name : 'Untitled App',
    icon: typeof raw.icon === 'string' ? raw.icon : '',
    category,
    shortDescription:
      typeof raw.shortDescription === 'string' ? raw.shortDescription : '',
    fullDescription:
      typeof raw.fullDescription === 'string' ? raw.fullDescription : '',
    version: typeof raw.version === 'string' ? raw.version : '',
    appSize: typeof raw.appSize === 'string' ? raw.appSize : '',
    apkUrl: typeof raw.apkUrl === 'string' ? raw.apkUrl : '',
    androidMinVersion:
      typeof raw.androidMinVersion === 'string' ? raw.androidMinVersion : '',
    screenshots,
    releaseDate: typeof raw.releaseDate === 'string' ? raw.releaseDate : '',
    whatsNew,
    features,
    status,
    developer: {
      name:
        typeof raw.developerName === 'string' && raw.developerName.trim()
          ? raw.developerName
          : 'Zuned Bhai Apps',
      email: 'ngzuned@gmail.com',
      website: 'Zuned Bhai Apps Official Hub',
    },
  };
}

export interface SaveAppPayload {
  id: string;
  name: string;
  icon: string;
  category: AppCategory;
  shortDescription: string;
  fullDescription: string;
  version: string;
  appSize: string;
  apkUrl: string;
  androidMinVersion: string;
  screenshots: AppScreenshot[];
  releaseDate: string;
  whatsNew: string[];
  features: AppFeatureItem[];
  status: AppStatus;
  developerName: string;
}

function buildSanitizedFirestorePayload(input: SaveAppPayload) {
  return {
    id: input.id.trim().slice(0, 100),
    name: input.name.trim().slice(0, 120),
    icon: isSafeHttpOrRelativeUrl(input.icon) ? input.icon.trim().slice(0, 500) : '',
    category: VALID_CATEGORIES.has(input.category)
      ? input.category
      : ('Other Android Applications' as AppCategory),
    shortDescription: input.shortDescription.trim().slice(0, 300),
    fullDescription: input.fullDescription.trim().slice(0, 5000),
    version: input.version.trim().slice(0, 40),
    appSize: input.appSize.trim().slice(0, 40),
    apkUrl: isSafeHttpOrRelativeUrl(input.apkUrl)
      ? input.apkUrl.trim().slice(0, 1000)
      : '',
    androidMinVersion: input.androidMinVersion.trim().slice(0, 60),
    screenshots: input.screenshots
      .filter((s) => s.url.trim() && isSafeHttpOrRelativeUrl(s.url))
      .slice(0, 10)
      .map((s) => ({
        url: s.url.trim().slice(0, 500),
        caption: (s.caption || 'App screenshot').trim().slice(0, 160),
      })),
    releaseDate: input.releaseDate.trim().slice(0, 60),
    whatsNew: input.whatsNew
      .map((w) => w.trim().slice(0, 300))
      .filter(Boolean)
      .slice(0, 20),
    features: input.features
      .filter((f) => f.title.trim())
      .slice(0, 20)
      .map((f) => ({
        title: f.title.trim().slice(0, 100),
        description: f.description.trim().slice(0, 300),
      })),
    status: (input.status === 'Coming Soon' ? 'Coming Soon' : 'Available') as AppStatus,
    developerName: (input.developerName.trim() || 'Zuned Bhai Apps').slice(0, 120),
  };
}

/**
 * Subscribe to live Android apps catalog from Firestore.
 * Before the admin performs the initial one-time sync (`meta/catalog`),
 * the built-in default catalog (`Solved & Easy earn`) stays visible cleanly.
 */
export function subscribeToAppsCatalog(
  onUpdate: (apps: AndroidAppRecord[], catalogInitialized: boolean) => void,
  onError?: (err: unknown) => void
): () => void {
  let catalogInitialized = false;
  let unsubscribed = false;

  void (async () => {
    try {
      const metaSnap = await getDoc(doc(db, 'meta', 'catalog'));
      if (!unsubscribed && metaSnap.exists()) {
        const data = metaSnap.data() as { initialized?: boolean };
        catalogInitialized = Boolean(data.initialized);
      }
    } catch {
      // Keep default false if meta read is unavailable
    }
  })();

  const appsQuery = query(
    collection(db, 'apps'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  const unsubscribe = onSnapshot(
    appsQuery,
    async (snapshot) => {
      if (unsubscribed) {
        return;
      }

      if (!catalogInitialized) {
        try {
          const metaSnap = await getDoc(doc(db, 'meta', 'catalog'));
          if (metaSnap.exists()) {
            catalogInitialized = Boolean(
              (metaSnap.data() as { initialized?: boolean }).initialized
            );
          }
        } catch {
          // ignore
        }
      }

      const firestoreApps = snapshot.docs.map((docSnap) =>
        mapDocToAndroidApp(docSnap.data() as Record<string, unknown>, docSnap.id)
      );

      if (catalogInitialized) {
        onUpdate(firestoreApps, true);
        return;
      }

      // Merge built-in catalog until admin initializes Firestore catalog
      const byId = new Map<string, AndroidAppRecord>();
      for (const builtIn of APPS_DATABASE) {
        byId.set(builtIn.id, builtIn);
      }
      for (const remoteApp of firestoreApps) {
        byId.set(remoteApp.id, remoteApp);
      }
      onUpdate(Array.from(byId.values()), false);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
      handleFirestoreError(error, OperationType.LIST, 'apps');
    }
  );

  return () => {
    unsubscribed = true;
    unsubscribe();
  };
}

/**
 * One-time admin initialization copying the built-in Solved & Easy earn entry
 * into Firestore so the admin can edit or remove it persistently.
 */
export async function ensureInitialCatalogSynced(adminUid: string): Promise<void> {
  const metaRef = doc(db, 'meta', 'catalog');
  let metaExists = false;

  try {
    const metaSnap = await getDoc(metaRef);
    metaExists =
      metaSnap.exists() &&
      Boolean((metaSnap.data() as { initialized?: boolean }).initialized);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'meta/catalog');
  }

  if (metaExists) {
    return;
  }

  try {
    const batch = writeBatch(db);
    for (const builtIn of APPS_DATABASE) {
      const appRef = doc(db, 'apps', builtIn.id);
      const existingSnap = await getDoc(appRef);
      if (!existingSnap.exists()) {
        const sanitized = buildSanitizedFirestorePayload({
          id: builtIn.id,
          name: builtIn.name,
          icon: builtIn.icon,
          category: builtIn.category,
          shortDescription: builtIn.shortDescription,
          fullDescription: builtIn.fullDescription,
          version: builtIn.version,
          appSize: builtIn.appSize,
          apkUrl: builtIn.apkUrl,
          androidMinVersion: builtIn.androidMinVersion || '',
          screenshots: builtIn.screenshots,
          releaseDate: builtIn.releaseDate,
          whatsNew: builtIn.whatsNew,
          features: builtIn.features || [],
          status: builtIn.status,
          developerName: builtIn.developer?.name || 'Zuned Bhai Apps',
        });

        batch.set(appRef, {
          ...sanitized,
          ownerUid: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    batch.set(metaRef, {
      initialized: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'apps');
  }
}

export async function createAppRecord(
  payload: SaveAppPayload,
  adminUid: string
): Promise<void> {
  const sanitized = buildSanitizedFirestorePayload(payload);
  const path = `apps/${sanitized.id}`;
  try {
    await setDoc(doc(db, 'apps', sanitized.id), {
      ...sanitized,
      ownerUid: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAppRecord(payload: SaveAppPayload): Promise<void> {
  const sanitized = buildSanitizedFirestorePayload(payload);
  const path = `apps/${sanitized.id}`;
  try {
    const { id: _ignoredId, ...mutableFields } = sanitized;
    await updateDoc(doc(db, 'apps', sanitized.id), {
      ...mutableFields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppRecord(appId: string): Promise<void> {
  const path = `apps/${appId}`;
  try {
    await deleteDoc(doc(db, 'apps', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Upload an image file (PNG/JPG/WebP, max 3 MB) to the authenticated backend endpoint.
 */
export async function uploadAppImageFile(
  file: File,
  kind: 'icon' | 'screenshot'
): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in as Admin before uploading images.');
  }

  if (file.size > 3 * 1024 * 1024) {
    throw new Error('Image file must be smaller than 3 MB.');
  }

  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });

  const token = await currentUser.getIdToken();
  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      kind,
      dataBase64,
    }),
  });

  const result = (await response.json()) as { url?: string; error?: string };
  if (!response.ok || !result.url) {
    throw new Error(result.error || 'Image upload failed.');
  }

  return result.url;
}
