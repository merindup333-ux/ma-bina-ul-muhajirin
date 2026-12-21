import { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Eye,
  MessageCircle,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { FaqItem, PpdbConfig, PpdbStatus, PpdbStep, PpdbSubmission } from '../../types';
import { downloadPpdbCsv, moveArrayItem } from '../../utils/storage';
import { PpdbReportTab } from './PpdbReportTab';
import {
  AdminModal,
  ConfirmModal,
  EmptyState,
  MoveButtons,
  PrimaryButton,
  SecondaryButton,
  SectionCard,
  SelectInput,
  StickySaveBar,
  StringListEditor,
  TabBar,
  TextArea,
  TextInput,
  ToggleSwitch,
} from './AdminUI';

type Tab = 'pendaftar' | 'laporan' | 'pengaturan' | 'alur' | 'faq';

const STATUS_BADGE: Record<PpdbStatus, string> = {
  Menunggu: 'bg-amber-100 text-amber-800 border-amber-200',
  Diverifikasi: 'bg-blue-100 text-blue-800 border-blue-200',
  Diterima: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cadangan: 'bg-stone-200 text-stone-700 border-stone-300',
};

function normalizeWaPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

export function PpdbAdminSection({
  onNotify,
  initialTab = 'pendaftar',
}: {
  onNotify: (msg: string) => void;
  initialTab?: Tab;
}) {
  const {
    data,
    saveSiteChanges,
    ppdbSubmissions,
    addPpdbSubmission,
    updatePpdbSubmission,
    deletePpdbSubmission,
  } = useSiteData();

  const [tab, setTab] = useState<Tab>(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | PpdbStatus>('Semua');
  const [selected, setSelected] = useState<PpdbSubmission | null>(null);
  const [editStatus, setEditStatus] = useState<PpdbStatus>('Menunggu');
  const [editNote, setEditNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PpdbSubmission | null>(null);
  const [manualModal, setManualModal] = useState(false);

  const [manual, setManual] = useState({
    fullName: '',
    nisn: '',
    gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
    birthPlace: '',
    birthDate: '',
    originSchool: '',
    graduationYear: data.ppdbConfig.graduationYearOptions[1] ?? '2026',
    programTrack: data.ppdbConfig.programTrackOptions[0] ?? 'Reguler + MA Soft Skill',
    boardingChoice: data.ppdbConfig.boardingOptions[0] ?? 'Non-Mukim (Pulang Pergi)',
    parentName: '',
    phone: '',
    address: '',
    notes: '',
  });

  // Drafts for settings / steps / reqs / faq
  const [cfg, setCfg] = useState<PpdbConfig>(() => JSON.parse(JSON.stringify(data.ppdbConfig)));
  const [steps, setSteps] = useState<PpdbStep[]>(() => JSON.parse(JSON.stringify(data.ppdbSteps)));
  const [reqs, setReqs] = useState<string[]>(() => [...data.ppdbRequirements]);
  const [faqs, setFaqs] = useState<FaqItem[]>(() => JSON.parse(JSON.stringify(data.ppdbFaqs)));

  useEffect(() => {
    setCfg(JSON.parse(JSON.stringify(data.ppdbConfig)));
    setSteps(JSON.parse(JSON.stringify(data.ppdbSteps)));
    setReqs([...data.ppdbRequirements]);
    setFaqs(JSON.parse(JSON.stringify(data.ppdbFaqs)));
  }, [data.ppdbConfig, data.ppdbSteps, data.ppdbRequirements, data.ppdbFaqs]);

  const dirtyConfig =
    JSON.stringify(cfg) !== JSON.stringify(data.ppdbConfig) ||
    JSON.stringify(steps) !== JSON.stringify(data.ppdbSteps) ||
    JSON.stringify(reqs) !== JSON.stringify(data.ppdbRequirements) ||
    JSON.stringify(faqs) !== JSON.stringify(data.ppdbFaqs);

  const saveAllConfig = () => {
    const res = saveSiteChanges({
      ...data,
      ppdbConfig: {
        ...cfg,
        programTrackOptions: cfg.programTrackOptions.filter((x) => x.trim()),
        graduationYearOptions: cfg.graduationYearOptions.filter((x) => x.trim()),
        boardingOptions: cfg.boardingOptions.filter((x) => x.trim()),
      },
      ppdbSteps: steps,
      ppdbRequirements: reqs.filter((r) => r.trim()),
      ppdbFaqs: faqs,
    });
    if (res.ok) onNotify('Pengaturan, alur, syarat & FAQ PPDB disimpan.');
    else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const discardAllConfig = () => {
    setCfg(JSON.parse(JSON.stringify(data.ppdbConfig)));
    setSteps(JSON.parse(JSON.stringify(data.ppdbSteps)));
    setReqs([...data.ppdbRequirements]);
    setFaqs(JSON.parse(JSON.stringify(data.ppdbFaqs)));
  };

  const pendingCount = ppdbSubmissions.filter((s) => (s.status ?? 'Menunggu') === 'Menunggu').length;

  const filtered = ppdbSubmissions.filter((s) => {
    const st = s.status ?? 'Menunggu';
    const matchStatus = statusFilter === 'Semua' || st === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.regNumber.toLowerCase().includes(q) ||
      s.originSchool.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const openDetail = (s: PpdbSubmission) => {
    setSelected(s);
    setEditStatus(s.status ?? 'Menunggu');
    setEditNote(s.adminNote ?? '');
  };

  const handleSaveDetail = () => {
    if (!selected) return;
    updatePpdbSubmission(selected.regNumber, { status: editStatus, adminNote: editNote });
    setSelected(null);
    onNotify(`Status ${selected.fullName} diperbarui menjadi ${editStatus}.`);
  };

  const handleAddManual = () => {
    if (!manual.fullName.trim() || !manual.originSchool.trim()) {
      onNotify('Nama lengkap dan asal sekolah wajib diisi.');
      return;
    }
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const prefix = data.ppdbConfig.regNumberPrefix || 'PPDB-MABUM';
    addPpdbSubmission({
      ...manual,
      regNumber: `${prefix}-${new Date().getFullYear()}-${randomCode}`,
      submittedAt: new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }),
      createdAt: new Date().toISOString(),
      source: 'manual',
      status: 'Menunggu',
      adminNote: 'Diinput manual oleh admin',
    });
    setManualModal(false);
    setManual({
      ...manual,
      fullName: '',
      nisn: '',
      birthPlace: '',
      birthDate: '',
      originSchool: '',
      parentName: '',
      phone: '',
      address: '',
      notes: '',
    });
    onNotify('Pendaftar offline berhasil ditambahkan.');
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <TabBar
          active={tab}
          onChange={setTab}
          tabs={[
            { key: 'pendaftar', label: 'Pendaftar Masuk', badge: pendingCount },
            { key: 'laporan', label: 'Laporan & Statistik' },
            { key: 'pengaturan', label: 'Status & Formulir' },
            { key: 'alur', label: 'Alur & Syarat Berkas' },
            { key: 'faq', label: `FAQ PPDB (${faqs.length})` },
          ]}
        />
      </div>

      {tab === 'laporan' && <PpdbReportTab onNotify={onNotify} />}

      {tab === 'pendaftar' && (
        <SectionCard
          title="Daftar Pendaftar PPDB"
          description="Catat, verifikasi status, hubungi pendaftar via WhatsApp, atau cetak laporan resmi."
          action={
            <div className="flex flex-wrap gap-2">
              <SecondaryButton onClick={() => setTab('laporan')}>
                <BarChart3 className="w-4 h-4 text-[#C59B42]" />
                Laporan PPDB
              </SecondaryButton>
              <SecondaryButton
                disabled={ppdbSubmissions.length === 0}
                onClick={() => {
                  downloadPpdbCsv(ppdbSubmissions);
                  onNotify('File CSV pendaftar berhasil diunduh.');
                }}
              >
                <Download className="w-4 h-4" />
                Ekspor CSV
              </SecondaryButton>
              <PrimaryButton onClick={() => setManualModal(true)}>
                <Plus className="w-4 h-4" />
                Tambah Manual
              </PrimaryButton>
            </div>
          }
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap gap-1.5">
              {(['Semua', 'Menunggu', 'Diverifikasi', 'Diterima', 'Cadangan'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#0B3B2E] text-white'
                      : 'bg-[#FBF9F4] border border-[#E6DFCE] text-[#4E5E57]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-[#4E5E57] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama / no. reg / sekolah..."
                className="w-full pl-9 pr-3 py-2 rounded-full bg-[#FBF9F4] border border-[#E6DFCE] text-xs focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/25"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="Belum ada data pendaftar"
              description="Pendaftar yang mengisi formulir PPDB di browser ini akan langsung muncul di sini. Anda juga dapat menambahkan pendaftar offline secara manual."
            />
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-sm text-left min-w-[720px]">
                <thead>
                  <tr className="border-b border-[#E6DFCE] text-[11px] uppercase tracking-wider text-[#4E5E57]">
                    <th className="py-3 pr-4">No. Registrasi</th>
                    <th className="py-3 pr-4">Calon Peserta Didik</th>
                    <th className="py-3 pr-4">Asal Sekolah</th>
                    <th className="py-3 pr-4">Program & Tinggal</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFCE]">
                  {filtered.map((s) => {
                    const status = s.status ?? 'Menunggu';
                    return (
                      <tr key={s.regNumber} className="hover:bg-[#FBF9F4]">
                        <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#0B3B2E]">
                          {s.regNumber}
                          <div className="font-sans text-[11px] font-normal text-[#4E5E57]">
                            {s.submittedAt}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-bold text-[#0B3B2E]">{s.fullName}</p>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                s.source === 'manual'
                                  ? 'bg-stone-200 text-stone-700'
                                  : 'bg-[#0B3B2E]/10 text-[#0B3B2E]'
                              }`}
                            >
                              {s.source === 'manual' ? 'Manual' : 'Website'}
                            </span>
                          </div>
                          <p className="text-xs text-[#4E5E57]">
                            {s.gender} · {s.phone || '-'}
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#4E5E57]">
                          {s.originSchool}
                          <div className="text-[11px]">Lulus {s.graduationYear}</div>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#4E5E57]">
                          <p className="font-medium text-[#18221E]">{s.programTrack}</p>
                          <p className="text-[11px]">{s.boardingChoice}</p>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold border ${STATUS_BADGE[status]}`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {s.phone && (
                              <a
                                href={`https://wa.me/${normalizeWaPhone(s.phone)}?text=${encodeURIComponent(
                                  `Assalamu'alaikum, kami dari Panitia PPDB ${data.siteInfo.shortName} terkait pendaftaran atas nama ${s.fullName} (${s.regNumber}).`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Hubungi via WhatsApp"
                                className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openDetail(s)}
                              className="h-8 px-3 rounded-lg bg-[#0B3B2E] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> Kelola
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(s)}
                              className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'pengaturan' && (
        <div className="space-y-6">
          <SectionCard title="Status & Identitas Periode PPDB">
            <div className="space-y-4">
              <ToggleSwitch
                checked={cfg.isOpen}
                onChange={(checked) => setCfg({ ...cfg, isOpen: checked })}
                label="Buka Pendaftaran PPDB Online"
                description="Jika dimatikan, formulir diganti dengan pengumuman pendaftaran ditutup."
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Tahun Ajaran Aktif"
                  placeholder="2026/2027"
                  value={cfg.academicYear}
                  onChange={(v) => setCfg({ ...cfg, academicYear: v })}
                />
                <TextInput
                  label="Awalan Nomor Registrasi"
                  placeholder="PPDB-MABUM"
                  value={cfg.regNumberPrefix}
                  onChange={(v) => setCfg({ ...cfg, regNumberPrefix: v })}
                />
                <TextInput
                  label="Judul Saat Ditutup"
                  value={cfg.closedTitle}
                  onChange={(v) => setCfg({ ...cfg, closedTitle: v })}
                  className="md:col-span-2"
                />
                <TextArea
                  label="Pesan Saat Ditutup"
                  rows={2}
                  value={cfg.closedMessage}
                  onChange={(v) => setCfg({ ...cfg, closedMessage: v })}
                  className="md:col-span-2"
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Teks Halaman & Formulir PPDB">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Judul Hero PPDB"
                value={cfg.heroTitle}
                onChange={(v) => setCfg({ ...cfg, heroTitle: v })}
                className="md:col-span-2"
              />
              <TextArea
                label="Subjudul Hero PPDB"
                rows={2}
                value={cfg.heroSubtitle}
                onChange={(v) => setCfg({ ...cfg, heroSubtitle: v })}
                className="md:col-span-2"
              />
              <TextInput
                label="Eyebrow Formulir"
                value={cfg.formEyebrow}
                onChange={(v) => setCfg({ ...cfg, formEyebrow: v })}
              />
              <TextInput
                label="Judul Formulir"
                value={cfg.formTitle}
                onChange={(v) => setCfg({ ...cfg, formTitle: v })}
              />
              <TextInput
                label="Subjudul Formulir"
                value={cfg.formSubtitle}
                onChange={(v) => setCfg({ ...cfg, formSubtitle: v })}
                className="md:col-span-2"
              />
              <TextInput
                label="Label Tombol Kirim"
                value={cfg.submitButtonLabel}
                onChange={(v) => setCfg({ ...cfg, submitButtonLabel: v })}
              />
              <TextInput
                label="Catatan Privasi di Bawah Form"
                value={cfg.formDisclaimer}
                onChange={(v) => setCfg({ ...cfg, formDisclaimer: v })}
              />
            </div>
          </SectionCard>

          <SectionCard title="Opsi Pilihan Dropdown Formulir">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <StringListEditor
                label="Opsi Peminatan / Program"
                items={cfg.programTrackOptions}
                onChange={(next) => setCfg({ ...cfg, programTrackOptions: next })}
                addLabel="Tambah Program"
              />
              <StringListEditor
                label="Opsi Tahun Lulus"
                items={cfg.graduationYearOptions}
                onChange={(next) => setCfg({ ...cfg, graduationYearOptions: next })}
                addLabel="Tambah Tahun"
              />
              <StringListEditor
                label="Opsi Status Tempat Tinggal"
                items={cfg.boardingOptions}
                onChange={(next) => setCfg({ ...cfg, boardingOptions: next })}
                addLabel="Tambah Opsi"
              />
            </div>
          </SectionCard>

          <SectionCard title="Kartu Bantuan Panitia (Sidebar PPDB)">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Eyebrow Kartu WA"
                value={cfg.waCardEyebrow}
                onChange={(v) => setCfg({ ...cfg, waCardEyebrow: v })}
              />
              <TextInput
                label="Judul Kartu WA"
                value={cfg.waCardTitle}
                onChange={(v) => setCfg({ ...cfg, waCardTitle: v })}
              />
              <TextArea
                label="Deskripsi Kartu WA"
                rows={2}
                value={cfg.waCardDesc}
                onChange={(v) => setCfg({ ...cfg, waCardDesc: v })}
                className="md:col-span-2"
              />
              <TextArea
                label="Pesan Otomatis Tombol WA"
                rows={2}
                value={cfg.waButtonMessage}
                onChange={(v) => setCfg({ ...cfg, waButtonMessage: v })}
                className="md:col-span-2"
              />
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'alur' && (
        <div className="space-y-6">
          <SectionCard
            title="Alur Pendaftaran (Tampil di Beranda & PPDB)"
            action={
              <PrimaryButton
                onClick={() =>
                  setSteps((prev) => [
                    ...prev,
                    {
                      step: String(prev.length + 1).padStart(2, '0'),
                      title: 'Langkah Baru',
                      desc: 'Keterangan alur pendaftaran.',
                    },
                  ])
                }
              >
                <Plus className="w-4 h-4" />
                Tambah Langkah
              </PrimaryButton>
            }
          >
            <div className="space-y-3">
              {steps.map((st, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <TextInput
                      label="No."
                      value={st.step}
                      onChange={(v) => {
                        const next = [...steps];
                        next[idx] = { ...st, step: v };
                        setSteps(next);
                      }}
                      className="sm:col-span-2"
                    />
                    <TextInput
                      label="Judul Langkah"
                      value={st.title}
                      onChange={(v) => {
                        const next = [...steps];
                        next[idx] = { ...st, title: v };
                        setSteps(next);
                      }}
                      className="sm:col-span-7"
                    />
                    <div className="sm:col-span-3 flex items-center justify-end gap-1 pb-0.5">
                      <MoveButtons
                        index={idx}
                        total={steps.length}
                        onMove={(dir) => setSteps((prev) => moveArrayItem(prev, idx, dir))}
                      />
                      <button
                        type="button"
                        onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                        className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <TextArea
                    label="Deskripsi"
                    rows={2}
                    value={st.desc}
                    onChange={(v) => {
                      const next = [...steps];
                      next[idx] = { ...st, desc: v };
                      setSteps(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Daftar Syarat Berkas PPDB">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <TextInput
                label="Judul Kartu Syarat Berkas"
                value={cfg.requirementsTitle}
                onChange={(v) => setCfg({ ...cfg, requirementsTitle: v })}
              />
              <TextInput
                label="Subjudul Kartu"
                value={cfg.requirementsSubtitle}
                onChange={(v) => setCfg({ ...cfg, requirementsSubtitle: v })}
              />
            </div>
            <StringListEditor
              label="Item Persyaratan Berkas"
              items={reqs}
              onChange={setReqs}
              addLabel="Tambah Persyaratan"
            />
          </SectionCard>
        </div>
      )}

      {tab === 'faq' && (
        <SectionCard
          title="Pertanyaan Umum (FAQ) PPDB"
          action={
            <PrimaryButton
              onClick={() =>
                setFaqs((prev) => [
                  ...prev,
                  { question: 'Pertanyaan baru?', answer: 'Jawaban lengkap.' },
                ])
              }
            >
              <Plus className="w-4 h-4" />
              Tambah FAQ
            </PrimaryButton>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <TextInput
              label="Eyebrow FAQ"
              value={cfg.faqEyebrow}
              onChange={(v) => setCfg({ ...cfg, faqEyebrow: v })}
            />
            <TextInput
              label="Judul Bagian FAQ"
              value={cfg.faqTitle}
              onChange={(v) => setCfg({ ...cfg, faqTitle: v })}
            />
          </div>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3"
              >
                <div className="flex items-end gap-2">
                  <TextInput
                    label={`Pertanyaan #${idx + 1}`}
                    value={faq.question}
                    onChange={(v) => {
                      const next = [...faqs];
                      next[idx] = { ...faq, question: v };
                      setFaqs(next);
                    }}
                    className="flex-1"
                  />
                  <div className="flex items-center gap-1 pb-0.5">
                    <MoveButtons
                      index={idx}
                      total={faqs.length}
                      onMove={(dir) => setFaqs((prev) => moveArrayItem(prev, idx, dir))}
                    />
                    <button
                      type="button"
                      onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <TextArea
                  label="Jawaban"
                  rows={2}
                  value={faq.answer}
                  onChange={(v) => {
                    const next = [...faqs];
                    next[idx] = { ...faq, answer: v };
                    setFaqs(next);
                  }}
                />
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab !== 'pendaftar' && tab !== 'laporan' && (
        <StickySaveBar dirty={dirtyConfig} onSave={saveAllConfig} onDiscard={discardAllConfig} />
      )}

      {/* Detail / Verification Modal */}
      <AdminModal
        open={Boolean(selected)}
        title={selected ? `Pendaftar: ${selected.fullName}` : ''}
        subtitle={selected ? `${selected.regNumber} · Didaftarkan ${selected.submittedAt}` : ''}
        onClose={() => setSelected(null)}
        footer={
          <>
            <SecondaryButton onClick={() => setSelected(null)}>Tutup</SecondaryButton>
            <PrimaryButton onClick={handleSaveDetail}>Simpan Status</PrimaryButton>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white p-4 rounded-2xl border border-[#E6DFCE]">
              {[
                ['NISN', selected.nisn || '(Menyusul)'],
                ['Jenis Kelamin', selected.gender],
                ['TTL', `${selected.birthPlace}, ${selected.birthDate}`],
                ['Asal Sekolah', `${selected.originSchool} (${selected.graduationYear})`],
                ['Program', selected.programTrack],
                ['Tempat Tinggal', selected.boardingChoice],
                ['Orang Tua/Wali', selected.parentName],
                ['WhatsApp', selected.phone],
              ].map(([l, v]) => (
                <div key={l}>
                  <dt className="text-[#4E5E57]">{l}</dt>
                  <dd className="font-semibold text-[#0B3B2E] mt-0.5">{v}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="text-[#4E5E57]">Alamat</dt>
                <dd className="font-semibold text-[#0B3B2E] mt-0.5">{selected.address}</dd>
              </div>
              {selected.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-[#4E5E57]">Catatan Pendaftar</dt>
                  <dd className="font-medium text-[#18221E] mt-0.5">{selected.notes}</dd>
                </div>
              )}
            </dl>
            <SelectInput
              label="Status Verifikasi"
              value={editStatus}
              options={[
                { label: 'Menunggu Verifikasi', value: 'Menunggu' },
                { label: 'Berkas Diverifikasi', value: 'Diverifikasi' },
                { label: 'Diterima', value: 'Diterima' },
                { label: 'Cadangan', value: 'Cadangan' },
              ]}
              onChange={setEditStatus}
            />
            <TextArea
              label="Catatan Internal Panitia"
              rows={2}
              placeholder="Contoh: SKL sudah diterima, kurang pas foto 3x4..."
              value={editNote}
              onChange={setEditNote}
            />
          </div>
        )}
      </AdminModal>

      {/* Add Manual Modal */}
      <AdminModal
        open={manualModal}
        title="Tambah Pendaftar PPDB (Offline)"
        onClose={() => setManualModal(false)}
        footer={
          <>
            <SecondaryButton onClick={() => setManualModal(false)}>Batal</SecondaryButton>
            <PrimaryButton onClick={handleAddManual}>Simpan Pendaftar</PrimaryButton>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextInput
            label="Nama Lengkap"
            required
            value={manual.fullName}
            onChange={(v) => setManual({ ...manual, fullName: v })}
            className="sm:col-span-2"
          />
          <TextInput
            label="NISN (opsional)"
            value={manual.nisn}
            onChange={(v) => setManual({ ...manual, nisn: v })}
          />
          <SelectInput
            label="Jenis Kelamin"
            value={manual.gender}
            options={[
              { label: 'Laki-laki', value: 'Laki-laki' },
              { label: 'Perempuan', value: 'Perempuan' },
            ]}
            onChange={(v) => setManual({ ...manual, gender: v })}
          />
          <TextInput
            label="Tempat Lahir"
            value={manual.birthPlace}
            onChange={(v) => setManual({ ...manual, birthPlace: v })}
          />
          <TextInput
            label="Tanggal Lahir"
            type="date"
            value={manual.birthDate}
            onChange={(v) => setManual({ ...manual, birthDate: v })}
          />
          <TextInput
            label="Asal Sekolah"
            required
            value={manual.originSchool}
            onChange={(v) => setManual({ ...manual, originSchool: v })}
          />
          <TextInput
            label="Tahun Lulus"
            value={manual.graduationYear}
            onChange={(v) => setManual({ ...manual, graduationYear: v })}
          />
          <SelectInput
            label="Program"
            value={manual.programTrack}
            options={(data.ppdbConfig.programTrackOptions.length
              ? data.ppdbConfig.programTrackOptions
              : ['Reguler + MA Soft Skill']
            ).map((x) => ({ label: x, value: x }))}
            onChange={(v) => setManual({ ...manual, programTrack: v })}
          />
          <SelectInput
            label="Status Tinggal"
            value={manual.boardingChoice}
            options={(data.ppdbConfig.boardingOptions.length
              ? data.ppdbConfig.boardingOptions
              : ['Non-Mukim (Pulang Pergi)']
            ).map((x) => ({ label: x, value: x }))}
            onChange={(v) => setManual({ ...manual, boardingChoice: v })}
          />
          <TextInput
            label="Nama Orang Tua / Wali"
            value={manual.parentName}
            onChange={(v) => setManual({ ...manual, parentName: v })}
          />
          <TextInput
            label="No. WhatsApp"
            value={manual.phone}
            onChange={(v) => setManual({ ...manual, phone: v })}
          />
          <TextArea
            label="Alamat"
            rows={2}
            value={manual.address}
            onChange={(v) => setManual({ ...manual, address: v })}
            className="sm:col-span-2"
          />
        </div>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Data Pendaftar?"
        message={`Data pendaftar "${deleteTarget?.fullName ?? ''}" (${deleteTarget?.regNumber ?? ''}) akan dihapus permanen dari daftar ini.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          deletePpdbSubmission(deleteTarget.regNumber);
          onNotify('Data pendaftar dihapus.');
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
