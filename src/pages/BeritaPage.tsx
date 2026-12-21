import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { NewsItem, RouteKey } from '../types';
import { Reveal } from '../components/Reveal';

interface BeritaPageProps {
  onNavigate: (route: RouteKey) => void;
  onSelectArticle: (article: NewsItem) => void;
}

export function BeritaPage({ onNavigate, onSelectArticle }: BeritaPageProps) {
  const { data } = useSiteData();
  const { newsItems, newsPageContent: npc } = data;

  const [category, setCategory] = useState<'Semua' | NewsItem['category']>('Semua');
  const [query, setQuery] = useState('');

  const filtered = newsItems.filter((item) => {
    const matchCat = category === 'Semua' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const featured = newsItems.find((n) => n.featured);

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
            <span className="text-white/80">Berita & Prestasi</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {npc.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-white/80 mt-4 max-w-2xl leading-relaxed">
            {npc.heroSubtitle}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Featured Highlight */}
          {featured && category === 'Semua' && !query && (
            <Reveal>
              <article
                onClick={() => onSelectArticle(featured)}
                className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white border border-[#E6DFCE] shadow-md hover:shadow-xl hover:border-[#C59B42]/60 transition-all cursor-pointer group"
              >
                <div className="lg:col-span-6 relative min-h-[280px] bg-[#0B3B2E] overflow-hidden">
                  <img
                    src={featured.image}
                    alt={featured.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-5 left-5 px-3.5 py-1 rounded-full bg-[#C59B42] text-[#07271E] text-xs font-bold uppercase tracking-wider">
                    Sorotan · {featured.category}
                  </span>
                </div>
                <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center gap-4">
                  <p className="text-xs font-medium text-[#4E5E57]">
                    {featured.date} · {featured.readTime}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3B2E] leading-snug group-hover:text-[#115240] transition-colors">
                    {featured.title}
                  </h2>
                  <p className="text-[15px] text-[#4E5E57] leading-relaxed">{featured.excerpt}</p>
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B3B2E] pt-2">
                    Baca Selengkapnya
                    <ArrowRight className="w-4 h-4 text-[#C59B42] group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </article>
            </Reveal>
          )}

          {/* Search & Category Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E6DFCE]">
            <div className="flex flex-wrap gap-2">
              {(['Semua', 'Prestasi', 'Berita', 'Agenda', 'Pengumuman'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-[#0B3B2E] text-white'
                      : 'bg-white border border-[#E6DFCE] text-[#4E5E57] hover:border-[#0B3B2E]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#4E5E57] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={npc.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
              />
            </div>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-[#E6DFCE]">
              <p className="font-display text-xl font-bold text-[#0B3B2E]">
                Tidak ada artikel yang cocok
              </p>
              <p className="text-sm text-[#4E5E57] mt-1">
                Coba ubah kata kunci pencarian atau pilih kategori lain.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 50}>
                  <article
                    onClick={() => onSelectArticle(item)}
                    className="h-full bg-white rounded-3xl overflow-hidden border border-[#E6DFCE] shadow-sm hover:shadow-xl hover:border-[#C59B42]/60 transition-all group cursor-pointer flex flex-col"
                  >
                    <div className="relative h-52 overflow-hidden bg-[#0B3B2E]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#07271E]/85 text-[#DEC07A] text-[11px] font-bold uppercase tracking-wider">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#4E5E57] mb-2">
                          {item.date} · {item.readTime}
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#0B3B2E] leading-snug group-hover:text-[#115240]">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#4E5E57] mt-2 leading-relaxed line-clamp-3">
                          {item.excerpt}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B3B2E]">
                        Baca Selengkapnya
                        <ArrowRight className="w-3.5 h-3.5 text-[#C59B42] group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
