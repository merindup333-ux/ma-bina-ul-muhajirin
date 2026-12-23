import { Suspense, lazy, useEffect, useState } from 'react';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ArticleModal } from './components/ArticleModal';
import { LightboxModal } from './components/LightboxModal';
import { HomePage } from './pages/HomePage';
import { ProfilPage } from './pages/ProfilPage';
import { AkademikPage } from './pages/AkademikPage';
import { BeritaPage } from './pages/BeritaPage';
import { GaleriPage } from './pages/GaleriPage';
import { PpdbPage } from './pages/PpdbPage';
import { KontakPage } from './pages/KontakPage';
import { trackAnalyticsEvent } from './utils/analytics';
import type { GalleryItem, NewsItem, PublicRouteKey, RouteKey } from './types';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

const VALID_ROUTES: RouteKey[] = [
  'beranda',
  'profil',
  'akademik',
  'berita',
  'galeri',
  'ppdb',
  'kontak',
  'admin',
];

const APP_PREFIX = '/mabinaulmuhajirin';

function getRouteFromLocation(): RouteKey {
  // 1. Clean path URL (supports /mabinaulmuhajirin/admin, /admin, /mabinaulmuhajirin/profil, etc.)
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const pathMatch = pathname.match(/^\/(?:mabinaulmuhajirin\/)?(profil|akademik|berita|galeri|ppdb|kontak|admin)$/);
  if (pathMatch?.[1] && VALID_ROUTES.includes(pathMatch[1] as RouteKey)) {
    return pathMatch[1] as RouteKey;
  }

  // 2. Backward-compatible hash URL (#/admin, #/profil, etc.)
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase().split('?')[0];
  if (rawHash && VALID_ROUTES.includes(rawHash as RouteKey)) {
    return rawHash as RouteKey;
  }

  return 'beranda';
}

function buildPathForRoute(route: RouteKey): string {
  if (route === 'admin') return `${APP_PREFIX}/admin`;
  const inPrefixedSite = window.location.pathname.toLowerCase().startsWith(APP_PREFIX);
  if (route === 'beranda') return inPrefixedSite ? `${APP_PREFIX}/` : '/';
  return inPrefixedSite ? `${APP_PREFIX}/${route}` : `/${route}`;
}

function AppShell() {
  const { data, isAdminAuthenticated } = useSiteData();
  const [route, setRoute] = useState<RouteKey>(() => getRouteFromLocation());
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    items: GalleryItem[];
    index: number;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showFloatingWa, setShowFloatingWa] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowFloatingWa(window.scrollY > 320);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(getRouteFromLocation());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  // Track public pageviews anonymously (never tracks /mabinaulmuhajirin/admin)
  useEffect(() => {
    if (route === 'admin') return;
    trackAnalyticsEvent({
      eventType: 'pageview',
      pageKey: route as PublicRouteKey,
      path: window.location.pathname || '/',
    });
  }, [route]);

  const handleSelectArticle = (article: NewsItem) => {
    setSelectedArticle(article);
    if (route !== 'admin') {
      trackAnalyticsEvent({
        eventType: 'article_read',
        pageKey: route as PublicRouteKey,
        metaLabel: article.title,
      });
    }
  };

  const navigate = (next: RouteKey) => {
    const nextPath = buildPathForRoute(next);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route === 'admin') {
    return (
      <>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#07271E] text-[#F4E7C1] flex flex-col items-center justify-center gap-3 p-6">
              <div className="h-9 w-9 rounded-full border-2 border-[#DEC07A]/30 border-t-[#DEC07A] animate-spin" />
              <p className="text-sm font-medium">Memuat Panel Admin...</p>
            </div>
          }
        >
          <AdminPage onNavigatePublic={navigate} onNotify={showToast} />
        </Suspense>
        {toast && (
          <div
            role="status"
            className="fixed top-20 right-5 z-[100] px-5 py-3 rounded-2xl bg-[#07271E] text-[#F4E7C1] text-xs sm:text-sm font-medium shadow-2xl border border-[#DEC07A]/40 max-w-[min(360px,90vw)]"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F4] text-[#18221E]">
      {/* Slim Admin Preview Bar (only visible when signed in as admin) */}
      {isAdminAuthenticated && (
        <div className="bg-[#C59B42] text-[#07271E] text-xs font-semibold no-print relative z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 truncate">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Mode Pratinjau Admin Aktif — Perubahan langsung tayang di browser ini.</span>
            </span>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="shrink-0 px-3 py-1 rounded-full bg-[#07271E] text-[#F4E7C1] hover:bg-[#0B3B2E] text-[11px] font-bold transition-colors cursor-pointer"
            >
              Kembali ke Panel Admin
            </button>
          </div>
        </div>
      )}

      <Header currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === 'beranda' && (
          <HomePage
            onNavigate={navigate}
            onSelectArticle={handleSelectArticle}
            onOpenLightbox={(index) =>
              setLightboxState({ items: data.galleryItems, index })
            }
          />
        )}
        {route === 'profil' && <ProfilPage onNavigate={navigate} />}
        {route === 'akademik' && <AkademikPage onNavigate={navigate} />}
        {route === 'berita' && (
          <BeritaPage onNavigate={navigate} onSelectArticle={handleSelectArticle} />
        )}
        {route === 'galeri' && (
          <GaleriPage
            onNavigate={navigate}
            onOpenLightbox={(items, index) => setLightboxState({ items, index })}
          />
        )}
        {route === 'ppdb' && <PpdbPage onNavigate={navigate} onNotify={showToast} />}
        {route === 'kontak' && <KontakPage onNavigate={navigate} onNotify={showToast} />}
      </main>

      <Footer onNavigate={navigate} />

      {/* Floating WhatsApp Quick Help Button */}
      {data.sectionVisibility.showFloatingWa && (
        <a
          href={`https://wa.me/${data.siteInfo.whatsappNumber}?text=${encodeURIComponent(
            data.siteInfo.floatingWaMessage
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackAnalyticsEvent({
              eventType: 'wa_click',
              pageKey: route as PublicRouteKey,
              metaLabel: 'Tombol WA Mengambang',
            })
          }
          aria-label={`Chat WhatsApp Admin ${data.siteInfo.shortName}`}
          className={`fixed bottom-5 right-5 z-30 h-12 px-4 rounded-full bg-[#0B3B2E] text-white shadow-xl ring-1 ring-[#DEC07A]/60 hover:bg-[#115240] transition-all duration-300 flex items-center gap-2 no-print ${
            showFloatingWa || route !== 'beranda'
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          <MessageCircle className="w-5 h-5 text-[#DEC07A]" />
          <span className="hidden sm:inline text-xs font-bold tracking-wide">
            {data.siteInfo.floatingWaLabel}
          </span>
        </a>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#07271E] text-[#F4E7C1] text-xs sm:text-sm font-medium shadow-2xl border border-[#DEC07A]/40 max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}

      {/* Article Reader Modal */}
      <ArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
        onCopySuccess={() => showToast('Tautan & judul artikel berhasil disalin.')}
        onNavigatePpdb={() => navigate('ppdb')}
      />

      {/* Lightbox Viewer */}
      <LightboxModal
        items={lightboxState?.items ?? []}
        activeIndex={lightboxState?.index ?? null}
        onClose={() => setLightboxState(null)}
        onChangeIndex={(index) =>
          setLightboxState((prev) => (prev ? { ...prev, index } : null))
        }
      />
    </div>
  );
}

export function App() {
  return (
    <SiteDataProvider>
      <AppShell />
    </SiteDataProvider>
  );
}

export default App;
