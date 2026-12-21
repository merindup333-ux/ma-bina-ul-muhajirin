import { useEffect, useState } from 'react';
import { Menu, X, Phone, Mail, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { RouteKey } from '../types';
import { SchoolLogo } from './SchoolLogo';
import { BroadcastTicker } from './BroadcastTicker';

interface HeaderProps {
  currentRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const { data } = useSiteData();
  const { siteInfo, navItems } = data;
  const visibleNav = navItems.filter((item) => item.enabled);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNav = (route: RouteKey) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <>
      {/* Top Institutional Utility Bar */}
      <div className="bg-[#07271E] text-[#F4E7C1]/90 text-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5 font-medium tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5 text-[#DEC07A] shrink-0" />
              <span>NPSN {siteInfo.npsn}</span>
            </span>
            <span className="hidden sm:inline text-[#DEC07A]/40">•</span>
            <span className="hidden sm:inline text-white/80">
              Terakreditasi {siteInfo.accreditation} ({siteInfo.accreditationNote})
            </span>
            <span className="hidden lg:inline text-[#DEC07A]/40">•</span>
            <span className="hidden lg:inline text-white/75">
              {siteInfo.foundation}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href={`tel:${siteInfo.whatsappNumber}`}
              className="hidden md:inline-flex items-center gap-1.5 text-white/85 hover:text-[#DEC07A] transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{siteInfo.phoneDisplay}</span>
            </a>
            <a
              href={`mailto:${siteInfo.email}`}
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-[#DEC07A] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{siteInfo.email}</span>
              <span className="sm:hidden">Email</span>
            </a>
          </div>
        </div>
      </div>

      {/* Scrolling Broadcast Announcement Ticker */}
      <BroadcastTicker config={data.broadcastConfig} onNavigate={handleNav} />

      {/* Main Sticky Navigation */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 no-print ${
          scrolled
            ? 'bg-[#FBF9F4]/95 backdrop-blur-md border-b border-[#E6DFCE] shadow-[0_8px_30px_rgba(7,39,30,0.06)]'
            : 'bg-[#FBF9F4] border-b border-[#E6DFCE]/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <button
            type="button"
            onClick={() => handleNav('beranda')}
            className="flex items-center gap-3.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B2E] rounded-xl cursor-pointer"
          >
            <SchoolLogo size="md" className="group-hover:ring-[#C59B42] transition-all" />
            <div className="leading-tight">
              <span className="block font-display text-[17px] sm:text-lg font-bold text-[#0B3B2E] tracking-tight">
                {siteInfo.shortName}
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#4E5E57]">
                {siteInfo.locationShort}
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi Utama">
            {visibleNav.map((item) => {
              const active = currentRoute === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item.key)}
                  className={`relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0B3B2E] font-semibold'
                      : 'text-[#4E5E57] hover:text-[#0B3B2E] hover:bg-[#F3EFE4]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-3.5 right-3.5 -bottom-0.5 h-[2px] rounded-full bg-[#C59B42]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right CTA & Mobile Trigger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleNav('ppdb')}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B2E] text-[#FBF9F4] text-sm font-semibold hover:bg-[#115240] transition-all shadow-sm hover:shadow-md ring-1 ring-[#C59B42]/40 cursor-pointer"
            >
              <span>{siteInfo.headerCtaLabel}</span>
              <ArrowUpRight className="w-4 h-4 text-[#DEC07A]" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-xl border border-[#E6DFCE] bg-white text-[#0B3B2E] hover:bg-[#F3EFE4] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Mobile"
        >
          <div
            className="absolute inset-0 bg-[#07271E]/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-[min(340px,88vw)] bg-[#FBF9F4] shadow-2xl flex flex-col">
            <div className="p-5 flex items-center justify-between border-b border-[#E6DFCE]">
              <div className="flex items-center gap-3">
                <SchoolLogo size="sm" />
                <div>
                  <p className="font-display font-bold text-[#0B3B2E] text-sm">
                    {siteInfo.shortName}
                  </p>
                  <p className="text-[11px] text-[#4E5E57]">
                    Terakreditasi {siteInfo.accreditation}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="h-9 w-9 rounded-lg flex items-center justify-center text-[#4E5E57] hover:bg-[#F3EFE4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {visibleNav.map((item) => {
                const active = currentRoute === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNav(item.key)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-left text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B3B2E] text-[#FBF9F4]'
                        : 'text-[#18221E] hover:bg-[#F3EFE4]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="h-2 w-2 rounded-full bg-[#DEC07A]" />}
                  </button>
                );
              })}

              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => handleNav('ppdb')}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#C59B42] text-[#07271E] font-bold text-sm hover:bg-[#DEC07A] transition-colors shadow-sm cursor-pointer"
                >
                  <span>{siteInfo.headerCtaLabel} Online</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </nav>

            <div className="p-5 bg-[#07271E] text-[#F4E7C1]/90 text-xs space-y-2">
              <p className="font-display italic text-[#DEC07A] text-sm">
                “{siteInfo.motto}”
              </p>
              <p className="text-white/75 leading-relaxed">{siteInfo.addressShort}</p>
              <p className="text-white/90 font-medium">{siteInfo.phoneDisplay}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
