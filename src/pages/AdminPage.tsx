import { useState } from 'react';
import {
  Activity,
  BellRing,
  Building2,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  Home,
  Images,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Newspaper,
  Settings2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { AdminSectionKey, RouteKey } from '../types';
import { SchoolLogo } from '../components/SchoolLogo';
import { AdminLogin } from '../components/admin/AdminLogin';
import { DashboardSection } from '../components/admin/DashboardSection';
import { AnalyticsAdminSection } from '../components/admin/AnalyticsAdminSection';
import { BroadcastAdminSection } from '../components/admin/BroadcastAdminSection';
import { SiteIdentitySection } from '../components/admin/SiteIdentitySection';
import { HomeContentSection } from '../components/admin/HomeContentSection';
import { ProfileContentSection } from '../components/admin/ProfileContentSection';
import { AcademicSection } from '../components/admin/AcademicSection';
import { NewsSection } from '../components/admin/NewsSection';
import { GallerySection } from '../components/admin/GallerySection';
import { PpdbAdminSection } from '../components/admin/PpdbAdminSection';
import { ContactAdminSection } from '../components/admin/ContactAdminSection';
import { SystemSettingsSection } from '../components/admin/SystemSettingsSection';

interface AdminPageProps {
  onNavigatePublic: (route: RouteKey) => void;
  onNotify: (msg: string) => void;
}

const MENU_ITEMS: {
  key: AdminSectionKey;
  label: string;
  desc: string;
  icon: typeof LayoutDashboard;
}[] = [
  { key: 'ringkasan', label: 'Ringkasan', desc: 'Statistik, status bagian & pintasan', icon: LayoutDashboard },
  { key: 'analitik', label: 'Analitik Pengunjung', desc: 'Trafik harian, halaman populer & sumber', icon: Activity },
  { key: 'broadcast', label: 'Broadcast Atas', desc: 'Pengumuman berjalan di bagian atas web', icon: Megaphone },
  { key: 'identitas', label: 'Identitas & Navigasi', desc: 'Logo, info resmi, WA, peta, menu & footer', icon: Settings2 },
  { key: 'beranda', label: 'Halaman Beranda', desc: 'Hero, statistik, sambutan & banner PPDB', icon: Home },
  { key: 'profil', label: 'Profil & Visi-Misi', desc: 'Tentang, tabel identitas, pimpinan & yayasan', icon: Building2 },
  { key: 'akademik', label: 'Akademik & Program', desc: 'Program unggulan, ekskul & fasilitas', icon: GraduationCap },
  { key: 'berita', label: 'Berita & Prestasi', desc: 'Artikel, agenda, pengumuman & sorotan', icon: Newspaper },
  { key: 'galeri', label: 'Galeri Foto', desc: 'Unggah & kelola dokumentasi visual', icon: Images },
  { key: 'ppdb', label: 'PPDB & Pendaftar', desc: 'Verifikasi pendaftar, formulir, alur & FAQ', icon: ClipboardList },
  { key: 'kontak', label: 'Kontak & Pesan', desc: 'Kotak pesan masuk & pengaturan halaman', icon: MessageSquare },
  { key: 'sistem', label: 'Akun & Backup', desc: 'Password admin, backup JSON & ekspor kode', icon: ShieldCheck },
];

export function AdminPage({ onNavigatePublic, onNotify }: AdminPageProps) {
  const {
    data,
    storageMode,
    syncError,
    clearSyncError,
    newPpdbAlerts,
    dismissNewPpdbAlerts,
    isAdminAuthenticated,
    adminAccount,
    logoutAdmin,
    ppdbSubmissions,
    contactMessages,
    lastSavedAt,
  } = useSiteData();

  const [section, setSection] = useState<AdminSectionKey>('ringkasan');
  const [ppdbInitialTab, setPpdbInitialTab] = useState<'pendaftar' | 'laporan'>('pendaftar');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openPpdbTab = (tab: 'pendaftar' | 'laporan') => {
    setPpdbInitialTab(tab);
    setSection('ppdb');
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isAdminAuthenticated) {
    return <AdminLogin onBackToSite={() => onNavigatePublic('beranda')} />;
  }

  const pendingPpdb = ppdbSubmissions.filter((s) => (s.status ?? 'Menunggu') === 'Menunggu').length;
  const unreadMessages = contactMessages.filter((m) => !m.read).length;

  const activeMeta = MENU_ITEMS.find((m) => m.key === section) ?? MENU_ITEMS[0];

  const selectSection = (key: AdminSectionKey) => {
    setSection(key);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full bg-[#07271E] bg-khatam-dark text-white">
      {/* Brand Header */}
      <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <SchoolLogo size="sm" />
          <div className="min-w-0 leading-tight">
            <p className="font-display font-bold text-sm text-white truncate">
              {data.siteInfo.shortName}
            </p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#DEC07A] font-semibold mt-0.5">
              Panel Admin CMS
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Tutup sidebar"
          className="lg:hidden h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.key;
          const badge =
            item.key === 'ppdb' ? pendingPpdb : item.key === 'kontak' ? unreadMessages : 0;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectSection(item.key)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#C59B42] text-[#07271E] font-bold shadow-sm'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#07271E]' : 'text-[#DEC07A]'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    active ? 'bg-[#07271E] text-[#DEC07A]' : 'bg-[#C59B42] text-[#07271E]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile & Logout */}
      <div className="p-4 border-t border-white/10 space-y-3 bg-[#051E17]">
        <div className="px-1">
          <p className="text-xs font-bold text-[#F4E7C1] truncate">
            {adminAccount?.displayName ?? 'Administrator Madrasah'}
          </p>
          <p className="text-[11px] text-white/55 truncate">@{adminAccount?.username ?? 'admin'}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onNavigatePublic('beranda')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#DEC07A]" />
            Lihat Web
          </button>
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              onNotify('Anda telah keluar dari Panel Admin.');
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-xs font-semibold text-red-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3EFE4] flex">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-[#07271E]/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-[min(300px,85vw)] shadow-2xl">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-[#FBF9F4]/95 backdrop-blur-md border-b border-[#E6DFCE] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden h-10 w-10 rounded-xl border border-[#E6DFCE] bg-white text-[#0B3B2E] flex items-center justify-center cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#0B3B2E] truncate leading-tight">
                {activeMeta.label}
              </h1>
              <p className="text-[11px] text-[#4E5E57] truncate hidden sm:block">
                {activeMeta.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold ${
                storageMode === 'neon'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#F3EFE4] border-[#E6DFCE] text-[#4E5E57]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  storageMode === 'neon' ? 'bg-emerald-500' : 'bg-[#C59B42]'
                }`}
              />
              {storageMode === 'neon'
                ? 'Neon Postgres'
                : storageMode === 'checking'
                ? 'Memeriksa DB...'
                : 'Mode Lokal'}
            </span>
            {lastSavedAt && (
              <span className="hidden xl:inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
                Tersimpan {lastSavedAt}
              </span>
            )}
            <button
              type="button"
              onClick={() => onNavigatePublic('beranda')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B3B2E] text-white text-xs font-semibold hover:bg-[#115240] transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#DEC07A]" />
              <span className="hidden sm:inline">Pratinjau Website</span>
              <span className="sm:hidden">Web</span>
            </button>
          </div>
        </header>

        {newPpdbAlerts.length > 0 && (
          <div className="bg-[#C59B42] text-[#07271E] border-b border-[#A88232]/40 px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
            <span className="inline-flex items-center gap-2 font-bold">
              <BellRing className="w-4 h-4 shrink-0" />
              {newPpdbAlerts.length === 1
                ? `Pendaftar PPDB baru dari website: ${newPpdbAlerts[0].fullName} (${newPpdbAlerts[0].originSchool})`
                : `${newPpdbAlerts.length} pendaftar PPDB baru masuk melalui website!`}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  dismissNewPpdbAlerts();
                  openPpdbTab('laporan');
                }}
                className="px-3 py-1 rounded-full bg-[#07271E] text-[#F4E7C1] font-bold hover:bg-[#0B3B2E] cursor-pointer"
              >
                Lihat Laporan PPDB
              </button>
              <button
                type="button"
                onClick={dismissNewPpdbAlerts}
                className="font-bold underline cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {syncError && (
          <div className="bg-red-50 border-b border-red-200 px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 text-xs text-red-800 no-print">
            <span>{syncError}</span>
            <button
              type="button"
              onClick={clearSyncError}
              className="font-bold underline cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Active Section */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {section === 'ringkasan' && (
            <DashboardSection
              onSelectSection={selectSection}
              onOpenPpdbReport={() => openPpdbTab('laporan')}
              onOpenWebsite={() => onNavigatePublic('beranda')}
              onNotify={onNotify}
            />
          )}
          {section === 'analitik' && <AnalyticsAdminSection onNotify={onNotify} />}
          {section === 'broadcast' && <BroadcastAdminSection onNotify={onNotify} />}
          {section === 'identitas' && <SiteIdentitySection onNotify={onNotify} />}
          {section === 'beranda' && <HomeContentSection onNotify={onNotify} />}
          {section === 'profil' && <ProfileContentSection onNotify={onNotify} />}
          {section === 'akademik' && <AcademicSection onNotify={onNotify} />}
          {section === 'berita' && <NewsSection onNotify={onNotify} />}
          {section === 'galeri' && <GallerySection onNotify={onNotify} />}
          {section === 'ppdb' && (
            <PpdbAdminSection
              onNotify={onNotify}
              initialTab={ppdbInitialTab}
            />
          )}
          {section === 'kontak' && <ContactAdminSection onNotify={onNotify} />}
          {section === 'sistem' && <SystemSettingsSection onNotify={onNotify} />}
        </main>
      </div>
    </div>
  );
}
