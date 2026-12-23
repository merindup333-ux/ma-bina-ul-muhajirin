import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Compass,
  Cpu,
  GraduationCap,
  Library,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { HeroStatIconName, NewsItem, ProgramItem, RouteKey } from '../types';
import { Reveal } from '../components/Reveal';
import { PrincipalAvatar } from '../components/PrincipalAvatar';

interface HomePageProps {
  onNavigate: (route: RouteKey) => void;
  onSelectArticle: (article: NewsItem) => void;
  onOpenLightbox: (index: number) => void;
}

const PROGRAM_ICON = (name: ProgramItem['iconName']) => {
  switch (name) {
    case 'quran':
      return <Sparkles className="w-5 h-5" />;
    case 'cpu':
      return <Cpu className="w-5 h-5" />;
    case 'library':
      return <Library className="w-5 h-5" />;
    default:
      return <BookOpen className="w-5 h-5" />;
  }
};

const STAT_ICON = (name: HeroStatIconName) => {
  switch (name) {
    case 'shield':
      return ShieldCheck;
    case 'compass':
      return Compass;
    case 'graduation':
      return GraduationCap;
    case 'star':
      return Star;
    case 'book':
      return BookOpen;
    default:
      return Award;
  }
};

export function HomePage({ onNavigate, onSelectArticle, onOpenLightbox }: HomePageProps) {
  const { data } = useSiteData();
  const {
    siteInfo,
    sectionVisibility: vis,
    homeContent: hc,
    visionText,
    missionItems,
    programs,
    extracurriculars,
    foundationUnits,
    newsItems,
    galleryItems,
    ppdbSteps,
  } = data;

  const [newsFilter, setNewsFilter] = useState<'Semua' | NewsItem['category']>('Semua');
  const [activeProgramId, setActiveProgramId] = useState<string>(() => programs[0]?.id ?? '');

  const activeProgram = programs.find((p) => p.id === activeProgramId) ?? programs[0] ?? null;

  const filteredNews =
    newsFilter === 'Semua'
      ? newsItems.slice(0, 3)
      : newsItems.filter((item) => item.category === newsFilter).slice(0, 3);

  return (
    <div className="bg-[#FBF9F4]">
      {/* 1. FULL-BLEED EDITORIAL HERO */}
      <section className="relative min-h-[82vh] lg:min-h-[86vh] flex flex-col justify-end overflow-hidden bg-[#07271E]">
        <img
          src={hc.heroImage}
          alt={`Lingkungan ${siteInfo.officialName}`}
          className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
        />
        {/* Layered directional emerald scrim for high legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07271E]/95 via-[#07271E]/55 to-[#07271E]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07271E]/90 via-[#07271E]/45 to-transparent" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 lg:pb-16">
          <div className="max-w-3xl space-y-6">
            {siteInfo.bismillah && (
              <p
                dir="rtl"
                className="font-arabic text-2xl sm:text-3xl text-[#DEC07A] tracking-normal animate-fade-up"
                aria-label="Bismillahirrahmanirrahim"
              >
                {siteInfo.bismillah}
              </p>
            )}

            {hc.heroBadge && (
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#DEC07A]/35 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#F4E7C1] animate-fade-up">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DEC07A]" />
                {hc.heroBadge}
              </div>
            )}

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold text-white leading-[1.12] tracking-tight animate-fade-up-delay-1">
              {hc.heroTitlePrefix1}
              <span className="italic text-[#DEC07A] font-medium">{hc.heroTitleHighlight1}</span>,
              <br />
              {hc.heroTitlePrefix2}
              <span className="italic text-[#DEC07A] font-medium">{hc.heroTitleHighlight2}</span>.
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl animate-fade-up-delay-2">
              {hc.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2 animate-fade-up-delay-3">
              <button
                type="button"
                onClick={() => onNavigate('ppdb')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#C59B42] text-[#07271E] font-bold text-sm hover:bg-[#DEC07A] transition-all shadow-lg shadow-[#07271E]/40 cursor-pointer"
              >
                <span>{hc.heroPrimaryCta}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profil')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/35 text-white font-semibold text-sm hover:bg-white/20 transition-all cursor-pointer"
              >
                <span>{hc.heroSecondaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Integrated Verified Identity Strip */}
          {vis.showHeroStats && hc.heroStats.length > 0 && (
            <div className="mt-12 lg:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-8 border-t border-white/15">
              {hc.heroStats.map((item) => {
                const Icon = STAT_ICON(item.iconName);
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#07271E]/55 backdrop-blur-md border border-white/12"
                  >
                    <div className="h-9 w-9 rounded-xl bg-[#C59B42]/20 border border-[#DEC07A]/35 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#DEC07A]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[#F4E7C1]/70">
                        {item.label}
                      </p>
                      <p className="font-display text-base sm:text-lg font-bold text-white leading-tight mt-0.5 truncate">
                        {item.value}
                      </p>
                      <p className="text-[11px] text-white/65 mt-0.5">{item.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 2. SAMBUTAN KEPALA MADRASAH */}
      {vis.showPrincipalWelcome && (
        <section className="py-20 lg:py-28 bg-[#FBF9F4] bg-khatam-light relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Dignified Architectural Crest Card */}
              <Reveal className="lg:col-span-5">
                <div className="relative rounded-3xl overflow-hidden bg-[#0B3B2E] text-white p-8 sm:p-10 shadow-xl ring-1 ring-[#C59B42]/30">
                  <div className="absolute inset-0 bg-khatam-dark opacity-90" />
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <PrincipalAvatar
                      src={siteInfo.principalPhoto}
                      name={siteInfo.principal}
                      size="lg"
                      className="mb-6"
                    />
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#DEC07A] font-semibold">
                      {hc.principalBadge}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-2 leading-snug">
                      {siteInfo.principal}
                    </h3>
                    <p className="text-sm text-[#F4E7C1]/80 mt-1">{hc.principalRoleLabel}</p>
                    <div className="w-20 my-6 gold-rule" />
                    <blockquote className="font-display italic text-[15px] sm:text-base text-white/90 leading-relaxed">
                      “{hc.principalQuote}”
                    </blockquote>
                    <div className="mt-7 w-full pt-5 border-t border-white/15 flex items-center justify-center gap-2 text-xs text-[#DEC07A]/90">
                      <Star className="w-3.5 h-3.5 fill-[#DEC07A]" />
                      <span>{siteInfo.foundation}</span>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Welcome Editorial Copy */}
              <Reveal delay={120} className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-3">
                    {hc.welcomeEyebrow}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3B2E] leading-[1.2]">
                    {hc.welcomeTitle}
                  </h2>
                </div>

                <div className="space-y-4 text-[15px] sm:text-base text-[#4E5E57] leading-relaxed">
                  {hc.welcomeParagraphs.map((para, i) => (
                    <p key={i}>
                      {i === 0 && hc.welcomeGreeting && (
                        <>
                          <strong className="text-[#0B3B2E]">{hc.welcomeGreeting}</strong>{' '}
                        </>
                      )}
                      {para}
                    </p>
                  ))}
                </div>

                {/* Key Pillars */}
                {hc.welcomePillars.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {hc.welcomePillars.map((pillar) => (
                      <div
                        key={pillar.id}
                        className="p-4 rounded-2xl bg-white border border-[#E6DFCE] shadow-[0_2px_12px_rgba(7,39,30,0.03)] hover:border-[#C59B42]/60 transition-colors"
                      >
                        <h4 className="font-sans font-bold text-sm text-[#0B3B2E]">
                          {pillar.title}
                        </h4>
                        <p className="text-xs text-[#4E5E57] mt-1 leading-relaxed">{pillar.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('profil')}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0B3B2E] hover:text-[#115240] group cursor-pointer"
                  >
                    <span>{hc.welcomeLinkLabel}</span>
                    <ArrowRight className="w-4 h-4 text-[#C59B42] group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* 3. VISI & MISI */}
      {vis.showVisionMisi && (
        <section className="py-20 lg:py-28 bg-[#0B3B2E] bg-khatam-dark text-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <Reveal className="max-w-4xl mx-auto text-center space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#DEC07A]">
                {hc.visionLabel}
              </p>
              <h2 className="font-display italic text-2xl sm:text-3xl lg:text-4xl font-medium text-white leading-[1.35]">
                “{visionText}”
              </h2>
              <div className="w-28 mx-auto gold-rule pt-2" />
            </Reveal>

            {missionItems.length > 0 && (
              <div className="mt-14 lg:mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {missionItems.map((mission, idx) => (
                  <Reveal key={`${mission.number}-${idx}`} delay={idx * 80}>
                    <div className="h-full p-6 sm:p-7 rounded-2xl bg-[#07271E]/65 border border-[#DEC07A]/20 hover:border-[#DEC07A]/55 transition-all group">
                      <span className="font-display text-3xl font-bold text-[#DEC07A]/90 group-hover:text-[#DEC07A] transition-colors">
                        {mission.number}
                      </span>
                      <h3 className="font-sans text-base font-bold text-white mt-4 mb-2.5 leading-snug">
                        {mission.title}
                      </h3>
                      <p className="text-sm text-white/75 leading-relaxed">{mission.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. PROGRAM UNGGULAN INTERAKTIF */}
      {vis.showPrograms && programs.length > 0 && activeProgram && (
        <section className="py-20 lg:py-28 bg-[#F3EFE4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2.5">
                  {hc.programsEyebrow}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3B2E] leading-tight">
                  {hc.programsTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('akademik')}
                className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-full border border-[#0B3B2E]/25 bg-white text-[#0B3B2E] text-sm font-semibold hover:bg-[#0B3B2E] hover:text-white transition-colors cursor-pointer"
              >
                <span>{hc.programsLinkLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Program Selector List */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                {programs.map((prog) => {
                  const isActive = activeProgram.id === prog.id;
                  return (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => setActiveProgramId(prog.id)}
                      className={`text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0B3B2E] border-[#0B3B2E] text-white shadow-lg'
                          : 'bg-white border-[#E6DFCE] text-[#18221E] hover:border-[#C59B42]/60'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#C59B42] text-[#07271E]'
                              : 'bg-[#F3EFE4] text-[#0B3B2E]'
                          }`}
                        >
                          {PROGRAM_ICON(prog.iconName)}
                        </div>
                        <div className="min-w-0">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-[0.14em] ${
                              isActive ? 'text-[#DEC07A]' : 'text-[#C59B42]'
                            }`}
                          >
                            {prog.tag}
                          </span>
                          <h3 className="font-display text-lg font-bold leading-snug mt-0.5">
                            {prog.title}
                          </h3>
                          <p
                            className={`text-xs mt-1.5 leading-relaxed line-clamp-2 ${
                              isActive ? 'text-white/80' : 'text-[#4E5E57]'
                            }`}
                          >
                            {prog.shortDesc}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Program Showcase Card */}
              <div className="lg:col-span-7">
                <div className="h-full bg-white rounded-3xl overflow-hidden border border-[#E6DFCE] shadow-md flex flex-col">
                  <div className="relative h-64 sm:h-72 overflow-hidden bg-[#0B3B2E]">
                    <img
                      src={activeProgram.image}
                      alt={activeProgram.title}
                      className="h-full w-full object-cover transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07271E]/80 via-[#07271E]/20 to-transparent" />
                    <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-full bg-[#C59B42] text-[#07271E] text-[11px] font-bold uppercase tracking-wider">
                          {activeProgram.tag}
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
                          {activeProgram.title}
                        </h3>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <p className="text-[15px] text-[#4E5E57] leading-relaxed">
                        {activeProgram.fullDesc}
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {activeProgram.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-[#18221E]">
                            <span className="h-5 w-5 rounded-full bg-[#0B3B2E]/10 text-[#0B3B2E] flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                              ✓
                            </span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-5 border-t border-[#E6DFCE] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#4E5E57]">
                        {activeProgram.schedule}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('ppdb')}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B3B2E] hover:text-[#115240] cursor-pointer"
                      >
                        <span>{hc.programsCtaLabel}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#C59B42]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. PRESTASI & EKSTRAKURIKULER */}
      {vis.showExtracurriculars && (
        <section className="py-20 lg:py-28 bg-[#FBF9F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <Reveal className="lg:col-span-6 relative">
                <div className="rounded-3xl overflow-hidden shadow-xl border border-[#E6DFCE] bg-[#0B3B2E]">
                  <img
                    src={hc.achievementImage}
                    alt={`Prestasi siswa ${siteInfo.shortName}`}
                    className="w-full h-[360px] sm:h-[430px] object-cover"
                  />
                </div>
                <div className="sm:absolute sm:-bottom-6 sm:left-6 sm:right-6 mt-4 sm:mt-0 p-5 rounded-2xl bg-[#07271E] text-white shadow-2xl border border-[#DEC07A]/35 flex items-start gap-4">
                  <div className="h-11 w-11 rounded-xl bg-[#C59B42] text-[#07271E] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#DEC07A]">
                      {hc.achievementCardEyebrow}
                    </p>
                    <p className="text-sm text-white/90 mt-1 leading-relaxed">
                      {hc.achievementCardText}
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={100} className="lg:col-span-6 space-y-6 lg:pl-4 pt-2 sm:pt-8 lg:pt-0">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2.5">
                    {hc.extracurricularEyebrow}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3B2E] leading-tight">
                    {hc.extracurricularTitle}
                  </h2>
                  <p className="text-[15px] text-[#4E5E57] mt-3 leading-relaxed">
                    {hc.extracurricularDesc}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {extracurriculars.slice(0, 6).map((ekskul) => (
                    <div
                      key={ekskul.id}
                      className="p-4 rounded-2xl bg-white border border-[#E6DFCE] hover:border-[#C59B42]/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-[#0B3B2E]/8 text-[#0B3B2E]">
                          {ekskul.badge}
                        </span>
                      </div>
                      <h3 className="font-sans font-bold text-sm text-[#0B3B2E]">{ekskul.name}</h3>
                      <p className="text-xs text-[#4E5E57] mt-1 leading-relaxed">{ekskul.desc}</p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('akademik')}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#0B3B2E] hover:text-[#115240] group cursor-pointer"
                >
                  <span>{hc.extracurricularLinkLabel}</span>
                  <ArrowRight className="w-4 h-4 text-[#C59B42] group-hover:translate-x-1 transition-transform" />
                </button>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* 6. JEJARING PENDIDIKAN YAYASAN */}
      {vis.showFoundation && foundationUnits.length > 0 && (
        <section className="py-16 lg:py-20 bg-[#F3EFE4] border-y border-[#E6DFCE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                {hc.foundationEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3B2E]">
                {hc.foundationTitle}
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {foundationUnits.map((unit, idx) => (
                <Reveal key={`${unit.name}-${idx}`} delay={idx * 60}>
                  <div
                    className={`h-full p-5 rounded-2xl border flex flex-col justify-between transition-all ${
                      unit.current
                        ? 'bg-[#0B3B2E] border-[#C59B42] text-white shadow-lg'
                        : 'bg-white border-[#E6DFCE] text-[#18221E]'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-[0.15em] ${
                          unit.current ? 'text-[#DEC07A]' : 'text-[#C59B42]'
                        }`}
                      >
                        {unit.level}
                      </span>
                      <h3 className="font-display text-base font-bold mt-1.5 leading-snug">
                        {unit.name}
                      </h3>
                      <p
                        className={`text-xs mt-2 leading-relaxed ${
                          unit.current ? 'text-white/80' : 'text-[#4E5E57]'
                        }`}
                      >
                        {unit.desc}
                      </p>
                    </div>
                    {unit.current && (
                      <span className="mt-4 inline-flex items-center self-start px-2.5 py-1 rounded-full bg-[#C59B42] text-[#07271E] text-[10px] font-bold uppercase tracking-wider">
                        Saat Ini
                      </span>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. BERITA, PRESTASI & PENGUMUMAN */}
      {vis.showNews && (
        <section className="py-20 lg:py-28 bg-[#FBF9F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                  {hc.newsEyebrow}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3B2E]">
                  {hc.newsTitle}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['Semua', 'Prestasi', 'Berita', 'Agenda', 'Pengumuman'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewsFilter(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      newsFilter === cat
                        ? 'bg-[#0B3B2E] text-white shadow-sm'
                        : 'bg-white border border-[#E6DFCE] text-[#4E5E57] hover:border-[#0B3B2E]/40'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredNews.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-3xl border border-[#E6DFCE] text-sm text-[#4E5E57]">
                Belum ada artikel pada kategori ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredNews.map((item, idx) => (
                  <Reveal key={item.id} delay={idx * 70}>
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
                        <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#07271E]/85 backdrop-blur-sm text-[#DEC07A] text-[11px] font-bold uppercase tracking-wider">
                          {item.category}
                        </span>
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#4E5E57] mb-2">
                            {item.date} · {item.readTime}
                          </p>
                          <h3 className="font-display text-lg font-bold text-[#0B3B2E] leading-snug group-hover:text-[#115240] transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-sm text-[#4E5E57] mt-2.5 leading-relaxed line-clamp-3">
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

            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => onNavigate('berita')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#0B3B2E]/25 bg-white text-[#0B3B2E] text-sm font-semibold hover:bg-[#0B3B2E] hover:text-white transition-colors cursor-pointer"
              >
                <span>{hc.newsLinkLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 8. GALERI KEHIDUPAN MADRASAH */}
      {vis.showGallery && galleryItems.length > 0 && (
        <section className="py-20 lg:py-24 bg-[#F3EFE4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                  {hc.galleryEyebrow}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3B2E]">
                  {hc.galleryTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('galeri')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B3B2E] hover:text-[#115240] cursor-pointer"
              >
                <span>{hc.galleryLinkLabel}</span>
                <ArrowRight className="w-4 h-4 text-[#C59B42]" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryItems.slice(0, 6).map((item, idx) => (
                <Reveal key={item.id} delay={idx * 50}>
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(idx)}
                    className="w-full text-left group relative h-64 rounded-2xl overflow-hidden bg-[#0B3B2E] border border-[#E6DFCE] shadow-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B2E]"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07271E]/85 via-[#07271E]/15 to-transparent opacity-90 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#DEC07A]">
                        {item.category}
                      </span>
                      <p className="font-display font-bold text-base leading-snug mt-0.5">
                        {item.title}
                      </p>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. CTA BANNER PPDB */}
      {vis.showPpdbBanner && (
        <section className="relative py-20 lg:py-28 overflow-hidden bg-[#07271E]">
          <img
            src={hc.ppdbBannerImage}
            alt="Halaman masjid dan lingkungan pesantren"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07271E]/95 via-[#0B3B2E]/88 to-[#07271E]/85" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5 text-white">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C59B42]/20 border border-[#DEC07A]/40 text-xs font-bold uppercase tracking-[0.16em] text-[#DEC07A]">
                  {hc.ppdbBannerBadge}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight">
                  {hc.ppdbBannerTitle}
                </h2>
                <p className="text-base text-white/85 leading-relaxed">{hc.ppdbBannerDesc}</p>
                <div className="flex flex-wrap gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('ppdb')}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C59B42] text-[#07271E] font-bold text-sm hover:bg-[#DEC07A] transition-all shadow-lg cursor-pointer"
                  >
                    <span>{hc.ppdbBannerPrimaryCta}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <a
                    href={`https://wa.me/${siteInfo.whatsappNumber}?text=${encodeURIComponent(
                      hc.ppdbBannerWaMessage
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/30 text-white font-semibold text-sm hover:bg-white/20 transition-all"
                  >
                    <MessageCircle className="w-4 h-4 text-[#DEC07A]" />
                    <span>{hc.ppdbBannerWaLabel}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ppdbSteps.map((st, i) => (
                  <div
                    key={`${st.step}-${i}`}
                    className="p-5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/15"
                  >
                    <span className="font-display text-2xl font-bold text-[#DEC07A]">{st.step}</span>
                    <h3 className="font-sans text-sm font-bold text-white mt-2">{st.title}</h3>
                    <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{st.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
