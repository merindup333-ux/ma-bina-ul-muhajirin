import { useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Code2,
  Download,
  HardDrive,
  Info,
  KeyRound,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { BackupPayload } from '../../types';
import {
  downloadBackupJson,
  downloadSchoolDataTs,
  downloadSiteSnapshotTs,
  formatBytes,
  getStorageUsageBytes,
} from '../../utils/storage';
import {
  ConfirmModal,
  DangerButton,
  PrimaryButton,
  SecondaryButton,
  SectionCard,
  TextInput,
  ToggleSwitch,
} from './AdminUI';

export function SystemSettingsSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const {
    data,
    storageMode,
    refreshFromServer,
    ppdbSubmissions,
    contactMessages,
    adminAccount,
    updateAdminCredentials,
    resetContentToDefault,
    clearAllPpdbSubmissions,
    importBackupPayload,
  } = useSiteData();

  const [username, setUsername] = useState(adminAccount?.username ?? 'admin');
  const [displayName, setDisplayName] = useState(
    adminAccount?.displayName ?? 'Administrator Madrasah'
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountErr, setAccountErr] = useState<string | null>(null);
  const [accountOk, setAccountOk] = useState<string | null>(null);

  const [includeInboxes, setIncludeInboxes] = useState(true);
  const [pendingImport, setPendingImport] = useState<BackupPayload | null>(null);
  const [confirmResetContent, setConfirmResetContent] = useState(false);
  const [confirmClearPpdb, setConfirmClearPpdb] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const { totalBytes } = getStorageUsageBytes();
  const quotaEstimate = 5 * 1024 * 1024;
  const usagePct = Math.min(100, Math.round((totalBytes / quotaEstimate) * 100));

  const handleAccountSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAccountErr(null);
    setAccountOk(null);
    if (!currentPassword) {
      setAccountErr('Masukkan kata sandi saat ini untuk verifikasi.');
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setAccountErr('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    const res = await updateAdminCredentials({
      currentPassword,
      newUsername: username,
      newDisplayName: displayName,
      newPassword: newPassword || undefined,
    });
    if (!res.ok) {
      setAccountErr(res.error ?? 'Gagal memperbarui akun.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setAccountOk('Kredensial admin berhasil diperbarui.');
    onNotify('Akun admin diperbarui.');
  };

  const handleSelectImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BackupPayload;
        if (parsed?.app !== 'ma-bina-ul-muhajirin-cms' || !parsed?.siteData) {
          onNotify('Format file backup JSON tidak dikenali.');
          return;
        }
        setPendingImport(parsed);
      } catch {
        onNotify('File JSON tidak valid atau rusak.');
      } finally {
        if (fileRef.current) fileRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Database Connection Status */}
      <div className="p-5 rounded-3xl bg-[#0B3B2E] text-white border border-[#DEC07A]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-xl bg-[#C59B42]/20 text-[#DEC07A] flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
            <p className="font-bold text-[#DEC07A]">
              Status Database:{' '}
              {storageMode === 'neon'
                ? 'Terhubung ke Neon Postgres (Sinkron Lintas Perangkat)'
                : 'Mode Lokal Browser (Menunggu Koneksi Neon Postgres)'}
            </p>
            <p className="text-white/85">
              {storageMode === 'neon' ? (
                <>
                  Seluruh konten, pengumuman broadcast, berita, galeri, pendaftar PPDB, pesan masuk, dan akun admin tersimpan permanen di <strong>Neon Postgres</strong>.
                </>
              ) : (
                <>
                  Saat ini perubahan disimpan lokal di browser ini. Hubungkan database <strong>Neon Postgres</strong> ke proyek Vercel <code>ma-bina-ul-muhajirin</code> (otomatis mengisi <code>DATABASE_URL</code>) dan deploy agar semua data tersinkron lintas perangkat melalui endpoint <code>/api/*</code>.
                </>
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            void refreshFromServer();
            onNotify('Memeriksa ulang koneksi database Neon...');
          }}
          className="shrink-0 px-4 py-2 rounded-full bg-[#C59B42] text-[#07271E] text-xs font-bold hover:bg-[#DEC07A] transition-colors cursor-pointer"
        >
          Uji Koneksi DB
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Backup & Export */}
        <SectionCard
          title="Backup, Restore & Ekspor Kode"
          description="Pindahkan data antar perangkat atau ekspor menjadi kode sumber TypeScript untuk publikasi permanen."
        >
          <div className="space-y-4">
            <ToggleSwitch
              checked={includeInboxes}
              onChange={setIncludeInboxes}
              label="Sertakan Data Pendaftar PPDB & Pesan Masuk"
              description="Berlaku saat ekspor maupun impor file Backup JSON."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <PrimaryButton
                onClick={() => {
                  downloadBackupJson(data, ppdbSubmissions, contactMessages, includeInboxes);
                  onNotify('Backup JSON berhasil diunduh.');
                }}
              >
                <Download className="w-4 h-4" />
                Ekspor Backup JSON
              </PrimaryButton>

              <SecondaryButton onClick={() => fileRef.current?.click()}>
                <Upload className="w-4 h-4" />
                Impor Backup JSON
              </SecondaryButton>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => handleSelectImportFile(e.target.files?.[0])}
                className="hidden"
              />
            </div>

            <div className="pt-3 border-t border-[#E6DFCE] space-y-2.5">
              <p className="text-xs font-bold text-[#0B3B2E]">Ekspor Kode Sumber (Developer / Deploy)</p>
              <div className="flex flex-wrap gap-2">
                <SecondaryButton
                  onClick={() => {
                    downloadSchoolDataTs(data);
                    onNotify('File schoolData.ts berhasil diunduh.');
                  }}
                >
                  <Code2 className="w-4 h-4 text-[#C59B42]" />
                  Unduh schoolData.ts
                </SecondaryButton>
                <SecondaryButton
                  onClick={() => {
                    downloadSiteSnapshotTs(data);
                    onNotify('File cmsSnapshot.ts berhasil diunduh.');
                  }}
                >
                  <Code2 className="w-4 h-4 text-[#0B3B2E]" />
                  Unduh cmsSnapshot.ts
                </SecondaryButton>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E6DFCE] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[#0B3B2E]">
                  <HardDrive className="w-4 h-4 text-[#C59B42]" />
                  Penyimpanan Browser: {formatBytes(totalBytes)} / ~5 MB
                </span>
                <span className="text-[#4E5E57]">{usagePct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F3EFE4] overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    usagePct > 80 ? 'bg-red-500' : usagePct > 55 ? 'bg-[#C59B42]' : 'bg-[#0B3B2E]'
                  }`}
                  style={{ width: `${Math.max(2, usagePct)}%` }}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Admin Account */}
        <SectionCard
          title="Akun & Keamanan Login Admin"
          description="Perbarui username, nama tampilan, dan kata sandi (disimpan sebagai hash SHA-256)."
        >
          <form onSubmit={handleAccountSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <TextInput label="Username Admin" value={username} onChange={setUsername} />
              <TextInput label="Nama Tampilan" value={displayName} onChange={setDisplayName} />
            </div>
            <TextInput
              label="Kata Sandi Saat Ini"
              type="password"
              required
              value={currentPassword}
              onChange={setCurrentPassword}
              placeholder="Wajib untuk menyimpan perubahan"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <TextInput
                label="Kata Sandi Baru (opsional)"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Min. 6 karakter"
              />
              <TextInput
                label="Ulangi Sandi Baru"
                type="password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Ulangi sandi baru"
              />
            </div>

            {accountErr && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                {accountErr}
              </p>
            )}
            {accountOk && (
              <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                {accountOk}
              </p>
            )}

            <PrimaryButton type="submit">
              <KeyRound className="w-4 h-4 text-[#DEC07A]" />
              Perbarui Kredensial Admin
            </PrimaryButton>
          </form>
        </SectionCard>
      </div>

      {/* Danger Zone */}
      <SectionCard
        title="Zona Reset Data"
        description="Gunakan dengan hati-hati. Sebaiknya unduh Backup JSON terlebih dahulu sebelum mereset."
      >
        <div className="flex flex-wrap gap-3">
          <DangerButton onClick={() => setConfirmResetContent(true)}>
            <RotateCcw className="w-4 h-4" />
            Reset Konten Website ke Default
          </DangerButton>
          <SecondaryButton
            className="border-red-200 text-red-700 hover:bg-red-50"
            onClick={() => setConfirmClearPpdb(true)}
          >
            <AlertTriangle className="w-4 h-4" />
            Kosongkan Data Pendaftar PPDB ({ppdbSubmissions.length})
          </SecondaryButton>
        </div>
      </SectionCard>

      <ConfirmModal
        open={Boolean(pendingImport)}
        title="Terapkan Backup JSON?"
        confirmLabel="Ya, Impor Data"
        message={`File diekspor pada ${
          pendingImport ? new Date(pendingImport.exportedAt).toLocaleString('id-ID') : ''
        }. Konten website saat ini akan diganti dengan isi file backup tersebut${
          includeInboxes ? ' termasuk data PPDB & pesan masuk (jika tersedia).' : '.'
        }`}
        onConfirm={() => {
          if (!pendingImport) return;
          const res = importBackupPayload(pendingImport, includeInboxes);
          if (res.ok) onNotify('Backup JSON berhasil dipulihkan!');
          else onNotify(res.error ?? 'Gagal mengimpor backup.');
        }}
        onCancel={() => setPendingImport(null)}
      />

      <ConfirmModal
        open={confirmResetContent}
        title="Reset Seluruh Konten ke Bawaan?"
        confirmLabel="Ya, Reset Konten"
        message="Semua perubahan teks, foto, berita, galeri, program, dan pengaturan akan dikembalikan ke data awal MA Bina Ul Muhajirin. Data pendaftar PPDB tidak ikut terhapus."
        onConfirm={() => {
          resetContentToDefault();
          onNotify('Konten website dikembalikan ke default.');
        }}
        onCancel={() => setConfirmResetContent(false)}
      />

      <ConfirmModal
        open={confirmClearPpdb}
        title="Kosongkan Semua Pendaftar PPDB?"
        confirmLabel="Ya, Kosongkan"
        message="Seluruh daftar pendaftar PPDB di browser ini akan dihapus permanen. Pastikan Anda sudah mengekspor CSV."
        onConfirm={() => {
          clearAllPpdbSubmissions();
          onNotify('Seluruh data pendaftar PPDB dikosongkan.');
        }}
        onCancel={() => setConfirmClearPpdb(false)}
      />
    </div>
  );
}
