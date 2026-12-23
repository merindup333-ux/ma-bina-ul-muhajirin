import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Lock,
  MessageCircle,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { PPDB_LAST_KEY } from '../utils/storage';
import { trackAnalyticsEvent } from '../utils/analytics';
import type { PpdbSubmission, RouteKey } from '../types';
import { SchoolLogo } from '../components/SchoolLogo';

interface PpdbPageProps {
  onNavigate: (route: RouteKey) => void;
  onNotify: (msg: string) => void;
}

export function PpdbPage({ onNavigate, onNotify }: PpdbPageProps) {
  const { data, addPpdbSubmission } = useSiteData();
  const {
    siteInfo,
    ppdbConfig: cfg,
    ppdbSteps,
    ppdbRequirements,
    ppdbFaqs,
  } = data;

  const makeInitialForm = () => ({
    fullName: '',
    nisn: '',
    gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
    birthPlace: '',
    birthDate: '',
    originSchool: '',
    graduationYear: cfg.graduationYearOptions[1] ?? cfg.graduationYearOptions[0] ?? '2026',
    programTrack: cfg.programTrackOptions[0] ?? 'Reguler + MA Soft Skill',
    boardingChoice: cfg.boardingOptions[0] ?? 'Non-Mukim (Pulang Pergi)',
    parentName: '',
    phone: '',
    address: '',
    notes: '',
  });

  const [form, setForm] = useState(makeInitialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submission, setSubmission] = useState<PpdbSubmission | null>(() => {
    try {
      const raw = localStorage.getItem(PPDB_LAST_KEY);
      return raw ? (JSON.parse(raw) as PpdbSubmission) : null;
    } catch {
      return null;
    }
  });

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 3) next.fullName = 'Nama lengkap wajib diisi (min. 3 huruf).';
    if (form.nisn.trim() && !/^\d{10}$/.test(form.nisn.trim())) {
      next.nisn = 'NISN harus terdiri dari 10 digit angka (atau kosongkan jika menyusul).';
    }
    if (!form.birthPlace.trim()) next.birthPlace = 'Tempat lahir wajib diisi.';
    if (!form.birthDate) next.birthDate = 'Tanggal lahir wajib diisi.';
    if (!form.originSchool.trim()) next.originSchool = 'Asal sekolah MTs/SMP wajib diisi.';
    if (!form.parentName.trim()) next.parentName = 'Nama orang tua/wali wajib diisi.';
    const cleanPhone = form.phone.replace(/[^\d]/g, '');
    if (cleanPhone.length < 9) next.phone = 'Nomor WhatsApp aktif wajib diisi dengan benar.';
    if (form.address.trim().length < 6) next.address = 'Alamat tempat tinggal wajib dilengkapi.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      onNotify('Mohon lengkapi data yang ditandai terlebih dahulu.');
      return;
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    const prefix = cfg.regNumberPrefix.trim() || 'PPDB-MABUM';
    const record: PpdbSubmission = {
      ...form,
      regNumber: `${prefix}-${year}-${randomCode}`,
      submittedAt: new Date().toLocaleString('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short',
      }),
      createdAt: new Date().toISOString(),
      source: 'website',
      status: 'Menunggu',
      adminNote: '',
    };

    try {
      localStorage.setItem(PPDB_LAST_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota issues gracefully
    }
    addPpdbSubmission(record);
    trackAnalyticsEvent({
      eventType: 'ppdb_submit',
      pageKey: 'ppdb',
      metaLabel: record.programTrack,
    });

    setSubmission(record);
    onNotify('Formulir berhasil dibuat & tercatat! Silakan konfirmasi ke WhatsApp Panitia.');
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const buildWhatsappUrl = (item: PpdbSubmission) => {
    const text = [
      `Assalamu'alaikum Panitia PPDB ${siteInfo.officialName},`,
      `Saya telah mengisi formulir pendaftaran online:`,
      ``,
      `• No. Registrasi: ${item.regNumber}`,
      `• Tahun Ajaran: ${cfg.academicYear}`,
      `• Nama Lengkap: ${item.fullName}`,
      `• NISN: ${item.nisn || '(Menyusul)'}`,
      `• Jenis Kelamin: ${item.gender}`,
      `• TTL: ${item.birthPlace}, ${item.birthDate}`,
      `• Asal Sekolah: ${item.originSchool} (Lulus ${item.graduationYear})`,
      `• Pilihan Program: ${item.programTrack}`,
      `• Status Tinggal: ${item.boardingChoice}`,
      `• Orang Tua/Wali: ${item.parentName}`,
      `• No. HP/WA: ${item.phone}`,
      `• Alamat: ${item.address}`,
      item.notes ? `• Catatan: ${item.notes}` : '',
      ``,
      `Mohon petunjuk langkah verifikasi berkas selanjutnya. Terima kasih.`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${siteInfo.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const handleResetNew = () => {
    setSubmission(null);
    setForm(makeInitialForm());
    setErrors({});
    try {
      localStorage.removeItem(PPDB_LAST_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-[#FBF9F4]">
      {/* Page Hero */}
      <section className="bg-[#0B3B2E] bg-khatam-dark text-white py-16 lg:py-24 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#DEC07A] font-medium mb-4">
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="hover:underline cursor-pointer"
            >
              Beranda
            </button>
            <span>/</span>
            <span className="text-white/80">PPDB Online</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                cfg.isOpen
                  ? 'bg-[#C59B42] text-[#07271E]'
                  : 'bg-white/15 text-[#F4E7C1] border border-white/25'
              }`}
            >
              {cfg.isOpen
                ? `Pendaftaran Dibuka · TA ${cfg.academicYear}`
                : `Pendaftaran Ditutup · TA ${cfg.academicYear}`}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {cfg.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-white/80 mt-4 max-w-2xl leading-relaxed">
            {cfg.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 4-Step Flow Strip */}
          {ppdbSteps.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12 no-print">
              {ppdbSteps.map((st, idx) => (
                <div
                  key={`${st.step}-${idx}`}
                  className="p-5 rounded-2xl bg-white border border-[#E6DFCE] shadow-sm"
                >
                  <span className="font-display text-2xl font-bold text-[#C59B42]">{st.step}</span>
                  <h2 className="font-sans text-sm font-bold text-[#0B3B2E] mt-1.5">{st.title}</h2>
                  <p className="text-xs text-[#4E5E57] mt-1 leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: Closed Notice, Proof Card, or Interactive Form */}
            <div className="lg:col-span-8">
              {!cfg.isOpen && !submission ? (
                <div className="bg-white rounded-3xl border border-[#E6DFCE] shadow-md p-8 sm:p-12 text-center space-y-5">
                  <div className="h-14 w-14 rounded-2xl bg-[#0B3B2E]/10 text-[#0B3B2E] flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3B2E]">
                    {cfg.closedTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-[#4E5E57] max-w-xl mx-auto leading-relaxed">
                    {cfg.closedMessage}
                  </p>
                  <div className="pt-2">
                    <a
                      href={`https://wa.me/${siteInfo.whatsappNumber}?text=${encodeURIComponent(
                        cfg.waButtonMessage
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B3B2E] text-white font-semibold text-sm hover:bg-[#115240] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#DEC07A]" />
                      Hubungi Panitia via WhatsApp
                    </a>
                  </div>
                </div>
              ) : submission ? (
                <div className="bg-white rounded-3xl border border-[#C59B42]/60 shadow-xl overflow-hidden print-card">
                  <div className="bg-[#0B3B2E] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <SchoolLogo size="lg" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DEC07A]">
                          Bukti Pra-Pendaftaran PPDB · TA {cfg.academicYear}
                        </p>
                        <h2 className="font-display text-2xl font-bold mt-0.5">
                          {siteInfo.officialName}
                        </h2>
                        <p className="text-xs text-white/75 mt-0.5">
                          NPSN {siteInfo.npsn} · {siteInfo.addressShort}
                        </p>
                      </div>
                    </div>
                    <div className="px-4 py-2 rounded-2xl bg-[#07271E] border border-[#DEC07A]/40 text-right">
                      <p className="text-[10px] uppercase tracking-widest text-[#DEC07A]">
                        Nomor Registrasi
                      </p>
                      <p className="font-mono text-sm sm:text-base font-bold text-white">
                        {submission.regNumber}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="p-4 rounded-2xl bg-[#0B3B2E]/6 border border-[#0B3B2E]/15 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#0B3B2E] shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-bold text-[#0B3B2E]">
                          Data berhasil tersimpan & masuk ke daftar pendaftar!
                        </p>
                        <p className="text-[#4E5E57] mt-0.5 leading-relaxed">
                          Untuk melanjutkan proses resmi, klik tombol{' '}
                          <strong>Kirim ke WhatsApp Panitia</strong> di bawah agar data segera
                          dikonfirmasi oleh Panitia PPDB, lalu cetak kartu ini saat menyerahkan
                          berkas ke sekretariat.
                        </p>
                      </div>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm border-t border-b border-[#E6DFCE] py-6">
                      {[
                        ['Nama Lengkap', submission.fullName],
                        ['NISN', submission.nisn || '(Menyusul)'],
                        ['Jenis Kelamin', submission.gender],
                        ['Tempat, Tanggal Lahir', `${submission.birthPlace}, ${submission.birthDate}`],
                        [
                          'Asal Sekolah',
                          `${submission.originSchool} (Lulus ${submission.graduationYear})`,
                        ],
                        ['Pilihan Program', submission.programTrack],
                        ['Status Tempat Tinggal', submission.boardingChoice],
                        ['Orang Tua / Wali', submission.parentName],
                        ['No. Telepon / WhatsApp', submission.phone],
                        ['Waktu Pengisian', submission.submittedAt],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-xs font-medium text-[#4E5E57]">{label}</dt>
                          <dd className="font-semibold text-[#0B3B2E] mt-0.5">{value}</dd>
                        </div>
                      ))}
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-medium text-[#4E5E57]">Alamat Lengkap</dt>
                        <dd className="font-semibold text-[#0B3B2E] mt-0.5">{submission.address}</dd>
                      </div>
                      {submission.notes && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-medium text-[#4E5E57]">Catatan Tambahan</dt>
                          <dd className="font-medium text-[#18221E] mt-0.5">{submission.notes}</dd>
                        </div>
                      )}
                    </dl>

                    <div className="flex flex-wrap gap-3 no-print">
                      <a
                        href={buildWhatsappUrl(submission)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B3B2E] text-white font-semibold text-sm hover:bg-[#115240] transition-colors shadow-md"
                      >
                        <MessageCircle className="w-4 h-4 text-[#DEC07A]" />
                        Kirim ke WhatsApp Panitia
                      </a>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#0B3B2E]/25 bg-white text-[#0B3B2E] font-semibold text-sm hover:bg-[#F3EFE4] transition-colors cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        Cetak Bukti
                      </button>
                      <button
                        type="button"
                        onClick={handleResetNew}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[#4E5E57] font-medium text-sm hover:bg-[#F3EFE4] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Isi Pendaftaran Baru
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="bg-white rounded-3xl border border-[#E6DFCE] shadow-md p-6 sm:p-10 space-y-6"
                >
                  <div className="border-b border-[#E6DFCE] pb-5">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-1">
                      {cfg.formEyebrow}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3B2E]">
                      {cfg.formTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4E5E57] mt-1">{cfg.formSubtitle}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Nama Lengkap (sesuai Ijazah/KK) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Contoh: Ahmad Fauzan"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.fullName && (
                        <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        NISN (10 Digit, opsional)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        value={form.nisn}
                        onChange={(e) =>
                          setForm({ ...form, nisn: e.target.value.replace(/\D/g, '') })
                        }
                        placeholder="0012345678"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.nisn && <p className="text-xs text-red-600 mt-1">{errors.nisn}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Jenis Kelamin <span className="text-red-600">*</span>
                      </label>
                      <select
                        value={form.gender}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            gender: e.target.value as 'Laki-laki' | 'Perempuan',
                          })
                        }
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      >
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Tempat Lahir <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.birthPlace}
                        onChange={(e) => setForm({ ...form, birthPlace: e.target.value })}
                        placeholder="Penajam Paser Utara"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.birthPlace && (
                        <p className="text-xs text-red-600 mt-1">{errors.birthPlace}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Tanggal Lahir <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="date"
                        value={form.birthDate}
                        onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.birthDate && (
                        <p className="text-xs text-red-600 mt-1">{errors.birthDate}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Asal Sekolah (MTs / SMP) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.originSchool}
                        onChange={(e) => setForm({ ...form, originSchool: e.target.value })}
                        placeholder="Contoh: MTs Bina Ul Muhajirin"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.originSchool && (
                        <p className="text-xs text-red-600 mt-1">{errors.originSchool}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Tahun Lulus
                      </label>
                      <select
                        value={form.graduationYear}
                        onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      >
                        {cfg.graduationYearOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Peminatan / Program
                      </label>
                      <select
                        value={form.programTrack}
                        onChange={(e) => setForm({ ...form, programTrack: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      >
                        {cfg.programTrackOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Pilihan Status Tempat Tinggal
                      </label>
                      <select
                        value={form.boardingChoice}
                        onChange={(e) => setForm({ ...form, boardingChoice: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      >
                        {cfg.boardingOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Nama Orang Tua / Wali <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.parentName}
                        onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                        placeholder="Nama Ayah / Ibu / Wali"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.parentName && (
                        <p className="text-xs text-red-600 mt-1">{errors.parentName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        No. WhatsApp Aktif <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="0813xxxxxxxx"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.phone && (
                        <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Alamat Tempat Tinggal <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        rows={2}
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="Jalan, RT/RW, Desa, Kecamatan, Kabupaten"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                      {errors.address && (
                        <p className="text-xs text-red-600 mt-1">{errors.address}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                        Catatan / Pertanyaan (opsional)
                      </label>
                      <textarea
                        rows={2}
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="Contoh: Prestasi yang pernah diraih, rencana tinggal di asrama, dll."
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#4E5E57]">
                      <ShieldCheck className="w-4 h-4 text-[#0B3B2E]" />
                      {cfg.formDisclaimer}
                    </span>
                    <button
                      type="submit"
                      className="px-8 py-3.5 rounded-full bg-[#0B3B2E] text-white font-bold text-sm hover:bg-[#115240] transition-all shadow-md cursor-pointer"
                    >
                      {cfg.submitButtonLabel}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* RIGHT: Requirements & Quick Contact */}
            <aside className="lg:col-span-4 space-y-6 no-print">
              <div className="bg-white rounded-3xl border border-[#E6DFCE] p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#0B3B2E]/10 text-[#0B3B2E] flex items-center justify-center">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B3B2E]">
                      {cfg.requirementsTitle}
                    </h3>
                    <p className="text-xs text-[#4E5E57]">{cfg.requirementsSubtitle}</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#18221E]">
                  {ppdbRequirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#C59B42] shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-[#4E5E57] leading-relaxed">
                        {req}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#0B3B2E] text-white rounded-3xl p-6 shadow-lg space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DEC07A]">
                  {cfg.waCardEyebrow}
                </p>
                <h3 className="font-display text-xl font-bold leading-snug">{cfg.waCardTitle}</h3>
                <p className="text-xs text-white/80 leading-relaxed">{cfg.waCardDesc}</p>
                <a
                  href={`https://wa.me/${siteInfo.whatsappNumber}?text=${encodeURIComponent(
                    cfg.waButtonMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#C59B42] text-[#07271E] font-bold text-sm hover:bg-[#DEC07A] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{siteInfo.phoneDisplay}</span>
                </a>
              </div>
            </aside>
          </div>

          {/* FAQ Accordion */}
          {ppdbFaqs.length > 0 && (
            <div className="mt-16 lg:mt-20 max-w-4xl mx-auto no-print">
              <div className="text-center mb-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                  {cfg.faqEyebrow}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3B2E]">
                  {cfg.faqTitle}
                </h2>
              </div>

              <div className="space-y-3">
                {ppdbFaqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={`${faq.question}-${idx}`}
                      className="bg-white rounded-2xl border border-[#E6DFCE] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left font-sans font-bold text-sm sm:text-[15px] text-[#0B3B2E] hover:bg-[#FBF9F4] transition-colors cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#C59B42] shrink-0 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 text-sm text-[#4E5E57] leading-relaxed border-t border-[#E6DFCE]/60 pt-3">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
