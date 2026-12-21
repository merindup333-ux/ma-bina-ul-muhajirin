import { MapPin, Phone, Mail, ExternalLink, ArrowUpRight, Lock } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { RouteKey } from '../types';
import { SchoolLogo } from './SchoolLogo';

interface FooterProps {
  onNavigate: (route: RouteKey) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { data } = useSiteData();
  const { siteInfo, navItems } = data;
  const visibleNav = navItems.filter((item) => item.enabled);

  const socials = [
    { label: 'Instagram', url: siteInfo.socialLinks.instagram },
    { label: 'Facebook', url: siteInfo.socialLinks.facebook },
    { label: 'YouTube', url: siteInfo.socialLinks.youtube },
    { label: 'TikTok', url: siteInfo.socialLinks.tiktok },
  ].filter((s) => s.url && s.url.trim().length > 0);

  return (
    <footer className="bg-[#07271E] bg-khatam-dark text-[#FBF9F4] no-print relative overflow-hidden">
      {/* Subtle Top Gold Rule */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#07271E] via-[#C59B42] to-[#07271E]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3.5">
              <SchoolLogo size="lg" />
              <div>
                <p className="font-display text-xl font-bold text-white leading-tight">
                  {siteInfo.shortName}
                </p>
                <p className="text-xs text-[#DEC07A] tracking-wide mt-0.5">
                  {siteInfo.foundation}
                </p>
              </div>
            </div>
            <p className="font-display italic text-[#F4E7C1] text-[15px] leading-relaxed">
              “{siteInfo.motto}”
            </p>
            <p className="text-sm text-white/75 leading-relaxed">{siteInfo.footerDescription}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-[#DEC07A]/30 text-xs font-medium text-[#F4E7C1]">
                NPSN: {siteInfo.npsn}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-[#DEC07A]/30 text-xs font-medium text-[#F4E7C1]">
                NSM: {siteInfo.nsm}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#C59B42]/20 border border-[#DEC07A]/40 text-xs font-semibold text-[#DEC07A]">
                Akreditasi {siteInfo.accreditation}
              </span>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2 lg:col-start-6 space-y-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#DEC07A]">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm">
              {visibleNav.map((link) => (
                <li key={link.key}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.key)}
                    className="text-white/75 hover:text-[#DEC07A] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Layanan Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#DEC07A]">
              Tautan Cepat
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('ppdb')}
                  className="inline-flex items-center gap-1.5 text-[#F4E7C1] hover:text-[#DEC07A] font-medium transition-colors cursor-pointer"
                >
                  <span>Pendaftaran PPDB</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </li>
              <li>
                <a
                  href={`https://wa.me/${siteInfo.whatsappNumber}?text=${encodeURIComponent(
                    siteInfo.footerWaMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-white/75 hover:text-[#DEC07A] transition-colors"
                >
                  <span>WhatsApp Panitia</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              {siteInfo.mapsOpenUrl && (
                <li>
                  <a
                    href={siteInfo.mapsOpenUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/75 hover:text-[#DEC07A] transition-colors"
                  >
                    <span>Petunjuk Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              )}
              {siteInfo.websiteRef && (
                <li>
                  <a
                    href={siteInfo.websiteRef}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/75 hover:text-[#DEC07A] transition-colors"
                  >
                    <span>{siteInfo.portalLabel || 'Portal Yayasan'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              )}
              {socials.map((soc) => (
                <li key={soc.label}>
                  <a
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/75 hover:text-[#DEC07A] transition-colors"
                  >
                    <span>{soc.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#DEC07A]">
              Sekretariat
            </h3>
            <ul className="space-y-3.5 text-sm text-white/80">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#DEC07A] shrink-0 mt-1" />
                <span className="leading-relaxed">{siteInfo.addressFull}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#DEC07A] shrink-0" />
                <a
                  href={`tel:${siteInfo.whatsappNumber}`}
                  className="hover:text-[#DEC07A] transition-colors"
                >
                  {siteInfo.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#DEC07A] shrink-0" />
                <a
                  href={`mailto:${siteInfo.email}`}
                  className="hover:text-[#DEC07A] transition-colors break-all"
                >
                  {siteInfo.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-14 pt-7 pb-16 sm:pb-4 sm:pr-44 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {siteInfo.officialName} · {siteInfo.foundation}.
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2">
            <span>{siteInfo.footerCopyrightLocation}</span>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 text-white/55 hover:text-[#DEC07A] transition-colors cursor-pointer"
              title="Buka Panel Admin CMS"
            >
              <Lock className="w-3 h-3" />
              <span>Panel Admin</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
