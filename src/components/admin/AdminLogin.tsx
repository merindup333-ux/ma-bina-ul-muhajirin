import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { DEFAULT_ADMIN_PASSWORD, DEFAULT_ADMIN_USERNAME } from '../../utils/storage';
import { SchoolLogo } from '../SchoolLogo';

interface AdminLoginProps {
  onBackToSite: () => void;
}

export function AdminLogin({ onBackToSite }: AdminLoginProps) {
  const { data, adminAccount, loginAdmin } = useSiteData();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError('Mohon masukkan username dan kata sandi.');
      return;
    }
    setLoading(true);
    try {
      const res = await loginAdmin(username, password);
      if (!res.ok) setError(res.error ?? 'Gagal masuk.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07271E] bg-khatam-dark flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#F4E7C1]/85 hover:text-[#DEC07A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Website Utama
        </button>

        <div className="bg-[#FBF9F4] rounded-3xl shadow-2xl border border-[#DEC07A]/35 overflow-hidden">
          <div className="bg-[#0B3B2E] text-white px-7 py-7 text-center relative overflow-hidden">
            <div className="relative z-10 flex flex-col items-center">
              <SchoolLogo size="lg" className="mb-4 ring-2 ring-[#DEC07A]/50" />
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#DEC07A]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Panel Admin CMS
              </span>
              <h1 className="font-display text-2xl font-bold mt-1.5">
                {data.siteInfo.shortName}
              </h1>
              <p className="text-xs text-white/75 mt-1">
                Kelola seluruh konten, berita, galeri, program & PPDB
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-7 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">Username</label>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username admin"
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">Kata Sandi</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-white border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4E5E57] hover:text-[#0B3B2E] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0B3B2E] text-white text-sm font-bold hover:bg-[#115240] transition-colors shadow-md cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-4 h-4 text-[#DEC07A]" />
              {loading ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}
            </button>

            {(!adminAccount || adminAccount.isDefaultPassword) && (
              <div className="p-3.5 rounded-2xl bg-[#F3EFE4] border border-[#E6DFCE] text-xs text-[#4E5E57] space-y-1">
                <p className="font-bold text-[#0B3B2E]">Akses Awal (Default):</p>
                <p>
                  Username: <code className="font-mono font-bold text-[#0B3B2E]">{DEFAULT_ADMIN_USERNAME}</code>{' '}
                  · Sandi: <code className="font-mono font-bold text-[#0B3B2E]">{DEFAULT_ADMIN_PASSWORD}</code>
                </p>
                <p className="text-[11px] leading-snug pt-0.5">
                  Segera ubah kata sandi di menu <strong>Akun & Backup</strong>.
                </p>
              </div>
            )}
          </form>
        </div>

        <p className="text-center text-[11px] text-white/55 leading-relaxed">
          Data CMS disimpan lokal di browser ini (client-side). Untuk penggunaan publik multi-perangkat, gunakan fitur Ekspor/Publikasi Snapshot atau sambungkan ke backend database.
        </p>
      </div>
    </div>
  );
}
