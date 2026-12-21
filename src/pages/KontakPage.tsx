import { useState, type FormEvent } from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { RouteKey } from '../types';

interface KontakPageProps {
  onNavigate: (route: RouteKey) => void;
  onNotify: (msg: string) => void;
}

export function KontakPage({ onNavigate, onNotify }: KontakPageProps) {
  const { data, addContactMessage } = useSiteData();
  const { siteInfo, contactConfig: cc } = data;

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState(() => cc.topics[0] ?? 'Informasi Umum');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      onNotify('Mohon isi nama dan pesan Anda terlebih dahulu.');
      return;
    }

    addContactMessage({
      name: name.trim(),
      contact: contact.trim(),
      topic,
      message: message.trim(),
    });

    const composed = [
      `Assalamu'alaikum ${siteInfo.shortName},`,
      `Nama: ${name.trim()}`,
      contact.trim() ? `Kontak: ${contact.trim()}` : '',
      `Perihal: ${topic}`,
      ``,
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n');

    window.open(
      `https://wa.me/${siteInfo.whatsappNumber}?text=${encodeURIComponent(composed)}`,
      '_blank',
      'noopener,noreferrer'
    );
    onNotify('Pesan tersimpan & diarahkan ke WhatsApp resmi madrasah...');
    setName('');
    setContact('');
    setMessage('');
  };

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
            <span className="text-white/80">Kontak & Lokasi</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {cc.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-white/80 mt-4 max-w-2xl leading-relaxed">
            {cc.heroSubtitle}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Contact Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-white border border-[#E6DFCE] shadow-sm space-y-3">
              <div className="h-11 w-11 rounded-2xl bg-[#0B3B2E] text-[#DEC07A] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#0B3B2E]">Alamat Madrasah</h2>
              <p className="text-sm text-[#4E5E57] leading-relaxed">{siteInfo.addressFull}</p>
              {cc.addressCardDesc && (
                <p className="text-xs text-[#4E5E57]">{cc.addressCardDesc}</p>
              )}
              {siteInfo.mapsOpenUrl && (
                <a
                  href={siteInfo.mapsOpenUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3B2E] hover:text-[#115240]"
                >
                  Buka di Google Maps <ExternalLink className="w-3.5 h-3.5 text-[#C59B42]" />
                </a>
              )}
            </div>

            <div className="p-6 rounded-3xl bg-white border border-[#E6DFCE] shadow-sm space-y-3">
              <div className="h-11 w-11 rounded-2xl bg-[#0B3B2E] text-[#DEC07A] flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#0B3B2E]">Telepon & WhatsApp</h2>
              <p className="text-lg font-bold text-[#0B3B2E]">{siteInfo.phoneDisplay}</p>
              <p className="text-xs text-[#4E5E57]">{cc.phoneCardDesc}</p>
              <a
                href={`https://wa.me/${siteInfo.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3B2E] hover:text-[#115240]"
              >
                Chat WhatsApp Langsung <MessageCircle className="w-3.5 h-3.5 text-[#C59B42]" />
              </a>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-[#E6DFCE] shadow-sm space-y-3">
              <div className="h-11 w-11 rounded-2xl bg-[#0B3B2E] text-[#DEC07A] flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#0B3B2E]">Surat Elektronik</h2>
              <a
                href={`mailto:${siteInfo.email}`}
                className="block text-sm font-bold text-[#0B3B2E] hover:underline break-all"
              >
                {siteInfo.email}
              </a>
              <p className="text-xs text-[#4E5E57] leading-relaxed">{cc.emailCardDesc}</p>
            </div>
          </div>

          {/* Form + Map Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-5 bg-white rounded-3xl border border-[#E6DFCE] p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B42] mb-1">
                  {cc.formEyebrow}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#0B3B2E]">{cc.formTitle}</h2>
                <p className="text-xs text-[#4E5E57] mt-1">{cc.formSubtitle}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">
                  No. HP / Email (opsional)
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Agar mudah dihubungi kembali"
                  className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">Perihal</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                >
                  {cc.topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B3B2E] mb-1.5">Pesan *</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan pertanyaan atau keperluan Anda..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/30 focus:border-[#0B3B2E]"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0B3B2E] text-white font-bold text-sm hover:bg-[#115240] transition-colors shadow-md cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#DEC07A]" />
                <span>Kirim via WhatsApp</span>
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="rounded-3xl overflow-hidden border border-[#E6DFCE] shadow-sm bg-[#F3EFE4] flex-1 min-h-[340px]">
                <iframe
                  title={`Peta Lokasi ${siteInfo.officialName}`}
                  src={siteInfo.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full min-h-[340px] border-0"
                  allowFullScreen
                />
              </div>

              <div className="p-6 rounded-3xl bg-[#0B3B2E] text-white">
                <div className="flex items-center gap-2.5 text-[#DEC07A] mb-4">
                  <Clock className="w-4 h-4" />
                  <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em]">
                    {cc.serviceHoursTitle}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {siteInfo.serviceHours.map((sh, idx) => (
                    <div
                      key={`${sh.day}-${idx}`}
                      className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#07271E]/60 border border-white/10"
                    >
                      <span className="text-white/75 text-xs">{sh.day}</span>
                      <span className="font-semibold text-[#F4E7C1] text-xs">{sh.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
