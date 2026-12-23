import { ArrowRight, Award, MapPin, ShieldCheck, Star } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { RouteKey } from '../types';
import { Reveal } from '../components/Reveal';
import { PrincipalAvatar } from '../components/PrincipalAvatar';

interface ProfilPageProps {
  onNavigate: (route: RouteKey) => void;
}

export function ProfilPage({ onNavigate }: ProfilPageProps) {
  const { data } = useSiteData();
  const {
    siteInfo,
    profileContent: pc,
    identityRows,
    visionText,
    missionItems,
    managementUnits,
    foundationUnits,
  } = data;

  return (
    <div className="bg-[#FBF9F4]">
      {/* Page Hero */}
      <section className="relative bg-[#0B3B2E] bg-khatam-dark text-white py-16 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-2 text-xs text-[#DEC07A] font-medium mb-4">
            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="hover:underline cursor-pointer"
            >
              Beranda
            </button>
            <span>/</span>
            <span className="text-white/80">Profil Madrasah</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {pc.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-white/80 mt-4 max-w-2xl leading-relaxed">
            {pc.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Overview & Leadership Card */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <Reveal className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                  {pc.aboutEyebrow}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3B2E]">
                  {pc.aboutTitle}
                </h2>
              </div>
              <div className="space-y-4 text-[15px] text-[#4E5E57] leading-relaxed">
                {pc.aboutParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="rounded-2xl overflow-hidden border border-[#E6DFCE] shadow-md">
                <img
                  src={pc.aboutImage}
                  alt={`Gedung ${siteInfo.shortName}`}
                  className="w-full h-64 sm:h-80 object-cover"
                />
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl bg-[#0B3B2E] text-white p-8 shadow-xl relative overflow-hidden">
                <div className="absolute inset-0 bg-khatam-dark opacity-80" />
                <div className="relative z-10 flex flex-col items-center text-center">
                  <PrincipalAvatar
                    src={siteInfo.principalPhoto}
                    name={siteInfo.principal}
                    size="md"
                    className="mb-5"
                  />
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C59B42]/20 border border-[#DEC07A]/40 text-xs font-semibold text-[#DEC07A]">
                    <Award className="w-3.5 h-3.5" />
                    Terakreditasi {siteInfo.accreditation} · {siteInfo.accreditationNote}
                  </span>
                  <h3 className="font-display text-xl font-bold mt-4">{siteInfo.principal}</h3>
                  <p className="text-xs text-[#F4E7C1]/80 mt-1">Kepala Madrasah</p>
                  <div className="w-20 my-5 gold-rule" />
                  <div className="w-full space-y-2.5 text-left text-xs text-white/85 bg-[#07271E]/60 p-4 rounded-2xl border border-white/10">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#DEC07A] shrink-0" />
                      <span>
                        NPSN: <strong>{siteInfo.npsn}</strong> · NSM: <strong>{siteInfo.nsm}</strong>
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#DEC07A] shrink-0 mt-0.5" />
                      <span>{siteInfo.addressShort}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#DEC07A] shrink-0" />
                      <span>Status: {siteInfo.status} (Di bawah Yayasan Islam)</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Identitas Resmi Table */}
      {identityRows.length > 0 && (
        <section className="py-16 bg-[#F3EFE4] border-y border-[#E6DFCE]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
                {pc.identityEyebrow}
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0B3B2E]">
                {pc.identityTitle}
              </h2>
            </Reveal>

            <Reveal delay={80}>
              <div className="bg-white rounded-3xl border border-[#E6DFCE] shadow-sm overflow-hidden">
                <dl className="divide-y divide-[#E6DFCE]">
                  {identityRows.map((row, idx) => (
                    <div
                      key={`${row.label}-${idx}`}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-6 py-4 hover:bg-[#FBF9F4] transition-colors"
                    >
                      <dt className="sm:col-span-4 text-xs sm:text-sm font-semibold text-[#4E5E57]">
                        {row.label}
                      </dt>
                      <dd className="sm:col-span-8 text-sm font-medium text-[#0B3B2E]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Visi & Misi */}
      <section className="py-16 lg:py-24 bg-[#0B3B2E] bg-khatam-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl mx-auto text-center mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#DEC07A] mb-3">
              Visi & Misi
            </p>
            <h2 className="font-display italic text-2xl sm:text-4xl font-medium leading-snug">
              “{visionText}”
            </h2>
          </Reveal>

          {missionItems.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-5xl mx-auto">
              {missionItems.map((item, idx) => (
                <Reveal key={`${item.number}-${idx}`} delay={idx * 70}>
                  <div className="p-6 rounded-2xl bg-[#07271E]/70 border border-[#DEC07A]/25 flex gap-4 h-full">
                    <span className="font-display text-3xl font-bold text-[#DEC07A] shrink-0">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="font-sans font-bold text-base text-white">{item.title}</h3>
                      <p className="text-sm text-white/75 mt-1.5 leading-relaxed">{item.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Unit Pengelolaan */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-2">
              {pc.managementEyebrow}
            </p>
            <h2 className="font-display text-3xl font-bold text-[#0B3B2E]">
              {pc.managementTitle}
            </h2>
            <p className="text-sm text-[#4E5E57] mt-2 leading-relaxed">{pc.managementDesc}</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {managementUnits.map((unit, idx) => (
              <Reveal key={`${unit.role}-${idx}`} delay={idx * 50}>
                <div
                  className={`h-full p-6 rounded-2xl border ${
                    unit.verified
                      ? 'bg-[#0B3B2E] text-white border-[#C59B42]/50 shadow-lg'
                      : 'bg-white border-[#E6DFCE]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-bold uppercase tracking-[0.15em] ${
                      unit.verified ? 'text-[#DEC07A]' : 'text-[#C59B42]'
                    }`}
                  >
                    {unit.role}
                  </p>
                  {unit.person && (
                    <h3 className="font-display text-lg font-bold mt-2">{unit.person}</h3>
                  )}
                  <p
                    className={`text-sm mt-2 leading-relaxed ${
                      unit.verified ? 'text-white/80' : 'text-[#4E5E57]'
                    }`}
                  >
                    {unit.focus}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Jejaring Yayasan */}
          {foundationUnits.length > 0 && (
            <div className="mt-16 pt-12 border-t border-[#E6DFCE]">
              <h3 className="font-display text-2xl font-bold text-[#0B3B2E] mb-6">
                {pc.foundationTitle}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {foundationUnits.map((u, idx) => (
                  <div
                    key={`${u.name}-${idx}`}
                    className={`p-5 rounded-2xl border ${
                      u.current
                        ? 'bg-[#0B3B2E] text-white border-[#C59B42]'
                        : 'bg-[#F3EFE4] border-[#E6DFCE]'
                    }`}
                  >
                    <p
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        u.current ? 'text-[#DEC07A]' : 'text-[#C59B42]'
                      }`}
                    >
                      {u.level}
                    </p>
                    <p className="font-display font-bold text-sm mt-1">{u.name}</p>
                    <p
                      className={`text-xs mt-1.5 leading-relaxed ${
                        u.current ? 'text-white/80' : 'text-[#4E5E57]'
                      }`}
                    >
                      {u.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => onNavigate('ppdb')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0B3B2E] text-white font-semibold text-sm hover:bg-[#115240] transition-colors shadow-md cursor-pointer"
            >
              <span>{pc.bottomCtaLabel}</span>
              <ArrowRight className="w-4 h-4 text-[#DEC07A]" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
