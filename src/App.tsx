import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APPS_DATABASE,
  AndroidAppRecord,
  AppCategory,
} from './data/appsDatabase';
import { Header, NavDestination } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AppsMarketplace } from './components/AppsMarketplace';
import { HubSections } from './components/HubSections';
import { LegalAndContact, LegalTab } from './components/LegalAndContact';
import { Footer } from './components/Footer';
import { AppDetailsView } from './components/AppDetailsView';
import { ApkDownloadModal } from './components/ApkDownloadModal';

const DEFAULT_TITLE = 'Zuned Bhai Apps – Official Android App Hub & Showcase';

function getAppIdFromHash(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const hash = window.location.hash;
  if (hash.startsWith('#app/')) {
    const id = hash.slice(5).trim();
    return APPS_DATABASE.some((app) => app.id === id) ? id : null;
  }
  return null;
}

export default function App() {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(() =>
    getAppIdFromHash()
  );
  const [selectedCategory, setSelectedCategory] = useState<'All' | AppCategory>(
    'All'
  );
  const [activeLegalTab, setActiveLegalTab] = useState<LegalTab>('privacy');
  const [activeNav, setActiveNav] = useState<string>('home');
  const [downloadModalApp, setDownloadModalApp] =
    useState<AndroidAppRecord | null>(null);

  const selectedApp = useMemo(
    () => APPS_DATABASE.find((app) => app.id === selectedAppId) ?? null,
    [selectedAppId]
  );

  // Sync browser Back/Forward hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const appId = getAppIdFromHash();
      setSelectedAppId(appId);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // SEO-friendly dynamic page title
  useEffect(() => {
    if (selectedApp) {
      document.title = `${selectedApp.name} v${selectedApp.version} – Zuned Bhai Apps`;
    } else {
      document.title = DEFAULT_TITLE;
    }
  }, [selectedApp]);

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

      if (destination === 'privacy' || destination === 'terms' || destination === 'disclaimer') {
        setActiveLegalTab(destination);
      }

      const sectionMap: Record<NavDestination | 'disclaimer', string> = {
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

      if (selectedAppId !== null) {
        setSelectedAppId(null);
        if (window.location.hash.startsWith('#app/')) {
          window.history.pushState(null, '', '#');
        }
        setTimeout(() => scrollToElementId(targetId), 60);
      } else {
        scrollToElementId(targetId);
      }
    },
    [selectedAppId, scrollToElementId]
  );

  const handleViewDetails = useCallback((app: AndroidAppRecord) => {
    setSelectedAppId(app.id);
    setActiveNav('our-apps');
    window.location.hash = `#app/${app.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackFromDetails = useCallback(() => {
    setSelectedAppId(null);
    window.history.pushState(null, '', '#our-apps');
    setTimeout(() => scrollToElementId('our-apps'), 60);
  }, [scrollToElementId]);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Header onNavigate={handleNavigate} activeDestination={activeNav} />

      <main>
        {selectedApp ? (
          <AppDetailsView
            app={selectedApp}
            onBack={handleBackFromDetails}
            onDownloadClick={(app) => setDownloadModalApp(app)}
          />
        ) : (
          <>
            <HeroSection
              onExploreApps={() => handleNavigate('our-apps')}
              onAboutUs={() => handleNavigate('features')}
            />

            <AppsMarketplace
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onViewDetails={handleViewDetails}
              onDownloadClick={(app) => setDownloadModalApp(app)}
            />

            <HubSections />

            <LegalAndContact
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
