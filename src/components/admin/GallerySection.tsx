import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { GalleryItem, GalleryPageContent } from '../../types';
import { createUid, moveArrayItem } from '../../utils/storage';
import {
  AdminModal,
  ConfirmModal,
  EmptyState,
  ImageField,
  MoveButtons,
  PrimaryButton,
  SecondaryButton,
  SectionCard,
  SelectInput,
  StickySaveBar,
  TabBar,
  TextArea,
  TextInput,
} from './AdminUI';

type Tab = 'foto' | 'halaman';

const BLANK_PHOTO = (): GalleryItem => ({
  id: createUid('g'),
  title: '',
  caption: '',
  category: 'Kegiatan',
  image: '/images/hero-campus.jpg',
});

export function GallerySection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, updateSiteData, saveSiteChanges } = useSiteData();
  const [tab, setTab] = useState<Tab>('foto');
  const [filterCat, setFilterCat] = useState<'Semua' | GalleryItem['category']>('Semua');
  const [modal, setModal] = useState<{ item: GalleryItem; isNew: boolean } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);

  const [gpc, setGpc] = useState<GalleryPageContent>(() =>
    JSON.parse(JSON.stringify(data.galleryPageContent))
  );
  useEffect(() => {
    setGpc(JSON.parse(JSON.stringify(data.galleryPageContent)));
  }, [data.galleryPageContent]);
  const gpcDirty = JSON.stringify(gpc) !== JSON.stringify(data.galleryPageContent);

  const filtered =
    filterCat === 'Semua'
      ? data.galleryItems
      : data.galleryItems.filter((g) => g.category === filterCat);

  const handleSave = () => {
    if (!modal) return;
    if (!modal.item.title.trim()) {
      onNotify('Judul foto wajib diisi.');
      return;
    }
    if (!modal.item.image.trim()) {
      onNotify('Pilih atau unggah gambar terlebih dahulu.');
      return;
    }
    const res = updateSiteData((prev) => ({
      ...prev,
      galleryItems: modal.isNew
        ? [modal.item, ...prev.galleryItems]
        : prev.galleryItems.map((g) => (g.id === modal.item.id ? modal.item : g)),
    }));
    if (res.ok) {
      onNotify(modal.isNew ? 'Foto ditambahkan ke galeri.' : 'Foto galeri diperbarui.');
      setModal(null);
    } else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  return (
    <div className="space-y-6">
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'foto', label: `Daftar Foto (${data.galleryItems.length})` },
          { key: 'halaman', label: 'Header Halaman Galeri' },
        ]}
      />

      {tab === 'foto' && (
        <SectionCard
          title="Manajemen Galeri Dokumentasi"
          description="Unggah foto langsung (otomatis terkompresi), gunakan gambar bawaan, atau tempel URL gambar. 6 foto teratas tampil di Beranda."
          action={
            <PrimaryButton onClick={() => setModal({ item: BLANK_PHOTO(), isNew: true })}>
              <Plus className="w-4 h-4" />
              Tambah Foto
            </PrimaryButton>
          }
        >
          <div className="flex flex-wrap gap-1.5 mb-5">
            {(['Semua', 'Kampus', 'Akademik', 'Pesantren', 'Kegiatan'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  filterCat === cat
                    ? 'bg-[#0B3B2E] text-white'
                    : 'bg-[#FBF9F4] border border-[#E6DFCE] text-[#4E5E57]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="Belum ada foto" description="Tambahkan dokumentasi pertama Anda." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item) => {
                const realIdx = data.galleryItems.findIndex((g) => g.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl overflow-hidden bg-[#FBF9F4] border border-[#E6DFCE] flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 bg-[#0B3B2E]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#07271E]/85 text-[#DEC07A] text-[10px] font-bold uppercase tracking-wider">
                          {item.category}
                        </span>
                      </div>
                      <div className="p-4">
                        <h4 className="font-display font-bold text-sm text-[#0B3B2E]">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#4E5E57] mt-1 line-clamp-2">{item.caption}</p>
                      </div>
                    </div>
                    <div className="px-4 py-3 border-t border-[#E6DFCE] flex items-center justify-between gap-2">
                      {filterCat === 'Semua' ? (
                        <MoveButtons
                          index={realIdx}
                          total={data.galleryItems.length}
                          onMove={(dir) =>
                            updateSiteData((prev) => ({
                              ...prev,
                              galleryItems: moveArrayItem(prev.galleryItems, realIdx, dir),
                            }))
                          }
                        />
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setModal({ item: { ...item }, isNew: false })}
                          className="h-8 px-3 rounded-lg bg-[#0B3B2E] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'halaman' && (
        <>
          <SectionCard title="Header Halaman Galeri">
            <div className="space-y-4">
              <TextInput
                label="Judul Hero Galeri"
                value={gpc.heroTitle}
                onChange={(v) => setGpc({ ...gpc, heroTitle: v })}
              />
              <TextArea
                label="Subjudul Hero"
                rows={2}
                value={gpc.heroSubtitle}
                onChange={(v) => setGpc({ ...gpc, heroSubtitle: v })}
              />
            </div>
          </SectionCard>
          <StickySaveBar
            dirty={gpcDirty}
            onSave={() => {
              const res = saveSiteChanges({ ...data, galleryPageContent: gpc });
              if (res.ok) onNotify('Header halaman Galeri disimpan.');
              else onNotify(res.error ?? 'Gagal menyimpan.');
            }}
            onDiscard={() => setGpc(JSON.parse(JSON.stringify(data.galleryPageContent)))}
          />
        </>
      )}

      <AdminModal
        open={Boolean(modal)}
        title={modal?.isNew ? 'Tambah Foto Galeri' : 'Edit Foto Galeri'}
        onClose={() => setModal(null)}
        footer={
          <>
            <SecondaryButton onClick={() => setModal(null)}>Batal</SecondaryButton>
            <PrimaryButton onClick={handleSave}>Simpan Foto</PrimaryButton>
          </>
        }
      >
        {modal && (
          <div className="space-y-4">
            <TextInput
              label="Judul Foto"
              required
              value={modal.item.title}
              onChange={(v) => setModal({ ...modal, item: { ...modal.item, title: v } })}
            />
            <SelectInput
              label="Kategori"
              value={modal.item.category}
              options={[
                { label: 'Kampus', value: 'Kampus' },
                { label: 'Akademik', value: 'Akademik' },
                { label: 'Pesantren', value: 'Pesantren' },
                { label: 'Kegiatan', value: 'Kegiatan' },
              ]}
              onChange={(v) => setModal({ ...modal, item: { ...modal.item, category: v } })}
            />
            <TextArea
              label="Keterangan / Caption"
              rows={3}
              value={modal.item.caption}
              onChange={(v) => setModal({ ...modal, item: { ...modal.item, caption: v } })}
            />
            <ImageField
              label="Gambar Dokumentasi"
              value={modal.item.image}
              onChange={(v) => setModal({ ...modal, item: { ...modal.item, image: v } })}
            />
          </div>
        )}
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Foto Galeri?"
        message={`Foto "${deleteTarget?.title ?? ''}" akan dihapus dari galeri.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          updateSiteData((prev) => ({
            ...prev,
            galleryItems: prev.galleryItems.filter((g) => g.id !== deleteTarget.id),
          }));
          onNotify('Foto dihapus.');
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
