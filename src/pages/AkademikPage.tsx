import { useState } from 'react';
import { Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { ExtracurricularItem, RouteKey } from '../types';
import { Reveal } from '../components/Reveal';

interface AkademikPageProps {
  onNavigate: (route: RouteKey) => void;
}

export function AkademikPage({ onNavigate }: AkademikPageProps) {
  const { data } = useSiteData();
  const { academicContent: ac, programs, extracurriculars, facilities } = data;

  const [ekskulFilter, setEkskulFilter] = useState<'Semua' | ExtracurricularItem['category']>(
    'Semua'
  );
  const [facilityFilter, setFacilityFilter] = useState<
    'Semua' | 'Akademik' | 'Pesantren' | 'Umum'
  >('Semua');

  const filteredEkskul =
    ekskulFilter === 'Semua'
      ? extracurriculars
      : extracurriculars.filter((e) => e.category === ekskulFilter);

  const filteredFacilities =
    facilityFilter === 'Semua'
      ? facilities
      : facilities.filter((f) => f.category === facilityFilter);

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
            <span className="text-white/80">Akademik & Program</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {ac.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-white/80 mt-4 max-w-2xl leading-relaxed">
            {ac.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Programs Detail */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {programs.map((prog, idx) => (
            <Reveal key={prog.id}>
              <div
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
                  idx % 2 === 1 ? 'lg:flex-row-reverse' : ''
                }`}
              >
                <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="rounded-3xl overflow-hidden border border-[#E6DFCE] shadow-lg bg-[#0B3B2E]">
                    <img
                      src={prog.image}
                      alt={prog.title}
                      className="w-full h-64 sm:h-80 object-cover"
                    />
                  </div>
                </div>
                <div className={`lg:col-span-6 space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#0B3B2E]/10 text-[#0B3B2E] text-xs font-bold uppercase tracking-wider">
                    {prog.tag}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3B2E]">
                    {prog.title}
                  </h2>
                  <p className="text-[15px] text-[#4E5E57] leading-relaxed">{prog.fullDesc}</p>
                  <ul className="space-y-2.5 pt-2">
                    {prog.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#18221E]">
                        <CheckCircle2 className="w-4 h-4 text-[#0B3B2E] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs font-semibold text-[#C59B42] pt-2">{prog.schedule}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Ekstrakurikuler Filterable */}
      <section className="py-16 lg:py-24 bg-[#F3EFE4] border-y border-[#E6DFCE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                {ac.extracurricularEyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0B3B2E]">
                {ac.extracurricularTitle}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                ['Semua', 'Kepemimpinan', 'Keagamaan', 'Keterampilan', 'Seni & Olahraga'] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setEkskulFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    ekskulFilter === cat
                      ? 'bg-[#0B3B2E] text-white'
                      : 'bg-white border border-[#E6DFCE] text-[#4E5E57] hover:border-[#0B3B2E]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredEkskul.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-2xl bg-white border border-[#E6DFCE] hover:border-[#C59B42]/60 transition-all flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-[#0B3B2E]/8 text-[#0B3B2E]">
                      {item.badge}
                    </span>
                    <span className="text-[10px] font-medium text-[#4E5E57]">{item.category}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B3B2E]">{item.name}</h3>
                  <p className="text-sm text-[#4E5E57] mt-2 leading-relaxed">{item.desc}</p>
                </div>
                {item.achievement && (
                  <div className="p-3 rounded-xl bg-[#0B3B2E]/5 border border-[#C59B42]/30 flex items-start gap-2 text-xs text-[#0B3B2E]">
                    <Award className="w-4 h-4 text-[#C59B42] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item.achievement}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fasilitas */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                {ac.facilityEyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0B3B2E]">
                {ac.facilityTitle}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['Semua', 'Akademik', 'Pesantren', 'Umum'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFacilityFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    facilityFilter === cat
                      ? 'bg-[#0B3B2E] text-white'
                      : 'bg-white border border-[#E6DFCE] text-[#4E5E57] hover:border-[#0B3B2E]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFacilities.map((fac) => (
              <div
                key={fac.id}
                className="bg-white rounded-3xl overflow-hidden border border-[#E6DFCE] shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="relative h-52 bg-[#0B3B2E]">
                  <img
                    src={fac.image}
                    alt={fac.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#07271E]/85 text-[#DEC07A] text-[11px] font-bold">
                    {fac.category}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-lg font-bold text-[#0B3B2E]">{fac.name}</h3>
                  <p className="text-sm text-[#4E5E57] mt-2 leading-relaxed">{fac.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 p-8 sm:p-10 rounded-3xl bg-[#0B3B2E] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold">{ac.ctaTitle}</h3>
              <p className="text-sm text-white/80 mt-1.5">{ac.ctaDesc}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('ppdb')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C59B42] text-[#07271E] font-bold text-sm hover:bg-[#DEC07A] transition-colors cursor-pointer"
              >
                <span>{ac.ctaPrimaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kontak')}
                className="px-6 py-3 rounded-full border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors cursor-pointer"
              >
                {ac.ctaSecondaryLabel}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
