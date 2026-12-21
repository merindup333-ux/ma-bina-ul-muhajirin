import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { GalleryItem, RouteKey } from '../types';
import { Reveal } from '../components/Reveal';

interface GaleriPageProps {
  onNavigate: (route: RouteKey) => void;
  onOpenLightbox: (items: GalleryItem[], index: number) => void;
}

export function GaleriPage({ onNavigate, onOpenLightbox }: GaleriPageProps) {
  const { data } = useSiteData();
  const { galleryItems, galleryPageContent: gpc } = data;
  const [filter, setFilter] = useState<'Semua' | GalleryItem['category']>('Semua');

  const filtered =
    filter === 'Semua'
      ? galleryItems
      : galleryItems.filter((item) => item.category === filter);

  return (
    <div className="bg-[#FBF9F4]">
      {/* Page Hero */}
      <section className="bg-[#0B3B2E] bg-khatam-dark text-white py-16 lg:py-24">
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
            <span className="text-white/80">Galeri</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {gpc.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-white/80 mt-4 max-w-2xl leading-relaxed">
            {gpc.heroSubtitle}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div className="flex flex-wrap gap-2">
              {(['Semua', 'Kampus', 'Akademik', 'Pesantren', 'Kegiatan'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filter === cat
                      ? 'bg-[#0B3B2E] text-white shadow-sm'
                      : 'bg-white border border-[#E6DFCE] text-[#4E5E57] hover:border-[#0B3B2E]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#4E5E57]">
              Menampilkan {filtered.length} dokumentasi · Klik foto untuk memperbesar
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-[#E6DFCE] text-sm text-[#4E5E57]">
              Belum ada foto pada kategori ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 60}>
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(filtered, idx)}
                    className="w-full text-left group bg-white rounded-3xl overflow-hidden border border-[#E6DFCE] shadow-sm hover:shadow-xl hover:border-[#C59B42]/60 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B2E]"
                  >
                    <div className="relative h-64 overflow-hidden bg-[#0B3B2E]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-[#07271E]/0 group-hover:bg-[#07271E]/35 transition-colors flex items-center justify-center">
                        <span className="h-11 w-11 rounded-full bg-white/90 text-[#0B3B2E] flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-md">
                          <Maximize2 className="w-4 h-4" />
                        </span>
                      </div>
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#07271E]/85 text-[#DEC07A] text-[10px] font-bold uppercase tracking-[0.14em]">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold text-[#0B3B2E] group-hover:text-[#115240]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4E5E57] mt-1.5 leading-relaxed">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
