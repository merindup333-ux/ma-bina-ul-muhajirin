import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  HardDrive,
  Home,
  Images,
  Megaphone,
  MessageSquare,
  Newspaper,
  Settings,
  Users,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { AdminSectionKey, SectionVisibility } from '../../types';
import { formatBytes, getStorageUsageBytes } from '../../utils/storage';
import { SectionCard, ToggleSwitch } from './AdminUI';

interface DashboardSectionProps {
  onSelectSection: (section: AdminSectionKey) => void;
  onOpenPpdbReport: () => void;
  onOpenWebsite: () => void;
  onNotify: (msg: string) => void;
}

const SECTION_TOGGLES: { key: keyof SectionVisibility; label: string; desc: string }[] = [
  { key: 'showHeroStats', label: 'Kartu Statistik Hero', desc: '4 kartu akreditasi, NPSN, NSM & ciri' },
  { key: 'showPrincipalWelcome', label: 'Sambutan Kepala Madrasah', desc: 'Blok pimpinan & pilar utama' },
  { key: 'showVisionMisi', label: 'Visi & Misi', desc: 'Pita hijau zamrud visi & 4 misi' },
  { key: 'showPrograms', label: 'Program Unggulan', desc: 'Selector interaktif kurikulum & vokasi' },
  { key: 'showExtracurriculars', label: 'Prestasi & Ekstrakurikuler', desc: 'Foto sorotan & daftar ekskul' },
  { key: 'showFoundation', label: 'Jejaring Yayasan', desc: 'Daftar unit jenjang yayasan' },
  { key: 'showNews', label: 'Berita Terbaru', desc: '3 artikel terbaru berfilter kategori' },
  { key: 'showGallery', label: 'Galeri Madrasah', desc: 'Grid foto suasana & lightbox' },
  { key: 'showPpdbBanner', label: 'Banner Ajakan PPDB', desc: 'CTA penutup & 4 langkah alur' },
  { key: 'showFloatingWa', label: 'Tombol WhatsApp Mengambang', desc: 'Shortcut kanan bawah website' },
];

export function DashboardSection({
  onSelectSection,
  onOpenPpdbReport,
  onOpenWebsite,
  onNotify,
}: DashboardSectionProps) {
  const { data, ppdbSubmissions, contactMessages, updateSiteData, lastSavedAt } = useSiteData();
  const pendingPpdb = ppdbSubmissions.filter((s) => (s.status ?? 'Menunggu') === 'Menunggu').length;
  const unreadMessages = contactMessages.filter((m) => !m.read).length;

  const { totalBytes } = getStorageUsageBytes();
  const quotaEstimate = 5 * 1024 * 1024;
  const usagePct = Math.min(100, Math.round((totalBytes / quotaEstimate) * 100));

  const kpis = [
    {
      label: 'Berita & Pengumuman',
      value: data.newsItems.length,
      sub: `${data.newsItems.filter((n) => n.featured).length} sorotan utama`,
      icon: Newspaper,
      target: 'berita' as AdminSectionKey,
      accent: 'bg-[#0B3B2E] text-[#DEC07A]',
    },
    {
      label: 'Galeri Foto',
      value: data.galleryItems.length,
      sub: 'Dokumentasi tampil di lightbox',
      icon: Images,
      target: 'galeri' as AdminSectionKey,
      accent: 'bg-[#115240] text-[#F4E7C1]',
    },
    {
      label: 'Program & Ekskul',
      value: data.programs.length + data.extracurriculars.length,
      sub: `${data.programs.length} program · ${data.extracurriculars.length} ekskul · ${data.facilities.length} fasilitas`,
      icon: GraduationCap,
      target: 'akademik' as AdminSectionKey,
      accent: 'bg-[#C59B42]/20 text-[#0B3B2E]',
    },
    {
      label: 'Pendaftar PPDB',
      value: ppdbSubmissions.length,
      sub: pendingPpdb > 0 ? `${pendingPpdb} menunggu verifikasi` : 'Semua telah ditinjau',
      icon: Users,
      target: 'ppdb' as AdminSectionKey,
      accent: pendingPpdb > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'Pesan Kontak Masuk',
      value: contactMessages.length,
      sub: unreadMessages > 0 ? `${unreadMessages} belum dibaca` : 'Tidak ada pesan baru',
      icon: MessageSquare,
      target: 'kontak' as AdminSectionKey,
      accent: unreadMessages > 0 ? 'bg-blue-100 text-blue-800' : 'bg-[#F3EFE4] text-[#0B3B2E]',
    },
    {
      label: 'Status PPDB Online',
      value: data.ppdbConfig.isOpen ? 'Dibuka' : 'Ditutup',
      sub: `TA ${data.ppdbConfig.academicYear}`,
      icon: FileCheck2,
      target: 'ppdb' as AdminSectionKey,
      accent: data.ppdbConfig.isOpen ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-700',
    },
  ];

  const handleToggleSection = (key: keyof SectionVisibility, next: boolean) => {
    const res = updateSiteData((prev) => ({
      ...prev,
      sectionVisibility: { ...prev.sectionVisibility, [key]: next },
    }));
    if (res.ok) onNotify(next ? 'Bagian ditampilkan di website.' : 'Bagian disembunyikan sementara.');
    else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-[#0B3B2E] bg-khatam-dark text-white p-6 sm:p-8 shadow-lg border border-[#C59B42]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DEC07A]">
            Pusat Kendali Website
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
            Assalamu’alaikum, Kelola {data.siteInfo.shortName}
          </h2>
          <p className="text-sm text-white/80 leading-relaxed">
            Seluruh teks, foto, program, berita, galeri, identitas resmi, pengaturan navigasi, hingga daftar pendaftar PPDB dapat diubah langsung dari panel ini dan langsung tayang di website.
          </p>
          {lastSavedAt && (
            <p className="text-[11px] text-[#DEC07A]/90 pt-1">
              Terakhir disimpan: pukul {lastSavedAt} WITA
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenWebsite}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            Buka Website
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onSelectSection(kpi.target)}
              className="text-left p-5 rounded-3xl bg-white border border-[#E6DFCE] hover:border-[#C59B42] hover:shadow-md transition-all flex items-start gap-4 cursor-pointer group"
            >
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${kpi.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[#4E5E57]">{kpi.label}</p>
                <p className="font-display text-2xl font-bold text-[#0B3B2E] mt-0.5">{kpi.value}</p>
                <p className="text-xs text-[#4E5E57] mt-0.5 truncate">{kpi.sub}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#C59B42] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Quick Actions + Recent PPDB */}
        <div className="xl:col-span-7 space-y-6">
          <SectionCard
            title="Pintasan Editor Cepat"
            description="Langsung menuju fitur yang paling sering diperbarui."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Analitik Pengunjung Website', key: 'analitik' as AdminSectionKey, icon: Activity },
                { label: 'Atur Broadcast Berjalan Atas', key: 'broadcast' as AdminSectionKey, icon: Megaphone },
                { label: 'Edit Hero & Sambutan Beranda', key: 'beranda' as AdminSectionKey, icon: Home },
                { label: 'Kelola Berita & Prestasi', key: 'berita' as AdminSectionKey, icon: Newspaper },
                { label: 'Unggah Foto Galeri', key: 'galeri' as AdminSectionKey, icon: Images },
                { label: 'Edit Identitas, Logo & WA', key: 'identitas' as AdminSectionKey, icon: Settings },
                { label: 'Kelola Program & Fasilitas', key: 'akademik' as AdminSectionKey, icon: BookOpen },
                { label: 'Verifikasi Pendaftar PPDB', key: 'ppdb' as AdminSectionKey, icon: Users },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onSelectSection(item.key)}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] hover:border-[#0B3B2E]/40 hover:bg-[#F3EFE4] transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-sm font-semibold text-[#0B3B2E]">
                      <Icon className="w-4 h-4 text-[#C59B42] shrink-0" />
                      {item.label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#4E5E57]" />
                  </button>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard
            title="Pendaftar PPDB Terbaru"
            description="Data masuk dari formulir pendaftaran online."
            action={
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenPpdbReport}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C59B42] hover:text-[#0B3B2E] cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Laporan PPDB
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('ppdb')}
                  className="text-xs font-bold text-[#0B3B2E] hover:underline cursor-pointer"
                >
                  Lihat Semua →
                </button>
              </div>
            }
          >
            {ppdbSubmissions.length === 0 ? (
              <p className="text-sm text-[#4E5E57] py-4">
                Belum ada pendaftar masuk melalui browser ini. Anda juga dapat menambahkan pendaftar offline secara manual di menu <strong>PPDB & Pendaftar</strong>.
              </p>
            ) : (
              <div className="divide-y divide-[#E6DFCE]">
                {ppdbSubmissions.slice(0, 5).map((s) => (
                  <div key={s.regNumber} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B3B2E] truncate">{s.fullName}</p>
                      <p className="text-xs text-[#4E5E57]">
                        {s.regNumber} · {s.originSchool} · {s.boardingChoice}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        s.status === 'Diterima'
                          ? 'bg-emerald-100 text-emerald-800'
                          : s.status === 'Diverifikasi'
                          ? 'bg-blue-100 text-blue-800'
                          : s.status === 'Cadangan'
                          ? 'bg-stone-200 text-stone-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {s.status ?? 'Menunggu'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Section Visibility + Storage */}
        <div className="xl:col-span-5 space-y-6">
          <SectionCard
            title="Tampilan Bagian Beranda"
            description="Aktifkan atau sembunyikan pita broadcast & blok halaman utama secara instan."
          >
            <div className="space-y-2.5">
              <ToggleSwitch
                checked={data.broadcastConfig.enabled}
                onChange={(next) => {
                  const res = updateSiteData((prev) => ({
                    ...prev,
                    broadcastConfig: { ...prev.broadcastConfig, enabled: next },
                  }));
                  if (res.ok)
                    onNotify(next ? 'Broadcast berjalan diaktifkan.' : 'Broadcast berjalan disembunyikan.');
                  else onNotify(res.error ?? 'Gagal menyimpan.');
                }}
                label="Pengumuman Broadcast Berjalan (Atas)"
                description="Pita teks berjalan di atas navigasi seluruh halaman"
              />
              {SECTION_TOGGLES.map((t) => (
                <ToggleSwitch
                  key={t.key}
                  checked={data.sectionVisibility[t.key]}
                  onChange={(next) => handleToggleSection(t.key, next)}
                  label={t.label}
                  description={t.desc}
                />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Penyimpanan Lokal Browser" description="Estimasi pemakaian kuota ~5 MB.">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[#0B3B2E]">
                  <HardDrive className="w-4 h-4 text-[#C59B42]" />
                  {formatBytes(totalBytes)} terpakai
                </span>
                <span className="text-[#4E5E57]">{usagePct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F3EFE4] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    usagePct > 80 ? 'bg-red-500' : usagePct > 55 ? 'bg-[#C59B42]' : 'bg-[#0B3B2E]'
                  }`}
                  style={{ width: `${Math.max(2, usagePct)}%` }}
                />
              </div>
              <p className="text-[11px] text-[#4E5E57] leading-relaxed">
                Untuk publikasi permanen ke semua pengunjung di internet (lintas perangkat), unduh file <strong>schoolData.ts</strong> atau <strong>Backup JSON</strong> di menu <strong>Akun & Backup</strong>.
              </p>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
