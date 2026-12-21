import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { NewsItem, NewsPageContent } from '../../types';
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
  StringListEditor,
  TabBar,
  TextArea,
  TextInput,
  ToggleSwitch,
} from './AdminUI';

type Tab = 'artikel' | 'halaman';

const BLANK_NEWS = (): NewsItem => ({
  id: createUid('news'),
  title: '',
  category: 'Berita',
  date: new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
  readTime: '2 menit baca',
  excerpt: '',
  content: [''],
  image: '/images/hero-campus.jpg',
  featured: false,
  isIllustrative: false,
});

export function NewsSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, updateSiteData, saveSiteChanges } = useSiteData();
  const [tab, setTab] = useState<Tab>('artikel');
  const [filterCat, setFilterCat] = useState<'Semua' | NewsItem['category']>('Semua');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState<{ item: NewsItem; isNew: boolean } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsItem | null>(null);

  const [npc, setNpc] = useState<NewsPageContent>(() =>
    JSON.parse(JSON.stringify(data.newsPageContent))
  );
  useEffect(() => {
    setNpc(JSON.parse(JSON.stringify(data.newsPageContent)));
  }, [data.newsPageContent]);
  const npcDirty = JSON.stringify(npc) !== JSON.stringify(data.newsPageContent);

  const filtered = data.newsItems.filter((item) => {
    const matchCat = filterCat === 'Semua' || item.category === filterCat;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handleSaveArticle = () => {
    if (!modal) return;
    if (!modal.item.title.trim()) {
      onNotify('Judul artikel wajib diisi.');
      return;
    }
    const clean: NewsItem = {
      ...modal.item,
      content: modal.item.content.map((c) => c.trim()).filter(Boolean),
    };
    if (clean.content.length === 0) {
      clean.content = [clean.excerpt.trim() || clean.title.trim()];
    }
    const res = updateSiteData((prev) => {
      let nextList = modal.isNew
        ? [clean, ...prev.newsItems]
        : prev.newsItems.map((n) => (n.id === clean.id ? clean : n));
      if (clean.featured) {
        nextList = nextList.map((n) => ({ ...n, featured: n.id === clean.id }));
      }
      return { ...prev, newsItems: nextList };
    });
    if (res.ok) {
      onNotify(modal.isNew ? 'Artikel baru diterbitkan.' : 'Artikel diperbarui.');
      setModal(null);
    } else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const toggleFeatured = (item: NewsItem) => {
    updateSiteData((prev) => ({
      ...prev,
      newsItems: prev.newsItems.map((n) => ({
        ...n,
        featured: n.id === item.id ? !item.featured : false,
      })),
    }));
    onNotify(item.featured ? 'Sorotan berita dilepas.' : `"${item.title.slice(0, 35)}..." dijadikan sorotan utama.`);
  };

  return (
    <div className="space-y-6">
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'artikel', label: `Daftar Berita (${data.newsItems.length})` },
          { key: 'halaman', label: 'Header Halaman Berita' },
        ]}
      />

      {tab === 'artikel' && (
        <SectionCard
          title="Manajemen Berita, Prestasi, Agenda & Pengumuman"
          description="3 artikel teratas tampil di Beranda, seluruh artikel tampil di halaman Berita & Prestasi."
          action={
            <PrimaryButton onClick={() => setModal({ item: BLANK_NEWS(), isNew: true })}>
              <Plus className="w-4 h-4" />
              Tulis Artikel Baru
            </PrimaryButton>
          }
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap gap-1.5">
              {(['Semua', 'Prestasi', 'Berita', 'Agenda', 'Pengumuman'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    filterCat === cat
                      ? 'bg-[#0B3B2E] text-white'
                      : 'bg-[#FBF9F4] border border-[#E6DFCE] text-[#4E5E57]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-[#4E5E57] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari judul artikel..."
                className="w-full pl-9 pr-3 py-2 rounded-full bg-[#FBF9F4] border border-[#E6DFCE] text-xs focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/25"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="Belum ada artikel"
              description="Coba ubah filter pencarian atau tambahkan berita baru."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const realIdx = data.newsItems.findIndex((n) => n.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] flex flex-col md:flex-row gap-4 items-start md:items-center"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-20 w-28 rounded-xl object-cover border border-[#E6DFCE] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-full bg-[#0B3B2E]/10 text-[#0B3B2E] text-[10px] font-bold uppercase tracking-wider">
                          {item.category}
                        </span>
                        {item.featured && (
                          <span className="px-2 py-0.5 rounded-full bg-[#C59B42] text-[#07271E] text-[10px] font-bold inline-flex items-center gap-1">
                            <Star className="w-3 h-3 fill-current" /> Sorotan
                          </span>
                        )}
                        <span className="text-[11px] text-[#4E5E57]">
                          {item.date} · {item.readTime}
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-base text-[#0B3B2E] leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#4E5E57] line-clamp-2 mt-0.5">{item.excerpt}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(item)}
                        title="Jadikan Sorotan Utama"
                        className={`h-8 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          item.featured
                            ? 'bg-[#C59B42] border-[#C59B42] text-[#07271E]'
                            : 'bg-white border-[#E6DFCE] text-[#4E5E57] hover:text-[#0B3B2E]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${item.featured ? 'fill-current' : ''}`} />
                      </button>
                      {filterCat === 'Semua' && !query && (
                        <MoveButtons
                          index={realIdx}
                          total={data.newsItems.length}
                          onMove={(dir) =>
                            updateSiteData((prev) => ({
                              ...prev,
                              newsItems: moveArrayItem(prev.newsItems, realIdx, dir),
                            }))
                          }
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setModal({
                            item: { ...item, content: [...item.content] },
                            isNew: false,
                          })
                        }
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
                );
              })}
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'halaman' && (
        <>
          <SectionCard title="Pengaturan Header Halaman Berita">
            <div className="space-y-4">
              <TextInput
                label="Judul Hero Halaman Berita"
                value={npc.heroTitle}
                onChange={(v) => setNpc({ ...npc, heroTitle: v })}
              />
              <TextArea
                label="Subjudul Hero"
                rows={2}
                value={npc.heroSubtitle}
                onChange={(v) => setNpc({ ...npc, heroSubtitle: v })}
              />
              <TextInput
                label="Placeholder Kolom Pencarian"
                value={npc.searchPlaceholder}
                onChange={(v) => setNpc({ ...npc, searchPlaceholder: v })}
              />
            </div>
          </SectionCard>
          <StickySaveBar
            dirty={npcDirty}
            onSave={() => {
              const res = saveSiteChanges({ ...data, newsPageContent: npc });
              if (res.ok) onNotify('Header halaman Berita disimpan.');
              else onNotify(res.error ?? 'Gagal menyimpan.');
            }}
            onDiscard={() => setNpc(JSON.parse(JSON.stringify(data.newsPageContent)))}
          />
        </>
      )}

      <AdminModal
        open={Boolean(modal)}
        title={modal?.isNew ? 'Tulis Artikel Baru' : 'Edit Artikel'}
        onClose={() => setModal(null)}
        maxWidth="max-w-3xl"
        footer={
          <>
            <SecondaryButton onClick={() => setModal(null)}>Batal</SecondaryButton>
            <PrimaryButton onClick={handleSaveArticle}>Simpan & Tayangkan</PrimaryButton>
          </>
        }
      >
        {modal && (
          <div className="space-y-4">
            <TextInput
              label="Judul Artikel"
              required
              value={modal.item.title}
              onChange={(v) => setModal({ ...modal, item: { ...modal.item, title: v } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectInput
                label="Kategori"
                value={modal.item.category}
                options={[
                  { label: 'Berita', value: 'Berita' },
                  { label: 'Prestasi', value: 'Prestasi' },
                  { label: 'Agenda', value: 'Agenda' },
                  { label: 'Pengumuman', value: 'Pengumuman' },
                ]}
                onChange={(v) => setModal({ ...modal, item: { ...modal.item, category: v } })}
              />
              <TextInput
                label="Tanggal / Label Waktu"
                placeholder="21 Desember 2026"
                value={modal.item.date}
                onChange={(v) => setModal({ ...modal, item: { ...modal.item, date: v } })}
              />
              <TextInput
                label="Estimasi Baca"
                placeholder="3 menit baca"
                value={modal.item.readTime}
                onChange={(v) => setModal({ ...modal, item: { ...modal.item, readTime: v } })}
              />
            </div>
            <TextArea
              label="Ringkasan Singkat (Excerpt)"
              hint="Ditampilkan pada kartu pratinjau berita."
              rows={2}
              value={modal.item.excerpt}
              onChange={(v) => setModal({ ...modal, item: { ...modal.item, excerpt: v } })}
            />
            <StringListEditor
              label="Isi Paragraf Artikel"
              hint="Setiap baris merupakan satu paragraf terpisah."
              items={modal.item.content}
              onChange={(next) => setModal({ ...modal, item: { ...modal.item, content: next } })}
              multiline
              addLabel="Tambah Paragraf"
            />
            <ImageField
              label="Foto Sampul Artikel"
              value={modal.item.image}
              onChange={(v) => setModal({ ...modal, item: { ...modal.item, image: v } })}
            />
            <ToggleSwitch
              checked={Boolean(modal.item.featured)}
              onChange={(checked) =>
                setModal({ ...modal, item: { ...modal.item, featured: checked } })
              }
              label="Jadikan Sorotan Utama di Halaman Berita"
              description="Otomatis memindahkan sorotan dari artikel sebelumnya."
            />
          </div>
        )}
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Artikel?"
        message={`Artikel "${deleteTarget?.title ?? ''}" akan dihapus dari halaman Beranda dan Berita.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          updateSiteData((prev) => ({
            ...prev,
            newsItems: prev.newsItems.filter((n) => n.id !== deleteTarget.id),
          }));
          onNotify('Artikel berhasil dihapus.');
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
