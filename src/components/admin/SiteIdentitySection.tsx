import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { NavItem, ServiceHourItem, SiteInfo } from '../../types';
import { moveArrayItem } from '../../utils/storage';
import {
  ImageField,
  MoveButtons,
  PrimaryButton,
  SectionCard,
  StickySaveBar,
  TabBar,
  TextArea,
  TextInput,
  ToggleSwitch,
} from './AdminUI';

type Tab = 'umum' | 'kontak' | 'navigasi' | 'footer';

export function SiteIdentitySection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, saveSiteChanges } = useSiteData();
  const [tab, setTab] = useState<Tab>('umum');
  const [siteInfo, setSiteInfo] = useState<SiteInfo>(() => JSON.parse(JSON.stringify(data.siteInfo)));
  const [navItems, setNavItems] = useState<NavItem[]>(() => JSON.parse(JSON.stringify(data.navItems)));

  useEffect(() => {
    setSiteInfo(JSON.parse(JSON.stringify(data.siteInfo)));
    setNavItems(JSON.parse(JSON.stringify(data.navItems)));
  }, [data.siteInfo, data.navItems]);

  const dirty =
    JSON.stringify(siteInfo) !== JSON.stringify(data.siteInfo) ||
    JSON.stringify(navItems) !== JSON.stringify(data.navItems);

  const handleSave = () => {
    const cleanWa = siteInfo.whatsappNumber.replace(/[^\d]/g, '');
    const res = saveSiteChanges({
      ...data,
      siteInfo: { ...siteInfo, whatsappNumber: cleanWa },
      navItems,
    });
    if (res.ok) onNotify('Identitas, kontak, & navigasi berhasil disimpan.');
    else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const handleDiscard = () => {
    setSiteInfo(JSON.parse(JSON.stringify(data.siteInfo)));
    setNavItems(JSON.parse(JSON.stringify(data.navItems)));
    onNotify('Perubahan dibatalkan.');
  };

  const setField = <K extends keyof SiteInfo>(key: K, val: SiteInfo[K]) =>
    setSiteInfo((prev) => ({ ...prev, [key]: val }));

  const updateHour = (idx: number, patch: Partial<ServiceHourItem>) => {
    setSiteInfo((prev) => {
      const next = [...prev.serviceHours];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, serviceHours: next };
    });
  };

  return (
    <div className="space-y-6">
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'umum', label: 'Identitas & Logo' },
          { key: 'kontak', label: 'Kontak, WA & Peta' },
          { key: 'navigasi', label: 'Menu Navigasi & Tombol' },
          { key: 'footer', label: 'Footer & Media Sosial' },
        ]}
      />

      {tab === 'umum' && (
        <SectionCard
          title="Identitas Resmi & Logo Madrasah"
          description="Perubahan di sini otomatis tampil di Header, Footer, Hero, Kartu PPDB, dan judul tab browser."
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <ImageField
                label="Logo Resmi Madrasah"
                hint="Disarankan PNG/JPG persegi. Jika dikosongkan akan menampilkan emblem vektor cadangan."
                value={siteInfo.logoImage}
                onChange={(val) => setField('logoImage', val)}
                isLogo
              />
              <ImageField
                label="Foto Kepala Madrasah"
                hint="Ditampilkan di atas nama Kepala Madrasah pada Beranda & halaman Profil. Unggah foto resmi persegi/portrait (wajah di tengah atas) atau tempel URL."
                value={siteInfo.principalPhoto}
                onChange={(val) => setField('principalPhoto', val)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Nama Singkat (Header & Brand)"
                value={siteInfo.shortName}
                onChange={(v) => setField('shortName', v)}
              />
              <TextInput
                label="Nama Resmi Lengkap"
                value={siteInfo.officialName}
                onChange={(v) => setField('officialName', v)}
              />
              <TextInput
                label="Nama Terdaftar (Emis/Data Pokok)"
                value={siteInfo.registryName}
                onChange={(v) => setField('registryName', v)}
              />
              <TextInput
                label="Yayasan Penaung"
                value={siteInfo.foundation}
                onChange={(v) => setField('foundation', v)}
              />
              <TextInput
                label="Haluan Keagamaan"
                value={siteInfo.orientation}
                onChange={(v) => setField('orientation', v)}
              />
              <TextInput
                label="Kepala Madrasah"
                value={siteInfo.principal}
                onChange={(v) => setField('principal', v)}
              />
              <TextInput
                label="Motto Madrasah"
                value={siteInfo.motto}
                onChange={(v) => setField('motto', v)}
              />
              <TextInput
                label="Lafadz Arab / Bismillah di Hero"
                value={siteInfo.bismillah}
                onChange={(v) => setField('bismillah', v)}
              />
              <TextInput
                label="NPSN"
                value={siteInfo.npsn}
                onChange={(v) => setField('npsn', v)}
              />
              <TextInput
                label="NSM (Nomor Statistik Madrasah)"
                value={siteInfo.nsm}
                onChange={(v) => setField('nsm', v)}
              />
              <TextInput
                label="Peringkat Akreditasi"
                value={siteInfo.accreditation}
                onChange={(v) => setField('accreditation', v)}
              />
              <TextInput
                label="Catatan SK Akreditasi"
                value={siteInfo.accreditationNote}
                onChange={(v) => setField('accreditationNote', v)}
              />
              <TextInput
                label="Status Lembaga"
                value={siteInfo.status}
                onChange={(v) => setField('status', v)}
              />
              <TextInput
                label="Subjudul Lokasi di Header"
                hint="Contoh: Babulu · Penajam Paser Utara"
                value={siteInfo.locationShort}
                onChange={(v) => setField('locationShort', v)}
              />
            </div>
          </div>
        </SectionCard>
      )}

      {tab === 'kontak' && (
        <div className="space-y-6">
          <SectionCard
            title="Kontak Resmi, WhatsApp & Lokasi"
            description="Digunakan pada Header, Footer, formulir PPDB, tombol mengambang, dan halaman Kontak."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Nomor Telepon Tampilan"
                placeholder="+62 813-3498-2856"
                value={siteInfo.phoneDisplay}
                onChange={(v) => setField('phoneDisplay', v)}
              />
              <TextInput
                label="Nomor WhatsApp (Format Internasional)"
                hint="Angka saja tanpa tanda +, contoh: 6281334982856"
                value={siteInfo.whatsappNumber}
                onChange={(v) => setField('whatsappNumber', v)}
              />
              <TextInput
                label="Email Resmi"
                type="email"
                value={siteInfo.email}
                onChange={(v) => setField('email', v)}
              />
              <TextInput
                label="Kode Pos"
                value={siteInfo.postalCode}
                onChange={(v) => setField('postalCode', v)}
              />
              <TextInput
                label="Alamat Singkat"
                value={siteInfo.addressShort}
                onChange={(v) => setField('addressShort', v)}
                className="md:col-span-2"
              />
              <TextArea
                label="Alamat Lengkap"
                rows={2}
                value={siteInfo.addressFull}
                onChange={(v) => setField('addressFull', v)}
                className="md:col-span-2"
              />
              <TextInput
                label="URL Buka Google Maps"
                value={siteInfo.mapsOpenUrl}
                onChange={(v) => setField('mapsOpenUrl', v)}
                className="md:col-span-2"
              />
              <TextInput
                label="URL Embed Peta Google Maps (iframe)"
                hint="Gunakan URL berakhiran output=embed"
                value={siteInfo.mapsEmbedUrl}
                onChange={(v) => setField('mapsEmbedUrl', v)}
                className="md:col-span-2"
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Jam Layanan Sekretariat"
            description="Ditampilkan pada halaman Kontak & Lokasi."
            action={
              <PrimaryButton
                onClick={() =>
                  setSiteInfo((prev) => ({
                    ...prev,
                    serviceHours: [...prev.serviceHours, { day: 'Hari Baru', hours: '08.00 – 14.00 WITA' }],
                  }))
                }
              >
                <Plus className="w-4 h-4" />
                Tambah Jadwal
              </PrimaryButton>
            }
          >
            <div className="space-y-3">
              {siteInfo.serviceHours.map((sh, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE]"
                >
                  <input
                    type="text"
                    value={sh.day}
                    onChange={(e) => updateHour(idx, { day: e.target.value })}
                    placeholder="Hari"
                    className="sm:col-span-5 px-3 py-2 rounded-xl bg-white border border-[#E6DFCE] text-sm"
                  />
                  <input
                    type="text"
                    value={sh.hours}
                    onChange={(e) => updateHour(idx, { hours: e.target.value })}
                    placeholder="Jam operasional"
                    className="sm:col-span-5 px-3 py-2 rounded-xl bg-white border border-[#E6DFCE] text-sm"
                  />
                  <div className="sm:col-span-2 flex items-center justify-end gap-1">
                    <MoveButtons
                      index={idx}
                      total={siteInfo.serviceHours.length}
                      onMove={(dir) =>
                        setSiteInfo((prev) => ({
                          ...prev,
                          serviceHours: moveArrayItem(prev.serviceHours, idx, dir),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSiteInfo((prev) => ({
                          ...prev,
                          serviceHours: prev.serviceHours.filter((_, i) => i !== idx),
                        }))
                      }
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'navigasi' && (
        <div className="space-y-6">
          <SectionCard
            title="Menu Navigasi Header & Footer"
            description="Ubah label menu, atur urutan tampil, atau sembunyikan halaman tertentu dari navigasi."
          >
            <div className="space-y-3">
              {navItems.map((item, idx) => (
                <div
                  key={item.key}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3.5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE]"
                >
                  <span className="sm:col-span-3 text-xs font-mono text-[#4E5E57]">
                    Rute: /mabinaulmuhajirin/{item.key === 'beranda' ? '' : item.key}
                  </span>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...navItems];
                      next[idx] = { ...item, label: e.target.value };
                      setNavItems(next);
                    }}
                    className="sm:col-span-5 px-3 py-2 rounded-xl bg-white border border-[#E6DFCE] text-sm font-medium"
                  />
                  <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...navItems];
                        next[idx] = { ...item, enabled: !item.enabled };
                        setNavItems(next);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                        item.enabled
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {item.enabled ? 'Tampil' : 'Disembunyikan'}
                    </button>
                    <MoveButtons
                      index={idx}
                      total={navItems.length}
                      onMove={(dir) => setNavItems((prev) => moveArrayItem(prev, idx, dir))}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Label Tombol Header & WhatsApp Mengambang">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Teks Tombol CTA di Header"
                value={siteInfo.headerCtaLabel}
                onChange={(v) => setField('headerCtaLabel', v)}
              />
              <TextInput
                label="Label Tombol WhatsApp Mengambang"
                value={siteInfo.floatingWaLabel}
                onChange={(v) => setField('floatingWaLabel', v)}
              />
              <TextArea
                label="Pesan Awal Tombol WhatsApp Mengambang"
                rows={2}
                value={siteInfo.floatingWaMessage}
                onChange={(v) => setField('floatingWaMessage', v)}
                className="md:col-span-2"
              />
            </div>
            <div className="mt-4">
              <ToggleSwitch
                checked={data.sectionVisibility.showFloatingWa}
                onChange={(next) => {
                  const res = saveSiteChanges({
                    ...data,
                    siteInfo,
                    navItems,
                    sectionVisibility: { ...data.sectionVisibility, showFloatingWa: next },
                  });
                  if (res.ok) onNotify(next ? 'Tombol WA diaktifkan.' : 'Tombol WA disembunyikan.');
                }}
                label="Tampilkan Tombol WhatsApp Mengambang"
                description="Langsung diterapkan ke seluruh halaman publik."
              />
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'footer' && (
        <SectionCard
          title="Konten Footer, Portal & Media Sosial"
          description="Tautan media sosial akan otomatis muncul di kolom Tautan Cepat apabila diisi."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextArea
              label="Deskripsi Singkat Madrasah di Footer"
              rows={3}
              value={siteInfo.footerDescription}
              onChange={(v) => setField('footerDescription', v)}
              className="md:col-span-2"
            />
            <TextInput
              label="Teks Lokasi di Baris Hak Cipta"
              value={siteInfo.footerCopyrightLocation}
              onChange={(v) => setField('footerCopyrightLocation', v)}
            />
            <TextInput
              label="Label Tautan Portal Yayasan"
              value={siteInfo.portalLabel}
              onChange={(v) => setField('portalLabel', v)}
            />
            <TextInput
              label="URL Portal Yayasan"
              placeholder="https://binaulmuhajirin.com"
              value={siteInfo.websiteRef}
              onChange={(v) => setField('websiteRef', v)}
            />
            <TextInput
              label="Pesan Awal WA dari Footer"
              value={siteInfo.footerWaMessage}
              onChange={(v) => setField('footerWaMessage', v)}
            />
            <TextInput
              label="Instagram URL (opsional)"
              placeholder="https://instagram.com/..."
              value={siteInfo.socialLinks.instagram ?? ''}
              onChange={(v) =>
                setField('socialLinks', { ...siteInfo.socialLinks, instagram: v })
              }
            />
            <TextInput
              label="Facebook URL (opsional)"
              placeholder="https://facebook.com/..."
              value={siteInfo.socialLinks.facebook ?? ''}
              onChange={(v) =>
                setField('socialLinks', { ...siteInfo.socialLinks, facebook: v })
              }
            />
            <TextInput
              label="YouTube URL (opsional)"
              placeholder="https://youtube.com/..."
              value={siteInfo.socialLinks.youtube ?? ''}
              onChange={(v) =>
                setField('socialLinks', { ...siteInfo.socialLinks, youtube: v })
              }
            />
            <TextInput
              label="TikTok URL (opsional)"
              placeholder="https://tiktok.com/@..."
              value={siteInfo.socialLinks.tiktok ?? ''}
              onChange={(v) =>
                setField('socialLinks', { ...siteInfo.socialLinks, tiktok: v })
              }
            />
          </div>
        </SectionCard>
      )}

      <StickySaveBar dirty={dirty} onSave={handleSave} onDiscard={handleDiscard} />
    </div>
  );
}
