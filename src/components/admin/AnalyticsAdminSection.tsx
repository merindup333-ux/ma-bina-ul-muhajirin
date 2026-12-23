import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Download,
  Eye,
  Globe,
  Laptop,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { AnalyticsEventType, AnalyticsRange, AnalyticsReport } from '../../types';
import {
  buildLocalAnalyticsReport,
  clearLocalAnalytics,
  downloadAnalyticsCsv,
} from '../../utils/analytics';
import { ConfirmModal, SecondaryButton, SectionCard } from './AdminUI';

const PAGE_LABELS: Record<string, string> = {
  beranda: 'Beranda',
  profil: 'Profil Madrasah',
  akademik: 'Akademik & Program',
  berita: 'Berita & Prestasi',
  galeri: 'Galeri Foto',
  ppdb: 'PPDB Online',
  kontak: 'Kontak & Lokasi',
};

const DEVICE_LABELS: Record<string, { label: string; icon: typeof Smartphone }> = {
  mobile: { label: 'HP / Mobile', icon: Smartphone },
  desktop: { label: 'Komputer / Laptop', icon: Laptop },
  tablet: { label: 'Tablet', icon: Tablet },
};

const EVENT_LABELS: Record<AnalyticsEventType, { label: string; cls: string }> = {
  pageview: { label: 'Kunjungan', cls: 'bg-[#0B3B2E]/10 text-[#0B3B2E]' },
  article_read: { label: 'Baca Artikel', cls: 'bg-blue-50 text-blue-800 border border-blue-200' },
  wa_click: { label: 'Klik WA', cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200' },
  ppdb_submit: { label: 'Daftar PPDB', cls: 'bg-amber-100 text-amber-900 border border-amber-200' },
};

const RANGE_OPTIONS: { key: AnalyticsRange; label: string }[] = [
  { key: '7d', label: '7 Hari' },
  { key: '30d', label: '30 Hari' },
  { key: '90d', label: '90 Hari' },
  { key: 'all', label: 'Semua Waktu' },
];

export function AnalyticsAdminSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { storageMode } = useSiteData();
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const loadReport = useCallback(
    async (targetRange: AnalyticsRange, silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        if (storageMode === 'neon') {
          const res = await fetch(`/api/analytics?range=${targetRange}`, {
            credentials: 'include',
            cache: 'no-store',
          });
          if (res.ok) {
            const json = (await res.json()) as { ok: boolean; report?: AnalyticsReport };
            if (json.ok && json.report) {
              setReport(json.report);
              return;
            }
          }
        }
        setReport(buildLocalAnalyticsReport(targetRange));
      } catch {
        setReport(buildLocalAnalyticsReport(targetRange));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [storageMode]
  );

  useEffect(() => {
    void loadReport(range);
  }, [range, loadReport]);

  // Auto-refresh every 30s while visible
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadReport(range, true);
      }
    }, 30000);
    return () => window.clearInterval(timer);
  }, [range, loadReport]);

  const handleReset = async () => {
    clearLocalAnalytics();
    if (storageMode === 'neon') {
      try {
        const res = await fetch('/api/analytics', {
          method: 'DELETE',
          credentials: 'include',
        });
        if (!res.ok) {
          onNotify('Gagal mereset data analitik di server.');
          return;
        }
      } catch {
        onNotify('Koneksi terputus saat mereset analitik.');
        return;
      }
    }
    onNotify('Data analitik pengunjung berhasil direset.');
    void loadReport(range, true);
  };

  const summary = report?.summary ?? {
    totalPageviews: 0,
    uniqueVisitors: 0,
    totalSessions: 0,
    todayPageviews: 0,
    todayVisitors: 0,
    onlineNow: 0,
    pagesPerSession: 0,
    articleReads: 0,
    waClicks: 0,
    ppdbSubmits: 0,
  };

  const daily = report?.daily ?? [];
  const maxDaily = Math.max(1, ...daily.map((d) => d.pageviews));
  const totalDeviceSessions = Math.max(
    1,
    (report?.devices ?? []).reduce((a, b) => a + b.count, 0)
  );
  const totalBrowserSessions = Math.max(
    1,
    (report?.browsers ?? []).reduce((a, b) => a + b.count, 0)
  );
  const totalRefSessions = Math.max(
    1,
    (report?.referrers ?? []).reduce((a, b) => a + b.count, 0)
  );
  const maxPageViews = Math.max(1, ...(report?.topPages ?? []).map((p) => p.views));

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <SectionCard
        title="Analitik Pengunjung Website"
        description="Statistik kunjungan dan interaksi halaman secara real-time (zona waktu WITA / Asia/Makassar)."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {summary.onlineNow} aktif (5 mnt)
            </span>
            <SecondaryButton onClick={() => void loadReport(range, true)} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Segarkan
            </SecondaryButton>
            <SecondaryButton
              disabled={!report || summary.totalPageviews === 0}
              onClick={() => {
                if (!report) return;
                downloadAnalyticsCsv(report);
                onNotify('File CSV analitik berhasil diunduh.');
              }}
            >
              <Download className="w-4 h-4" />
              Ekspor CSV
            </SecondaryButton>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 bg-[#F3EFE4] p-1 rounded-2xl border border-[#E6DFCE]">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRange(opt.key)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  range === opt.key
                    ? 'bg-[#0B3B2E] text-white shadow-sm'
                    : 'text-[#4E5E57] hover:text-[#0B3B2E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#4E5E57]">
            Sumber data:{' '}
            <strong className="text-[#0B3B2E]">
              {report?.source === 'neon' ? 'Neon Postgres (Semua Perangkat)' : 'Penyimpanan Lokal Browser'}
            </strong>
          </p>
        </div>
      </SectionCard>

      {loading && !report ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-[#E6DFCE] text-sm text-[#4E5E57]">
          Memuat statistik pengunjung...
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            {[
              {
                label: 'Tayangan Halaman',
                value: summary.totalPageviews.toLocaleString('id-ID'),
                sub: `${summary.todayPageviews} hari ini`,
                cls: 'bg-[#0B3B2E] text-white',
                icon: Eye,
              },
              {
                label: 'Pengunjung Unik',
                value: summary.uniqueVisitors.toLocaleString('id-ID'),
                sub: `${summary.todayVisitors} hari ini`,
                cls: 'bg-[#F3EFE4] text-[#0B3B2E] border border-[#E6DFCE]',
                icon: Users,
              },
              {
                label: 'Sesi Kunjungan',
                value: summary.totalSessions.toLocaleString('id-ID'),
                sub: `${summary.pagesPerSession} hal / sesi`,
                cls: 'bg-white text-[#0B3B2E] border border-[#E6DFCE]',
                icon: Activity,
              },
              {
                label: 'Artikel Dibaca',
                value: summary.articleReads.toLocaleString('id-ID'),
                sub: 'Buka modal berita',
                cls: 'bg-blue-50 text-blue-900 border border-blue-200',
                icon: BookOpen,
              },
              {
                label: 'Klik WhatsApp',
                value: summary.waClicks.toLocaleString('id-ID'),
                sub: 'Tombol WA mengambang',
                cls: 'bg-emerald-50 text-emerald-900 border border-emerald-200',
                icon: MessageCircle,
              },
              {
                label: 'Kirim Form PPDB',
                value: summary.ppdbSubmits.toLocaleString('id-ID'),
                sub: 'Konversi pendaftar',
                cls: 'bg-amber-50 text-amber-900 border border-amber-200',
                icon: UserPlus,
              },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`p-4 rounded-2xl ${k.cls} flex flex-col justify-between gap-2`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold opacity-80 leading-tight">{k.label}</p>
                    <Icon className="w-4 h-4 opacity-75 shrink-0" />
                  </div>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl font-bold leading-none">
                      {k.value}
                    </p>
                    <p className="text-[11px] opacity-75 mt-1">{k.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Daily Trend Chart */}
          <SectionCard
            title={`Tren Kunjungan Harian (${daily.length} Hari Terakhir)`}
            description="Perbandingan jumlah tayangan halaman (hijau) dan pengunjung unik (emas)."
            action={
              <div className="flex items-center gap-4 text-[11px] font-semibold text-[#4E5E57]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0B3B2E]" /> Tayangan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#C59B42]" /> Pengunjung Unik
                </span>
              </div>
            }
          >
            <div className="overflow-x-auto pb-2">
              <div
                className={`h-52 flex items-end justify-between gap-1.5 pt-6 ${
                  daily.length > 14 ? 'min-w-[680px]' : 'w-full'
                }`}
              >
                {daily.map((d) => {
                  const viewH = d.pageviews > 0 ? Math.max(8, Math.round((d.pageviews / maxDaily) * 100)) : 3;
                  const visH = d.visitors > 0 ? Math.max(6, Math.round((d.visitors / maxDaily) * 100)) : 0;
                  return (
                    <div
                      key={d.date}
                      title={`${d.label}: ${d.pageviews} tayangan · ${d.visitors} pengunjung unik`}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0 group"
                    >
                      {d.pageviews > 0 && (
                        <span className="text-[9px] font-bold text-[#0B3B2E] leading-none">
                          {d.pageviews}
                        </span>
                      )}
                      <div className="w-full flex items-end justify-center gap-[2px] flex-1 max-w-[34px]">
                        <div
                          style={{ height: `${viewH}%` }}
                          className={`flex-1 rounded-t-md transition-all ${
                            d.pageviews > 0
                              ? 'bg-[#0B3B2E] group-hover:bg-[#115240]'
                              : 'bg-[#E6DFCE]'
                          }`}
                        />
                        {d.visitors > 0 && (
                          <div
                            style={{ height: `${visH}%` }}
                            className="flex-1 rounded-t-md bg-[#C59B42] group-hover:bg-[#DEC07A] transition-all"
                          />
                        )}
                      </div>
                      <span className="text-[9px] text-[#4E5E57] truncate w-full text-center">
                        {daily.length <= 7 ? d.label : d.label.split(' ')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </SectionCard>

          {/* Breakdown Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Popular Pages */}
            <div className="lg:col-span-6">
              <SectionCard
                title="Halaman Paling Banyak Dikunjungi"
                description="Berdasarkan jumlah tayangan halaman pada periode terpilih."
              >
                {(report?.topPages ?? []).length === 0 ? (
                  <p className="text-sm text-[#4E5E57] py-4">Belum ada data kunjungan halaman.</p>
                ) : (
                  <div className="space-y-3.5">
                    {(report?.topPages ?? []).map((p) => {
                      const pctWidth = Math.max(4, Math.round((p.views / maxPageViews) * 100));
                      return (
                        <div key={p.pageKey} className="space-y-1">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-bold text-[#0B3B2E]">
                              {PAGE_LABELS[p.pageKey] ?? p.pageKey}
                            </span>
                            <span className="text-[#4E5E57]">
                              <strong className="text-[#0B3B2E]">{p.views}</strong> tayangan ·{' '}
                              {p.visitors} unik
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F3EFE4] overflow-hidden">
                            <div
                              style={{ width: `${pctWidth}%` }}
                              className="h-full rounded-full bg-[#0B3B2E]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>
            </div>

            {/* Traffic Sources */}
            <div className="lg:col-span-6">
              <SectionCard
                title="Sumber Kunjungan (Referrer)"
                description="Asal pengunjung sebelum membuka website madrasah."
              >
                {(report?.referrers ?? []).length === 0 ? (
                  <p className="text-sm text-[#4E5E57] py-4">Belum ada data sumber kunjungan.</p>
                ) : (
                  <div className="space-y-3.5">
                    {(report?.referrers ?? []).map((r) => {
                      const pct = Math.round((r.count / totalRefSessions) * 100);
                      return (
                        <div key={r.referrerHost} className="space-y-1">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-bold text-[#0B3B2E] inline-flex items-center gap-1.5 truncate">
                              <Globe className="w-3.5 h-3.5 text-[#C59B42] shrink-0" />
                              {r.referrerHost}
                            </span>
                            <span className="text-[#4E5E57] shrink-0">
                              <strong className="text-[#0B3B2E]">{r.count}</strong> sesi ({pct}%)
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F3EFE4] overflow-hidden">
                            <div
                              style={{ width: `${Math.max(4, pct)}%` }}
                              className="h-full rounded-full bg-[#C59B42]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Devices */}
            <SectionCard title="Perangkat Pengunjung">
              {(report?.devices ?? []).length === 0 ? (
                <p className="text-xs text-[#4E5E57]">Belum ada data perangkat.</p>
              ) : (
                <div className="space-y-3">
                  {(report?.devices ?? []).map((d) => {
                    const meta = DEVICE_LABELS[d.deviceType] ?? {
                      label: d.deviceType,
                      icon: Laptop,
                    };
                    const Icon = meta.icon;
                    const pct = Math.round((d.count / totalDeviceSessions) * 100);
                    return (
                      <div key={d.deviceType} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-2 font-semibold text-[#0B3B2E]">
                            <Icon className="w-3.5 h-3.5 text-[#C59B42]" />
                            {meta.label}
                          </span>
                          <span className="font-bold text-[#0B3B2E]">
                            {d.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F3EFE4] overflow-hidden">
                          <div
                            style={{ width: `${Math.max(4, pct)}%` }}
                            className="h-full rounded-full bg-[#0B3B2E]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            {/* Browsers */}
            <SectionCard title="Browser Pengunjung">
              {(report?.browsers ?? []).length === 0 ? (
                <p className="text-xs text-[#4E5E57]">Belum ada data browser.</p>
              ) : (
                <div className="space-y-3">
                  {(report?.browsers ?? []).map((b) => {
                    const pct = Math.round((b.count / totalBrowserSessions) * 100);
                    return (
                      <div key={b.browser} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#0B3B2E]">{b.browser}</span>
                          <span className="font-bold text-[#0B3B2E]">
                            {b.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F3EFE4] overflow-hidden">
                          <div
                            style={{ width: `${Math.max(4, pct)}%` }}
                            className="h-full rounded-full bg-[#115240]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            {/* Top Articles Read */}
            <SectionCard title="Berita Paling Banyak Dibaca">
              {(report?.topArticles ?? []).length === 0 ? (
                <p className="text-xs text-[#4E5E57]">Belum ada artikel yang dibuka pengunjung.</p>
              ) : (
                <ol className="space-y-2.5 text-xs">
                  {(report?.topArticles ?? []).map((a, idx) => (
                    <li
                      key={a.title}
                      className="flex items-start justify-between gap-2 pb-2 border-b border-[#E6DFCE]/70 last:border-0"
                    >
                      <span className="text-[#18221E] leading-snug">
                        <strong className="text-[#C59B42] mr-1.5">{idx + 1}.</strong>
                        {a.title}
                      </span>
                      <span className="font-bold text-[#0B3B2E] shrink-0">{a.reads}×</span>
                    </li>
                  ))}
                </ol>
              )}
            </SectionCard>
          </div>

          {/* Recent Activity Log */}
          <SectionCard
            title="Aktivitas Pengunjung Terbaru"
            description="20 interaksi anonim terakhir di halaman publik (tidak melacak Panel Admin)."
          >
            {(report?.recent ?? []).length === 0 ? (
              <p className="text-sm text-[#4E5E57] py-4">
                Belum ada aktivitas terekam. Kunjungi halaman publik website untuk melihat data masuk secara otomatis.
              </p>
            ) : (
              <div className="overflow-x-auto -mx-6 px-6">
                <table className="w-full text-xs text-left min-w-[680px]">
                  <thead>
                    <tr className="border-b border-[#E6DFCE] text-[11px] uppercase tracking-wider text-[#4E5E57]">
                      <th className="py-2.5 pr-4">Waktu (WITA)</th>
                      <th className="py-2.5 pr-4">Aksi</th>
                      <th className="py-2.5 pr-4">Halaman / Detail</th>
                      <th className="py-2.5 pr-4">Perangkat & Browser</th>
                      <th className="py-2.5">Sumber</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DFCE]">
                    {(report?.recent ?? []).map((ev) => {
                      const badge = EVENT_LABELS[ev.eventType] ?? EVENT_LABELS.pageview;
                      return (
                        <tr key={ev.id} className="hover:bg-[#FBF9F4]">
                          <td className="py-2.5 pr-4 text-[#4E5E57] whitespace-nowrap">
                            {new Date(ev.createdAt).toLocaleString('id-ID', {
                              timeZone: 'Asia/Makassar',
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-2.5 pr-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badge.cls}`}>
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-2.5 pr-4 text-[#0B3B2E] font-medium">
                            {PAGE_LABELS[ev.pageKey] ?? ev.pageKey}
                            {ev.metaLabel && (
                              <div className="text-[11px] font-normal text-[#4E5E57] truncate max-w-[260px]">
                                {ev.metaLabel}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 pr-4 text-[#4E5E57] capitalize">
                            {ev.deviceType} · {ev.browser}
                          </td>
                          <td className="py-2.5 text-[#4E5E57]">{ev.referrerHost}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>

          {/* Privacy Note */}
          <div className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] flex items-start gap-3 text-xs text-[#4E5E57]">
            <ShieldCheck className="w-4 h-4 text-[#0B3B2E] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[#0B3B2E]">Ramah Privasi:</strong> Analitik ini menggunakan ID sesi anonim di browser pengunjung tanpa menyimpan alamat IP, nama, ataupun cookie pelacakan lintas situs. Kunjungan bot otomatis disaring dan halaman Panel Admin tidak dihitung sebagai trafik pengunjung.
            </p>
          </div>
        </>
      )}

      <ConfirmModal
        open={confirmReset}
        title="Reset Data Analitik?"
        confirmLabel="Ya, Reset Data"
        message="Seluruh riwayat kunjungan dan statistik pengunjung akan dihapus permanen. Konten website dan data pendaftar PPDB tidak ikut terhapus."
        onConfirm={() => void handleReset()}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
