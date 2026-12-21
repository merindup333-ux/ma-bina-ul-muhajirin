import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Copy,
  Download,
  Globe,
  MessageCircle,
  Printer,
  RefreshCw,
  School,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { PpdbSource, PpdbStatus, PpdbSubmission } from '../../types';
import { downloadPpdbCsv } from '../../utils/storage';
import { PrimaryButton, SecondaryButton, SectionCard } from './AdminUI';

type DateRangePreset = 'semua' | 'hari_ini' | '7_hari' | '30_hari' | 'kustom';

function getItemDate(s: PpdbSubmission): Date | null {
  if (s.createdAt) {
    const d = new Date(s.createdAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function PpdbReportTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, ppdbSubmissions, refreshInboxes, storageMode } = useSiteData();
  const [datePreset, setDatePreset] = useState<DateRangePreset>('semua');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | PpdbStatus>('Semua');
  const [sourceFilter, setSourceFilter] = useState<'Semua' | PpdbSource>('Semua');
  const [boardingFilter, setBoardingFilter] = useState<'Semua' | string>('Semua');
  const [refreshing, setRefreshing] = useState(false);

  // Auto-sync latest registrants from Neon Postgres whenever report tab opens
  useEffect(() => {
    if (storageMode === 'neon') {
      void refreshInboxes();
    }
  }, [storageMode, refreshInboxes]);

  const todayYmd = toYmd(new Date());

  const boardingValues = useMemo(() => {
    const set = new Set<string>(data.ppdbConfig.boardingOptions);
    ppdbSubmissions.forEach((s) => {
      if (s.boardingChoice) set.add(s.boardingChoice);
    });
    return Array.from(set);
  }, [data.ppdbConfig.boardingOptions, ppdbSubmissions]);

  const filtered = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return ppdbSubmissions.filter((s) => {
      const st = s.status ?? 'Menunggu';
      if (statusFilter !== 'Semua' && st !== statusFilter) return false;
      const src: PpdbSource = s.source === 'manual' ? 'manual' : 'website';
      if (sourceFilter !== 'Semua' && src !== sourceFilter) return false;
      if (boardingFilter !== 'Semua' && s.boardingChoice !== boardingFilter) return false;

      if (datePreset !== 'semua') {
        const dt = getItemDate(s);
        if (!dt) return false;
        const ts = dt.getTime();
        if (datePreset === 'hari_ini' && toYmd(dt) !== todayYmd) return false;
        if (datePreset === '7_hari' && ts < startOfToday - 6 * 86400000) return false;
        if (datePreset === '30_hari' && ts < startOfToday - 29 * 86400000) return false;
        if (datePreset === 'kustom') {
          if (customFrom) {
            const fromTs = new Date(`${customFrom}T00:00:00`).getTime();
            if (ts < fromTs) return false;
          }
          if (customTo) {
            const toTs = new Date(`${customTo}T23:59:59.999`).getTime();
            if (ts > toTs) return false;
          }
        }
      }
      return true;
    });
  }, [ppdbSubmissions, statusFilter, sourceFilter, boardingFilter, datePreset, customFrom, customTo, todayYmd]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const todayCount = ppdbSubmissions.filter((s) => {
      const dt = getItemDate(s);
      return dt ? toYmd(dt) === todayYmd : false;
    }).length;
    const fromWebsite = filtered.filter((s) => (s.source ?? 'website') === 'website').length;
    const fromManual = total - fromWebsite;
    const menunggu = filtered.filter((s) => (s.status ?? 'Menunggu') === 'Menunggu').length;
    const diverifikasi = filtered.filter((s) => s.status === 'Diverifikasi').length;
    const diterima = filtered.filter((s) => s.status === 'Diterima').length;
    const cadangan = filtered.filter((s) => s.status === 'Cadangan').length;
    const male = filtered.filter((s) => s.gender === 'Laki-laki').length;
    const female = filtered.filter((s) => s.gender === 'Perempuan').length;

    const byProgram = new Map<string, number>();
    const byBoarding = new Map<string, number>();
    const bySchool = new Map<string, number>();
    for (const s of filtered) {
      byProgram.set(s.programTrack || 'Lainnya', (byProgram.get(s.programTrack || 'Lainnya') ?? 0) + 1);
      byBoarding.set(
        s.boardingChoice || 'Belum diisi',
        (byBoarding.get(s.boardingChoice || 'Belum diisi') ?? 0) + 1
      );
      const schoolKey = (s.originSchool || 'Tidak diketahui').trim();
      bySchool.set(schoolKey, (bySchool.get(schoolKey) ?? 0) + 1);
    }

    const programList = Array.from(byProgram.entries()).sort((a, b) => b[1] - a[1]);
    const boardingList = Array.from(byBoarding.entries()).sort((a, b) => b[1] - a[1]);
    const schoolList = Array.from(bySchool.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);

    // 14-day daily trend chart
    const daily: { key: string; label: string; count: number }[] = [];
    const now = new Date();
    const countMap = new Map<string, number>();
    for (const s of filtered) {
      const dt = getItemDate(s);
      if (dt) {
        const k = toYmd(dt);
        countMap.set(k, (countMap.get(k) ?? 0) + 1);
      }
    }
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = toYmd(d);
      daily.push({
        key,
        label: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        count: countMap.get(key) ?? 0,
      });
    }
    const maxDaily = Math.max(1, ...daily.map((d) => d.count));

    return {
      total,
      todayCount,
      fromWebsite,
      fromManual,
      menunggu,
      diverifikasi,
      diterima,
      cadangan,
      male,
      female,
      programList,
      boardingList,
      schoolList,
      daily,
      maxDaily,
    };
  }, [filtered, ppdbSubmissions, todayYmd]);

  const pct = (val: number, total = stats.total) =>
    total > 0 ? Math.round((val / total) * 100) : 0;

  const periodLabel = useMemo(() => {
    switch (datePreset) {
      case 'hari_ini':
        return `Hari Ini (${new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })})`;
      case '7_hari':
        return '7 Hari Terakhir';
      case '30_hari':
        return '30 Hari Terakhir';
      case 'kustom':
        return `${customFrom || 'Awal'} s.d. ${customTo || 'Sekarang'}`;
      default:
        return 'Seluruh Periode';
    }
  }, [datePreset, customFrom, customTo]);

  const buildReportSummaryText = () => {
    const lines = [
      `*LAPORAN PPDB ${data.siteInfo.officialName.toUpperCase()}*`,
      `Tahun Ajaran: ${data.ppdbConfig.academicYear}`,
      `Periode: ${periodLabel}`,
      `Filter Status: ${statusFilter} | Sumber: ${sourceFilter === 'Semua' ? 'Semua' : sourceFilter === 'website' ? 'Website' : 'Manual'}`,
      `Dicetak: ${new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}`,
      ``,
      `📊 *RINGKASAN PENDAFTAR*`,
      `• Total Pendaftar: ${stats.total} orang (Hari ini: ${stats.todayCount})`,
      `• Daftar via Website: ${stats.fromWebsite} | Input Manual: ${stats.fromManual}`,
      `• Jenis Kelamin: Laki-laki ${stats.male} (${pct(stats.male)}%) · Perempuan ${stats.female} (${pct(stats.female)}%)`,
      ``,
      `📋 *STATUS VERIFIKASI*`,
      `• Menunggu: ${stats.menunggu}`,
      `• Diverifikasi: ${stats.diverifikasi}`,
      `• Diterima: ${stats.diterima}`,
      `• Cadangan: ${stats.cadangan}`,
      ``,
      `🏠 *STATUS TEMPAT TINGGAL*`,
      ...stats.boardingList.map(([k, v]) => `• ${k}: ${v} (${pct(v)}%)`),
      ``,
      `🎓 *PILIHAN PROGRAM*`,
      ...stats.programList.map(([k, v]) => `• ${k}: ${v} (${pct(v)}%)`),
    ];
    if (stats.schoolList.length > 0) {
      lines.push(
        ``,
        `🏫 *ASAL SEKOLAH TERBANYAK*`,
        ...stats.schoolList.slice(0, 5).map(([k, v], i) => `${i + 1}. ${k}: ${v} siswa`)
      );
    }
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildReportSummaryText());
      onNotify('Ringkasan laporan PPDB disalin ke clipboard.');
    } catch {
      onNotify('Tidak dapat menyalin otomatis; gunakan tombol Kirim WA.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const added = await refreshInboxes();
      onNotify(
        added > 0
          ? `${added} pendaftar baru ditemukan dari database Neon!`
          : 'Data laporan PPDB sudah terbaru.'
      );
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar & Filters (hidden when printing) */}
      <SectionCard
        className="no-print"
        title="Filter & Ekspor Laporan PPDB"
        description={`Pantau pendaftar yang masuk melalui website (${storageMode === 'neon' ? 'sinkron otomatis dari Neon Postgres tiap 20 detik' : 'mode lokal browser'}).`}
        action={
          <div className="flex flex-wrap gap-2">
            <SecondaryButton onClick={handleRefresh} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Segarkan
            </SecondaryButton>
            <SecondaryButton onClick={handleCopySummary} disabled={stats.total === 0}>
              <Copy className="w-4 h-4" />
              Salin Rekap
            </SecondaryButton>
            <a
              href={`https://wa.me/${data.siteInfo.whatsappNumber}?text=${encodeURIComponent(
                buildReportSummaryText()
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Kirim WA
            </a>
            <SecondaryButton
              disabled={filtered.length === 0}
              onClick={() => {
                downloadPpdbCsv(filtered);
                onNotify(`CSV (${filtered.length} pendaftar) berhasil diunduh.`);
              }}
            >
              <Download className="w-4 h-4" />
              Ekspor CSV
            </SecondaryButton>
            <PrimaryButton onClick={() => window.print()}>
              <Printer className="w-4 h-4 text-[#DEC07A]" />
              Cetak / PDF
            </PrimaryButton>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold text-[#0B3B2E] mb-1">Periode Waktu</label>
            <select
              value={datePreset}
              onChange={(e) => setDatePreset(e.target.value as DateRangePreset)}
              className="w-full px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm"
            >
              <option value="semua">Seluruh Periode</option>
              <option value="hari_ini">Hari Ini</option>
              <option value="7_hari">7 Hari Terakhir</option>
              <option value="30_hari">30 Hari Terakhir</option>
              <option value="kustom">Pilih Rentang Tanggal</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#0B3B2E] mb-1">Sumber Daftar</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'Semua' | PpdbSource)}
              className="w-full px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm"
            >
              <option value="Semua">Semua Sumber</option>
              <option value="website">Daftar via Website Online</option>
              <option value="manual">Input Manual Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#0B3B2E] mb-1">Status Verifikasi</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'Semua' | PpdbStatus)}
              className="w-full px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm"
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diverifikasi">Diverifikasi</option>
              <option value="Diterima">Diterima</option>
              <option value="Cadangan">Cadangan</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#0B3B2E] mb-1">Status Tempat Tinggal</label>
            <select
              value={boardingFilter}
              onChange={(e) => setBoardingFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm"
            >
              <option value="Semua">Semua Pilihan</option>
              {boardingValues.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {datePreset === 'kustom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-3.5 pt-3.5 border-t border-[#E6DFCE]">
            <div>
              <label className="block text-[11px] font-bold text-[#0B3B2E] mb-1">Dari Tanggal</label>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#0B3B2E] mb-1">Sampai Tanggal</label>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm"
              />
            </div>
          </div>
        )}
      </SectionCard>

      {/* Printable Official Report Wrapper */}
      <div className="bg-white rounded-3xl border border-[#E6DFCE] shadow-sm p-6 sm:p-8 space-y-8 print-report">
        {/* Official Report Kop Surat (always visible on print, clean header on screen) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[#0B3B2E]">
          <div className="flex items-center gap-4">
            <img
              src={data.siteInfo.logoImage || '/images/logo-ma.jpg'}
              alt={`Logo ${data.siteInfo.officialName}`}
              className="h-16 w-16 rounded-2xl object-contain border border-[#C59B42]/40 p-1 bg-white shrink-0"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C59B42]">
                {data.siteInfo.foundation}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B3B2E] leading-tight">
                Laporan Penerimaan Peserta Didik Baru (PPDB)
              </h2>
              <p className="text-xs text-[#4E5E57] mt-0.5">
                {data.siteInfo.officialName} · NPSN {data.siteInfo.npsn} · NSM {data.siteInfo.nsm}
              </p>
              <p className="text-[11px] text-[#4E5E57]">{data.siteInfo.addressShort}</p>
            </div>
          </div>
          <div className="text-xs text-[#4E5E57] sm:text-right shrink-0 space-y-0.5 bg-[#FBF9F4] sm:bg-transparent p-3 sm:p-0 rounded-xl">
            <p className="font-bold text-[#0B3B2E]">TA {data.ppdbConfig.academicYear}</p>
            <p>Periode: {periodLabel}</p>
            <p>
              Dicetak:{' '}
              {new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Pendaftar', value: stats.total, sub: `${stats.todayCount} hari ini`, cls: 'bg-[#0B3B2E] text-white', icon: Users },
            { label: 'Via Website', value: stats.fromWebsite, sub: `${stats.fromManual} input manual`, cls: 'bg-[#F3EFE4] text-[#0B3B2E]', icon: Globe },
            { label: 'Menunggu', value: stats.menunggu, sub: `${pct(stats.menunggu)}%`, cls: 'bg-amber-50 text-amber-900 border border-amber-200', icon: BarChart3 },
            { label: 'Diverifikasi', value: stats.diverifikasi, sub: `${pct(stats.diverifikasi)}%`, cls: 'bg-blue-50 text-blue-900 border border-blue-200', icon: UserCheck },
            { label: 'Diterima', value: stats.diterima, sub: `${pct(stats.diterima)}%`, cls: 'bg-emerald-50 text-emerald-900 border border-emerald-200', icon: UserCheck },
            { label: 'Cadangan', value: stats.cadangan, sub: `${pct(stats.cadangan)}%`, cls: 'bg-stone-100 text-stone-800 border border-stone-200', icon: School },
          ].map((k) => (
            <div key={k.label} className={`p-4 rounded-2xl ${k.cls}`}>
              <p className="text-[11px] font-semibold opacity-80">{k.label}</p>
              <p className="font-display text-2xl sm:text-3xl font-bold mt-1">{k.value}</p>
              <p className="text-[11px] opacity-75 mt-0.5">{k.sub}</p>
            </div>
          ))}
        </div>

        {/* Visual Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Daily Trend Bar Chart */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#0B3B2E]">
                  Tren Pendaftaran Harian (14 Hari Terakhir)
                </h3>
                <p className="text-xs text-[#4E5E57]">Jumlah pendaftar per tanggal masuk.</p>
              </div>
              <span className="text-xs font-bold text-[#0B3B2E] px-2.5 py-1 rounded-full bg-white border border-[#E6DFCE]">
                Total: {stats.daily.reduce((a, b) => a + b.count, 0)}
              </span>
            </div>

            <div className="h-44 flex items-end justify-between gap-1.5 pt-4">
              {stats.daily.map((d) => {
                const heightPct = d.count > 0 ? Math.max(12, Math.round((d.count / stats.maxDaily) * 100)) : 4;
                return (
                  <div key={d.key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
                    {d.count > 0 && (
                      <span className="text-[10px] font-bold text-[#0B3B2E] leading-none">
                        {d.count}
                      </span>
                    )}
                    <div
                      title={`${d.label}: ${d.count} pendaftar`}
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[28px] rounded-t-lg transition-all ${
                        d.count > 0 ? 'bg-[#0B3B2E]' : 'bg-[#E6DFCE]'
                      }`}
                    />
                    <span className="text-[9px] text-[#4E5E57] truncate w-full text-center">
                      {d.label.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gender & Status Distribution */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#0B3B2E] mb-3">
                Distribusi Status Verifikasi
              </h3>
              <div className="h-3.5 rounded-full overflow-hidden flex bg-[#E6DFCE]">
                {stats.menunggu > 0 && (
                  <div style={{ width: `${pct(stats.menunggu)}%` }} className="bg-amber-400" title="Menunggu" />
                )}
                {stats.diverifikasi > 0 && (
                  <div style={{ width: `${pct(stats.diverifikasi)}%` }} className="bg-blue-500" title="Diverifikasi" />
                )}
                {stats.diterima > 0 && (
                  <div style={{ width: `${pct(stats.diterima)}%` }} className="bg-emerald-600" title="Diterima" />
                )}
                {stats.cadangan > 0 && (
                  <div style={{ width: `${pct(stats.cadangan)}%` }} className="bg-stone-500" title="Cadangan" />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                <span className="flex items-center gap-1.5 text-[#4E5E57]">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Menunggu ({stats.menunggu})
                </span>
                <span className="flex items-center gap-1.5 text-[#4E5E57]">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Diverifikasi ({stats.diverifikasi})
                </span>
                <span className="flex items-center gap-1.5 text-[#4E5E57]">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Diterima ({stats.diterima})
                </span>
                <span className="flex items-center gap-1.5 text-[#4E5E57]">
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-500" /> Cadangan ({stats.cadangan})
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6DFCE]">
              <h3 className="font-display text-base font-bold text-[#0B3B2E] mb-3">
                Komposisi Jenis Kelamin
              </h3>
              <div className="space-y-2.5 text-xs">
                {[
                  { label: 'Laki-laki', count: stats.male, bar: 'bg-[#0B3B2E]' },
                  { label: 'Perempuan', count: stats.female, bar: 'bg-[#C59B42]' },
                ].map((g) => (
                  <div key={g.label} className="space-y-1">
                    <div className="flex justify-between font-semibold text-[#0B3B2E]">
                      <span>{g.label}</span>
                      <span>
                        {g.count} ({pct(g.count)}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E6DFCE] overflow-hidden">
                      <div
                        style={{ width: `${pct(g.count)}%` }}
                        className={`h-full rounded-full ${g.bar}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Programs, Boarding & Origin Schools */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3">
            <h3 className="font-display text-base font-bold text-[#0B3B2E]">Pilihan Program</h3>
            {stats.programList.length === 0 ? (
              <p className="text-xs text-[#4E5E57]">Belum ada data pendaftar.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {stats.programList.map(([label, count]) => (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between gap-2 font-medium text-[#18221E]">
                      <span className="truncate">{label}</span>
                      <span className="font-bold text-[#0B3B2E] shrink-0">
                        {count} ({pct(count)}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E6DFCE] overflow-hidden">
                      <div style={{ width: `${pct(count)}%` }} className="h-full bg-[#0B3B2E] rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3">
            <h3 className="font-display text-base font-bold text-[#0B3B2E]">
              Mukim vs Non-Mukim
            </h3>
            {stats.boardingList.length === 0 ? (
              <p className="text-xs text-[#4E5E57]">Belum ada data pendaftar.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {stats.boardingList.map(([label, count]) => (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between gap-2 font-medium text-[#18221E]">
                      <span className="truncate">{label}</span>
                      <span className="font-bold text-[#0B3B2E] shrink-0">
                        {count} ({pct(count)}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E6DFCE] overflow-hidden">
                      <div style={{ width: `${pct(count)}%` }} className="h-full bg-[#C59B42] rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3">
            <h3 className="font-display text-base font-bold text-[#0B3B2E]">Asal Sekolah (Top)</h3>
            {stats.schoolList.length === 0 ? (
              <p className="text-xs text-[#4E5E57]">Belum ada data pendaftar.</p>
            ) : (
              <ol className="space-y-2 text-xs">
                {stats.schoolList.map(([school, count], idx) => (
                  <li
                    key={school}
                    className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#E6DFCE]/70 last:border-0"
                  >
                    <span className="truncate text-[#18221E]">
                      <strong className="text-[#C59B42] mr-1.5">{idx + 1}.</strong>
                      {school}
                    </span>
                    <span className="font-bold text-[#0B3B2E] shrink-0">{count} siswa</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* Full Printable Detail Table */}
        <div className="space-y-3">
          <h3 className="font-display text-lg font-bold text-[#0B3B2E]">
            Rincian Daftar Pendaftar ({filtered.length} Data)
          </h3>

          {filtered.length === 0 ? (
            <div className="py-10 text-center rounded-2xl bg-[#FBF9F4] border border-dashed border-[#C59B42]/50 text-sm text-[#4E5E57]">
              Belum ada data pendaftar pada filter periode/status ini. Saat ada calon siswa mengisi formulir PPDB di website, laporan ini otomatis terisi.
            </div>
          ) : (
            <div className="overflow-x-auto print-table-wrap">
              <table className="w-full text-xs text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="bg-[#0B3B2E] text-[#F4E7C1]">
                    <th className="py-2.5 px-3 font-bold">No</th>
                    <th className="py-2.5 px-3 font-bold">No. Registrasi</th>
                    <th className="py-2.5 px-3 font-bold">Nama Lengkap</th>
                    <th className="py-2.5 px-3 font-bold">L/P</th>
                    <th className="py-2.5 px-3 font-bold">Asal Sekolah</th>
                    <th className="py-2.5 px-3 font-bold">Program / Tinggal</th>
                    <th className="py-2.5 px-3 font-bold">WA Wali</th>
                    <th className="py-2.5 px-3 font-bold">Sumber</th>
                    <th className="py-2.5 px-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFCE]">
                  {filtered.map((s, idx) => (
                    <tr key={s.regNumber} className="even:bg-[#FBF9F4]">
                      <td className="py-2.5 px-3 font-semibold text-[#4E5E57]">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] font-semibold text-[#0B3B2E]">
                        {s.regNumber}
                        <div className="font-sans font-normal text-[10px] text-[#4E5E57]">
                          {s.submittedAt}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[#0B3B2E]">
                        {s.fullName}
                        <div className="font-normal text-[10px] text-[#4E5E57]">
                          NISN: {s.nisn || '-'}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[#18221E]">
                        {s.gender === 'Perempuan' ? 'P' : 'L'}
                      </td>
                      <td className="py-2.5 px-3 text-[#18221E]">
                        {s.originSchool}
                        <div className="text-[10px] text-[#4E5E57]">Lulus {s.graduationYear}</div>
                      </td>
                      <td className="py-2.5 px-3 text-[#18221E]">
                        {s.programTrack}
                        <div className="text-[10px] text-[#4E5E57]">{s.boardingChoice}</div>
                      </td>
                      <td className="py-2.5 px-3 text-[#18221E]">
                        {s.phone || '-'}
                        <div className="text-[10px] text-[#4E5E57]">{s.parentName || '-'}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-[#F3EFE4] text-[#0B3B2E] font-semibold text-[10px]">
                          {s.source === 'manual' ? 'Manual' : 'Website'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[#0B3B2E]">
                        {s.status ?? 'Menunggu'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Official Signature Footer (shown clearly in print) */}
        <div className="pt-8 border-t border-[#E6DFCE] grid grid-cols-2 gap-8 text-xs text-center text-[#18221E]">
          <div className="space-y-14">
            <div>
              <p className="text-[#4E5E57]">Mengetahui,</p>
              <p className="font-bold text-[#0B3B2E]">Kepala {data.siteInfo.shortName}</p>
            </div>
            <div>
              <p className="font-bold underline">{data.siteInfo.principal}</p>
            </div>
          </div>
          <div className="space-y-14">
            <div>
              <p className="text-[#4E5E57]">
                Rawa Mulia, {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
              </p>
              <p className="font-bold text-[#0B3B2E]">Ketua Panitia PPDB</p>
            </div>
            <div>
              <p className="text-[#4E5E57]">( ................................................ )</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
