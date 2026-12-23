import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { HeroStatIconName, HomeContent, WelcomePillar } from '../../types';
import { createUid, moveArrayItem } from '../../utils/storage';
import {
  ImageField,
  MoveButtons,
  PrimaryButton,
  SectionCard,
  SelectInput,
  StickySaveBar,
  StringListEditor,
  TabBar,
  TextArea,
  TextInput,
} from './AdminUI';

type Tab = 'hero' | 'sambutan' | 'bagian' | 'banner';

const ICON_OPTIONS: { label: string; value: HeroStatIconName }[] = [
  { label: 'Penghargaan (Award)', value: 'award' },
  { label: 'Perisai (Shield)', value: 'shield' },
  { label: 'Kompas (Compass)', value: 'compass' },
  { label: 'Topi Toga (Graduation)', value: 'graduation' },
  { label: 'Bintang (Star)', value: 'star' },
  { label: 'Buku (Book)', value: 'book' },
];

export function HomeContentSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, saveSiteChanges } = useSiteData();
  const [tab, setTab] = useState<Tab>('hero');
  const [hc, setHc] = useState<HomeContent>(() => JSON.parse(JSON.stringify(data.homeContent)));
  const [principalPhoto, setPrincipalPhoto] = useState<string>(data.siteInfo.principalPhoto ?? '');

  useEffect(() => {
    setHc(JSON.parse(JSON.stringify(data.homeContent)));
  }, [data.homeContent]);

  useEffect(() => {
    setPrincipalPhoto(data.siteInfo.principalPhoto ?? '');
  }, [data.siteInfo.principalPhoto]);

  const dirty =
    JSON.stringify(hc) !== JSON.stringify(data.homeContent) ||
    principalPhoto !== (data.siteInfo.principalPhoto ?? '');

  const setField = <K extends keyof HomeContent>(key: K, val: HomeContent[K]) =>
    setHc((prev) => ({ ...prev, [key]: val }));

  const handleSave = () => {
    const res = saveSiteChanges({
      ...data,
      homeContent: hc,
      siteInfo: { ...data.siteInfo, principalPhoto },
    });
    if (res.ok) onNotify('Konten Beranda berhasil diperbarui.');
    else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const handleDiscard = () => {
    setHc(JSON.parse(JSON.stringify(data.homeContent)));
    setPrincipalPhoto(data.siteInfo.principalPhoto ?? '');
    onNotify('Perubahan Beranda dibatalkan.');
  };

  const updatePillar = (idx: number, patch: Partial<WelcomePillar>) => {
    const next = [...hc.welcomePillars];
    next[idx] = { ...next[idx], ...patch };
    setField('welcomePillars', next);
  };

  return (
    <div className="space-y-6">
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'hero', label: 'Hero & Statistik' },
          { key: 'sambutan', label: 'Sambutan & Pilar' },
          { key: 'bagian', label: 'Judul Bagian & Prestasi' },
          { key: 'banner', label: 'Banner PPDB Bawah' },
        ]}
      />

      {tab === 'hero' && (
        <div className="space-y-6">
          <SectionCard
            title="Bagian Hero Utama"
            description="Atur foto latar, lencana yayasan, judul utama, deskripsi, dan tombol ajakan di bagian atas Beranda."
          >
            <div className="space-y-5">
              <ImageField
                label="Foto Latar Hero"
                value={hc.heroImage}
                onChange={(val) => setField('heroImage', val)}
              />
              <TextInput
                label="Lencana / Badge Atas"
                value={hc.heroBadge}
                onChange={(v) => setField('heroBadge', v)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Judul Baris 1 (Teks Normal)"
                  value={hc.heroTitlePrefix1}
                  onChange={(v) => setField('heroTitlePrefix1', v)}
                />
                <TextInput
                  label="Judul Baris 1 (Aksen Emas Miring)"
                  value={hc.heroTitleHighlight1}
                  onChange={(v) => setField('heroTitleHighlight1', v)}
                />
                <TextInput
                  label="Judul Baris 2 (Teks Normal)"
                  value={hc.heroTitlePrefix2}
                  onChange={(v) => setField('heroTitlePrefix2', v)}
                />
                <TextInput
                  label="Judul Baris 2 (Aksen Emas Miring)"
                  value={hc.heroTitleHighlight2}
                  onChange={(v) => setField('heroTitleHighlight2', v)}
                />
              </div>
              <TextArea
                label="Deskripsi Hero"
                rows={3}
                value={hc.heroDescription}
                onChange={(v) => setField('heroDescription', v)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Teks Tombol Utama (menuju PPDB)"
                  value={hc.heroPrimaryCta}
                  onChange={(v) => setField('heroPrimaryCta', v)}
                />
                <TextInput
                  label="Teks Tombol Sekunder (menuju Profil)"
                  value={hc.heroSecondaryCta}
                  onChange={(v) => setField('heroSecondaryCta', v)}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Kartu Statistik Identitas Hero"
            description="Strip 4 kartu informasi di bagian bawah Hero."
            action={
              <PrimaryButton
                onClick={() =>
                  setField('heroStats', [
                    ...hc.heroStats,
                    { id: createUid('stat'), label: 'Label Baru', value: 'Nilai', sub: 'Keterangan', iconName: 'award' },
                  ])
                }
              >
                <Plus className="w-4 h-4" />
                Tambah Kartu
              </PrimaryButton>
            }
          >
            <div className="space-y-3">
              {hc.heroStats.map((st, idx) => (
                <div
                  key={st.id}
                  className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                >
                  <TextInput
                    label="Label Kecil"
                    value={st.label}
                    onChange={(v) => {
                      const next = [...hc.heroStats];
                      next[idx] = { ...st, label: v };
                      setField('heroStats', next);
                    }}
                    className="md:col-span-3"
                  />
                  <TextInput
                    label="Nilai Utama"
                    value={st.value}
                    onChange={(v) => {
                      const next = [...hc.heroStats];
                      next[idx] = { ...st, value: v };
                      setField('heroStats', next);
                    }}
                    className="md:col-span-3"
                  />
                  <TextInput
                    label="Sub-keterangan"
                    value={st.sub}
                    onChange={(v) => {
                      const next = [...hc.heroStats];
                      next[idx] = { ...st, sub: v };
                      setField('heroStats', next);
                    }}
                    className="md:col-span-2"
                  />
                  <SelectInput
                    label="Ikon"
                    value={st.iconName}
                    options={ICON_OPTIONS}
                    onChange={(v) => {
                      const next = [...hc.heroStats];
                      next[idx] = { ...st, iconName: v };
                      setField('heroStats', next);
                    }}
                    className="md:col-span-2"
                  />
                  <div className="md:col-span-2 flex items-center justify-end gap-1 pb-0.5">
                    <MoveButtons
                      index={idx}
                      total={hc.heroStats.length}
                      onMove={(dir) => setField('heroStats', moveArrayItem(hc.heroStats, idx, dir))}
                    />
                    <button
                      type="button"
                      onClick={() => setField('heroStats', hc.heroStats.filter((_, i) => i !== idx))}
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

      {tab === 'sambutan' && (
        <div className="space-y-6">
          <SectionCard
            title="Sambutan Kepala Madrasah"
            description="Nama Kepala Madrasah dan Logo disinkronkan dari menu Identitas & Pengaturan. Foto Kepala Madrasah juga tampil di halaman Profil."
          >
            <div className="space-y-4">
              <ImageField
                label="Foto Kepala Madrasah"
                hint="Tampil di atas nama Kepala Madrasah. Disarankan foto resmi portrait/persegi (wajah di tengah atas). Kosongkan untuk menampilkan bingkai siluet resmi."
                value={principalPhoto}
                onChange={setPrincipalPhoto}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Label Atas Kartu Pimpinan"
                  value={hc.principalBadge}
                  onChange={(v) => setField('principalBadge', v)}
                />
                <TextInput
                  label="Jabatan di Bawah Nama"
                  value={hc.principalRoleLabel}
                  onChange={(v) => setField('principalRoleLabel', v)}
                />
              </div>
              <TextArea
                label="Kutipan Kepala Madrasah"
                rows={3}
                value={hc.principalQuote}
                onChange={(v) => setField('principalQuote', v)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Eyebrow Sambutan"
                  value={hc.welcomeEyebrow}
                  onChange={(v) => setField('welcomeEyebrow', v)}
                />
                <TextInput
                  label="Salam Pembuka Tebal"
                  value={hc.welcomeGreeting}
                  onChange={(v) => setField('welcomeGreeting', v)}
                />
              </div>
              <TextInput
                label="Judul Besar Sambutan"
                value={hc.welcomeTitle}
                onChange={(v) => setField('welcomeTitle', v)}
              />
              <StringListEditor
                label="Paragraf Sambutan"
                items={hc.welcomeParagraphs}
                onChange={(next) => setField('welcomeParagraphs', next)}
                multiline
                addLabel="Tambah Paragraf"
              />
              <TextInput
                label="Teks Tautan ke Halaman Profil"
                value={hc.welcomeLinkLabel}
                onChange={(v) => setField('welcomeLinkLabel', v)}
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Pilar Keunggulan (Grid 2×2)"
            action={
              <PrimaryButton
                onClick={() =>
                  setField('welcomePillars', [
                    ...hc.welcomePillars,
                    { id: createUid('pillar'), title: 'Pilar Baru', desc: 'Deskripsi singkat pilar.' },
                  ])
                }
              >
                <Plus className="w-4 h-4" />
                Tambah Pilar
              </PrimaryButton>
            }
          >
            <div className="space-y-3">
              {hc.welcomePillars.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                >
                  <TextInput
                    label="Judul Pilar"
                    value={p.title}
                    onChange={(v) => updatePillar(idx, { title: v })}
                    className="md:col-span-4"
                  />
                  <TextInput
                    label="Deskripsi Singkat"
                    value={p.desc}
                    onChange={(v) => updatePillar(idx, { desc: v })}
                    className="md:col-span-6"
                  />
                  <div className="md:col-span-2 flex items-center justify-end gap-1 pb-0.5">
                    <MoveButtons
                      index={idx}
                      total={hc.welcomePillars.length}
                      onMove={(dir) =>
                        setField('welcomePillars', moveArrayItem(hc.welcomePillars, idx, dir))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setField(
                          'welcomePillars',
                          hc.welcomePillars.filter((_, i) => i !== idx)
                        )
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

      {tab === 'bagian' && (
        <div className="space-y-6">
          <SectionCard title="Sorotan Prestasi & Ekstrakurikuler">
            <div className="space-y-4">
              <ImageField
                label="Foto Sorotan Prestasi / Paskibra"
                value={hc.achievementImage}
                onChange={(val) => setField('achievementImage', val)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Label Atas Kartu Prestasi"
                  value={hc.achievementCardEyebrow}
                  onChange={(v) => setField('achievementCardEyebrow', v)}
                />
                <TextInput
                  label="Eyebrow Ekstrakurikuler"
                  value={hc.extracurricularEyebrow}
                  onChange={(v) => setField('extracurricularEyebrow', v)}
                />
              </div>
              <TextArea
                label="Teks Kartu Prestasi Nyata"
                rows={2}
                value={hc.achievementCardText}
                onChange={(v) => setField('achievementCardText', v)}
              />
              <TextInput
                label="Judul Bagian Ekstrakurikuler"
                value={hc.extracurricularTitle}
                onChange={(v) => setField('extracurricularTitle', v)}
              />
              <TextArea
                label="Deskripsi Ekstrakurikuler"
                rows={2}
                value={hc.extracurricularDesc}
                onChange={(v) => setField('extracurricularDesc', v)}
              />
              <TextInput
                label="Label Tautan ke Halaman Akademik"
                value={hc.extracurricularLinkLabel}
                onChange={(v) => setField('extracurricularLinkLabel', v)}
              />
            </div>
          </SectionCard>

          <SectionCard title="Label & Judul Bagian Lainnya di Beranda">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Label Visi"
                value={hc.visionLabel}
                onChange={(v) => setField('visionLabel', v)}
              />
              <TextInput
                label="Eyebrow Program Unggulan"
                value={hc.programsEyebrow}
                onChange={(v) => setField('programsEyebrow', v)}
              />
              <TextInput
                label="Judul Program Unggulan"
                value={hc.programsTitle}
                onChange={(v) => setField('programsTitle', v)}
                className="md:col-span-2"
              />
              <TextInput
                label="Teks Tombol Akademik"
                value={hc.programsLinkLabel}
                onChange={(v) => setField('programsLinkLabel', v)}
              />
              <TextInput
                label="Teks CTA Kartu Program"
                value={hc.programsCtaLabel}
                onChange={(v) => setField('programsCtaLabel', v)}
              />
              <TextInput
                label="Eyebrow Jejaring Yayasan"
                value={hc.foundationEyebrow}
                onChange={(v) => setField('foundationEyebrow', v)}
              />
              <TextInput
                label="Judul Jejaring Yayasan"
                value={hc.foundationTitle}
                onChange={(v) => setField('foundationTitle', v)}
              />
              <TextInput
                label="Eyebrow Berita"
                value={hc.newsEyebrow}
                onChange={(v) => setField('newsEyebrow', v)}
              />
              <TextInput
                label="Judul Berita"
                value={hc.newsTitle}
                onChange={(v) => setField('newsTitle', v)}
              />
              <TextInput
                label="Teks Tombol Semua Berita"
                value={hc.newsLinkLabel}
                onChange={(v) => setField('newsLinkLabel', v)}
              />
              <TextInput
                label="Eyebrow Galeri"
                value={hc.galleryEyebrow}
                onChange={(v) => setField('galleryEyebrow', v)}
              />
              <TextInput
                label="Judul Galeri"
                value={hc.galleryTitle}
                onChange={(v) => setField('galleryTitle', v)}
              />
              <TextInput
                label="Teks Tautan Galeri Penuh"
                value={hc.galleryLinkLabel}
                onChange={(v) => setField('galleryLinkLabel', v)}
              />
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'banner' && (
        <SectionCard
          title="Banner Ajakan PPDB di Bagian Bawah Beranda"
          description="4 langkah alur pendaftaran disinkronkan dari menu PPDB & Pendaftar."
        >
          <div className="space-y-4">
            <ImageField
              label="Foto Latar Banner PPDB"
              value={hc.ppdbBannerImage}
              onChange={(val) => setField('ppdbBannerImage', val)}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Badge Atas"
                value={hc.ppdbBannerBadge}
                onChange={(v) => setField('ppdbBannerBadge', v)}
              />
              <TextInput
                label="Teks Tombol Utama (Formulir PPDB)"
                value={hc.ppdbBannerPrimaryCta}
                onChange={(v) => setField('ppdbBannerPrimaryCta', v)}
              />
            </div>
            <TextInput
              label="Judul Besar Banner"
              value={hc.ppdbBannerTitle}
              onChange={(v) => setField('ppdbBannerTitle', v)}
            />
            <TextArea
              label="Deskripsi Banner"
              rows={3}
              value={hc.ppdbBannerDesc}
              onChange={(v) => setField('ppdbBannerDesc', v)}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Label Tombol WhatsApp"
                value={hc.ppdbBannerWaLabel}
                onChange={(v) => setField('ppdbBannerWaLabel', v)}
              />
              <TextInput
                label="Pesan Otomatis WhatsApp"
                value={hc.ppdbBannerWaMessage}
                onChange={(v) => setField('ppdbBannerWaMessage', v)}
              />
            </div>
          </div>
        </SectionCard>
      )}

      <StickySaveBar dirty={dirty} onSave={handleSave} onDiscard={handleDiscard} />
    </div>
  );
}
