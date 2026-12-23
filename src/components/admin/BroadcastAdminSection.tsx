import { useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { BroadcastConfig, BroadcastItem, BroadcastSpeed, BroadcastTheme } from '../../types';
import { createUid, moveArrayItem } from '../../utils/storage';
import { BroadcastTicker } from '../BroadcastTicker';
import {
  ConfirmModal,
  EmptyState,
  MoveButtons,
  PrimaryButton,
  SectionCard,
  SelectInput,
  StickySaveBar,
  TextInput,
  ToggleSwitch,
} from './AdminUI';

const ROUTE_OPTIONS = [
  { label: 'Halaman Beranda', value: 'beranda' },
  { label: 'Profil Madrasah', value: 'profil' },
  { label: 'Akademik & Program', value: 'akademik' },
  { label: 'Berita & Prestasi', value: 'berita' },
  { label: 'Galeri Foto', value: 'galeri' },
  { label: 'PPDB Online', value: 'ppdb' },
  { label: 'Kontak & Lokasi', value: 'kontak' },
];

export function BroadcastAdminSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, saveSiteChanges } = useSiteData();
  const [draft, setDraft] = useState<BroadcastConfig>(() =>
    JSON.parse(JSON.stringify(data.broadcastConfig))
  );
  const [deleteTarget, setDeleteTarget] = useState<BroadcastItem | null>(null);

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(data.broadcastConfig)));
  }, [data.broadcastConfig]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(data.broadcastConfig);

  const handleSave = () => {
    const res = saveSiteChanges({
      ...data,
      broadcastConfig: {
        ...draft,
        items: draft.items.map((item) => ({
          ...item,
          badge: item.badge.trim(),
          text: item.text.trim(),
          linkTarget: item.linkType === 'none' ? '' : item.linkTarget.trim(),
        })),
      },
    });
    if (res.ok) onNotify('Pengaturan Pengumuman Broadcast berhasil disimpan.');
    else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const handleDiscard = () => {
    setDraft(JSON.parse(JSON.stringify(data.broadcastConfig)));
    onNotify('Perubahan Broadcast dibatalkan.');
  };

  const updateItem = (idx: number, patch: Partial<BroadcastItem>) => {
    setDraft((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, items: next };
    });
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: createUid('bc'),
          badge: 'INFO',
          text: 'Tulis pengumuman broadcast baru di sini...',
          linkType: 'none',
          linkTarget: '',
          enabled: true,
        },
      ],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Live Preview */}
      <SectionCard
        title="Pratinjau Langsung Broadcast Berjalan"
        description="Tampilan pita pengumuman yang berjalan di bagian atas seluruh halaman publik."
      >
        <div className="space-y-3">
          <BroadcastTicker config={draft} previewMode />
          <p className="text-[11px] text-[#4E5E57]">
            Arahkan kursor ke pita di atas untuk menguji jeda otomatis (jika diaktifkan). Status publik saat ini:{' '}
            <strong className={draft.enabled ? 'text-emerald-700' : 'text-stone-600'}>
              {draft.enabled ? 'Aktif (Tampil di website)' : 'Nonaktif (Disembunyikan)'}
            </strong>
          </p>
        </div>
      </SectionCard>

      {/* General Settings */}
      <SectionCard
        title="Pengaturan Tampilan & Kecepatan"
        description="Sesuaikan warna pita, kecepatan teks berjalan, serta perilaku interaksinya."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <ToggleSwitch
              checked={draft.enabled}
              onChange={(next) => setDraft((prev) => ({ ...prev, enabled: next }))}
              label="Aktifkan Pita Broadcast Atas"
              description="Tampilkan pengumuman berjalan di bawah bar identitas."
            />
            <ToggleSwitch
              checked={draft.pauseOnHover}
              onChange={(next) => setDraft((prev) => ({ ...prev, pauseOnHover: next }))}
              label="Jeda Saat Kursor Diarahkan"
              description="Memudahkan pengunjung membaca atau mengeklik tautan."
            />
          </div>

          <ToggleSwitch
            checked={draft.dismissible}
            onChange={(next) => setDraft((prev) => ({ ...prev, dismissible: next }))}
            label="Izinkan Pengunjung Menutup Sementara (Tombol ×)"
            description="Broadcast akan muncul kembali di sesi baru atau saat isi pengumuman berubah."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <TextInput
              label="Label Tetap di Sisi Kiri"
              placeholder="Pengumuman"
              value={draft.label}
              onChange={(v) => setDraft((prev) => ({ ...prev, label: v }))}
            />
            <SelectInput<BroadcastTheme>
              label="Tema Warna Pita"
              value={draft.theme}
              onChange={(v) => setDraft((prev) => ({ ...prev, theme: v }))}
              options={[
                { label: 'Emas Antik (Default)', value: 'gold' },
                { label: 'Hijau Zamrud', value: 'emerald' },
                { label: 'Zamrud Gelap', value: 'deep' },
                { label: 'Merah Marun (Penting)', value: 'crimson' },
              ]}
            />
            <SelectInput<BroadcastSpeed>
              label="Kecepatan Berjalan"
              value={draft.speed}
              onChange={(v) => setDraft((prev) => ({ ...prev, speed: v }))}
              options={[
                { label: 'Lambat (Rekomendasi · Nyaman Dibaca)', value: 'slow' },
                { label: 'Sedang', value: 'normal' },
                { label: 'Cepat', value: 'fast' },
              ]}
            />
          </div>
        </div>
      </SectionCard>

      {/* Broadcast Messages CRUD */}
      <SectionCard
        title={`Daftar Pesan Broadcast (${draft.items.length})`}
        description="Pesan yang aktif akan bergulir berurutan tanpa jeda. Anda dapat menambahkan tautan ke halaman internal maupun URL luar."
        action={
          <PrimaryButton onClick={addItem}>
            <Plus className="w-4 h-4" />
            Tambah Pesan
          </PrimaryButton>
        }
      >
        {draft.items.length === 0 ? (
          <EmptyState
            title="Belum ada pesan broadcast"
            description="Tambahkan pengumuman, info PPDB, atau kabar penting yang ingin ditampilkan berjalan di bagian atas."
          />
        ) : (
          <div className="space-y-4">
            {draft.items.map((item, idx) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border space-y-3 transition-colors ${
                  item.enabled
                    ? 'bg-[#FBF9F4] border-[#E6DFCE]'
                    : 'bg-stone-100/70 border-stone-200 opacity-80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6DFCE]/80">
                  <span className="text-xs font-bold text-[#0B3B2E]">Pesan #{idx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateItem(idx, { enabled: !item.enabled })}
                      className={`h-8 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                        item.enabled
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-white border-stone-300 text-stone-600'
                      }`}
                    >
                      {item.enabled ? (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Aktif
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Nonaktif
                        </>
                      )}
                    </button>
                    <MoveButtons
                      index={idx}
                      total={draft.items.length}
                      onMove={(dir) =>
                        setDraft((prev) => ({
                          ...prev,
                          items: moveArrayItem(prev.items, idx, dir),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Hapus pesan"
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <TextInput
                    label="Badge Singkat"
                    placeholder="PPDB / INFO / PENTING"
                    value={item.badge}
                    onChange={(v) => updateItem(idx, { badge: v })}
                    className="md:col-span-3"
                  />
                  <TextInput
                    label="Teks Pengumuman Broadcast"
                    required
                    value={item.text}
                    onChange={(v) => updateItem(idx, { text: v })}
                    className="md:col-span-9"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <SelectInput<'none' | 'route' | 'url'>
                    label="Tautan Saat Diklik"
                    value={item.linkType}
                    onChange={(v) =>
                      updateItem(idx, {
                        linkType: v,
                        linkTarget:
                          v === 'route' ? 'ppdb' : v === 'url' ? 'https://' : '',
                      })
                    }
                    options={[
                      { label: 'Tanpa tautan', value: 'none' },
                      { label: 'Halaman di website ini', value: 'route' },
                      { label: 'URL eksternal (tab baru)', value: 'url' },
                    ]}
                    className="md:col-span-4"
                  />

                  {item.linkType === 'route' && (
                    <SelectInput
                      label="Pilih Halaman Tujuan"
                      value={item.linkTarget || 'ppdb'}
                      onChange={(v) => updateItem(idx, { linkTarget: v })}
                      options={ROUTE_OPTIONS}
                      className="md:col-span-8"
                    />
                  )}

                  {item.linkType === 'url' && (
                    <TextInput
                      label="URL Tujuan"
                      placeholder="https://..."
                      value={item.linkTarget}
                      onChange={(v) => updateItem(idx, { linkTarget: v })}
                      className="md:col-span-8"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <StickySaveBar dirty={dirty} onSave={handleSave} onDiscard={handleDiscard} />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Pesan Broadcast?"
        message={`Pesan "${deleteTarget?.text.slice(0, 60) ?? ''}..." akan dihapus dari daftar broadcast.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          setDraft((prev) => ({
            ...prev,
            items: prev.items.filter((i) => i.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
          onNotify('Pesan dihapus dari draft. Klik Simpan Perubahan untuk menerapkan.');
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
