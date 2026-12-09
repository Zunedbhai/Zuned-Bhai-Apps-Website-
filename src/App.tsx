import { useCallback, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  APPS_DATABASE,
  AndroidAppRecord,
  AppCategory,
} from './data/appsDatabase';
import { auth } from './lib/firebase';
import { subscribeToAppsCatalog } from './services/appsService';
import { Header, NavDestination } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AppsMarketplace } from './components/AppsMarketplace';
import { HubSections } from './components/HubSections';
import { LegalAndContact, LegalTab } from './components/LegalAndContact';
import { Footer } from './components/Footer';
import { AppDetailsView } from './components/AppDetailsView';
import { ApkDownloadModal } from './components/ApkDownloadModal';
import { AdminDashboard } from './components/AdminDashboard';

const DEFAULT_TITLE = 'Zuned Bhai Apps – Official Android App Hub & Showcase';

function parseHashState(): { view: 'hub' | 'app' | 'admin'; appId: string | null } {
  if (typeof window === 'undefined') {
    return { view: 'hub', appId: null };
  }
  const hash = window.location.hash.toLowerCase();
  if (hash === '#admin' || hash === '#/admin') {
    return { view: 'admin', appId: null };
  }
  if (hash.startsWith('#app/') || hash.startsWith('#/app/')) {
    const id = window.location.hash.replace(/^#\/?app\//i, '').trim();
    return { view: 'app', appId: id || null };
  }
  return { view: 'hub', appId: null };
}

export default function App() {
  const initialHash = parseHashState();
  const [apps, setApps] = useState<AndroidAppRecord[]>(APPS_DATABASE);
  const [viewMode, setViewMode] = useState<'hub' | 'app' | 'admin'>(
    initialHash.view
  );
  const [selectedAppId, setSelectedAppId] = useState<string | null>(
    initialHash.appId
  );
  const [selectedCategory, setSelectedCategory] = useState<'All' | AppCategory>(
    'All'
  );
  const [activeLegalTab, setActiveLegalTab] = useState<LegalTab>('privacy');
  const [activeNav, setActiveNav] = useState<string>(
    initialHash.view === 'admin' ? 'admin' : 'home'
  );
  const [downloadModalApp, setDownloadModalApp] =
    useState<AndroidAppRecord | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Live Firestore catalog subscription for all visitors
  useEffect(() => {
    const unsubscribe = subscribeToAppsCatalog(
      (liveApps) => {
        setApps(liveApps);
      },
      (error) => {
        console.error('Failed to sync catalog from Firestore:', error);
      }
    );
    return unsubscribe;
  }, []);

  const selectedApp = useMemo(() => {
    if (viewMode !== 'app' || !selectedAppId) {
      return null;
    }
    return apps.find((app) => app.id === selectedAppId) ?? null;
  }, [apps, selectedAppId, viewMode]);

  // Sync browser Back/Forward hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHashState();
      setViewMode(next.view);
      setSelectedAppId(next.appId);
      if (next.view === 'admin') {
        setActiveNav('admin');
      } else if (next.view === 'app') {
        setActiveNav('our-apps');
      } else {
        setActiveNav('home');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // SEO-friendly dynamic page title
  useEffect(() => {
    if (viewMode === 'admin') {
      document.title = 'Admin Dashboard – Zuned Bhai Apps';
    } else if (selectedApp) {
      document.title = `${selectedApp.name} v${selectedApp.version || '1.0'} – Zuned Bhai Apps`;
    } else {
      document.title = DEFAULT_TITLE;
    }
  }, [selectedApp, viewMode]);

  const scrollToElementId = useCallback((elementId: string) => {
    window.requestAnimationFrame(() => {
      if (elementId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(elementId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }, []);

  const handleNavigate = useCallback(
    (destination: NavDestination | 'disclaimer') => {
      setActiveNav(destination);

      if (destination === 'admin') {
        setViewMode('admin');
        setSelectedAppId(null);
        window.location.hash = '#admin';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (
        destination === 'privacy' ||
        destination === 'terms' ||
        destination === 'disclaimer'
      ) {
        setActiveLegalTab(destination);
      }

      const sectionMap: Record<
        Exclude<NavDestination, 'admin'> | 'disclaimer',
        string
      > = {
        home: 'home',
        'our-apps': 'our-apps',
        categories: 'categories',
        features: 'features',
        faq: 'faq',
        privacy: 'legal-policies',
        terms: 'legal-policies',
        disclaimer: 'legal-policies',
        contact: 'contact',
      };

      const targetId = sectionMap[destination];

      if (viewMode !== 'hub') {
        setViewMode('hub');
        setSelectedAppId(null);
        window.history.pushState(null, '', window.location.pathname);
        setTimeout(() => scrollToElementId(targetId), 60);
      } else {
        scrollToElementId(targetId);
      }
    },
    [scrollToElementId, viewMode]
  );

  const handleViewDetails = useCallback((app: AndroidAppRecord) => {
    setSelectedAppId(app.id);
    setViewMode('app');
    setActiveNav('our-apps');
    window.location.hash = `#app/${app.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackFromDetails = useCallback(() => {
    setViewMode('hub');
    setSelectedAppId(null);
    window.history.pushState(null, '', '#our-apps');
    setTimeout(() => scrollToElementId('our-apps'), 60);
  }, [scrollToElementId]);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Header onNavigate={handleNavigate} activeDestination={activeNav} />

      <main>
        {viewMode === 'admin' ? (
          <AdminDashboard
            apps={apps}
            user={currentUser}
            authReady={authReady}
            onBackToSite={() => handleNavigate('home')}
            onViewAppDetails={handleViewDetails}
          />
        ) : viewMode === 'app' && selectedApp ? (
          <AppDetailsView
            app={selectedApp}
            onBack={handleBackFromDetails}
            onDownloadClick={(app) => setDownloadModalApp(app)}
          />
        ) : (
          <>
            <HeroSection
              apps={apps}
              onExploreApps={() => handleNavigate('our-apps')}
              onAboutUs={() => handleNavigate('features')}
            />

            <AppsMarketplace
              apps={apps}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onViewDetails={handleViewDetails}
              onDownloadClick={(app) => setDownloadModalApp(app)}
            />

            <HubSections />

            <LegalAndContact
              apps={apps}
              activeLegalTab={activeLegalTab}
              onSelectLegalTab={setActiveLegalTab}
            />
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <ApkDownloadModal
        app={downloadModalApp}
        onClose={() => setDownloadModalApp(null)}
        onViewDetails={handleViewDetails}
      />
    </div>
  );
}
