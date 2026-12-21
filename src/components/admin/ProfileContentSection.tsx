import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type {
  FoundationUnit,
  IdentityRow,
  ManagementUnit,
  MissionItem,
  ProfileContent,
} from '../../types';
import { moveArrayItem } from '../../utils/storage';
import {
  ImageField,
  MoveButtons,
  PrimaryButton,
  SecondaryButton,
  SectionCard,
  StickySaveBar,
  StringListEditor,
  TabBar,
  TextArea,
  TextInput,
  ToggleSwitch,
} from './AdminUI';

type Tab = 'halaman' | 'visimisi' | 'identitas' | 'struktur' | 'yayasan';

export function ProfileContentSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, saveSiteChanges } = useSiteData();
  const [tab, setTab] = useState<Tab>('halaman');

  const [pc, setPc] = useState<ProfileContent>(() => JSON.parse(JSON.stringify(data.profileContent)));
  const [visionText, setVisionText] = useState(data.visionText);
  const [missionItems, setMissionItems] = useState<MissionItem[]>(() =>
    JSON.parse(JSON.stringify(data.missionItems))
  );
  const [identityRows, setIdentityRows] = useState<IdentityRow[]>(() =>
    JSON.parse(JSON.stringify(data.identityRows))
  );
  const [managementUnits, setManagementUnits] = useState<ManagementUnit[]>(() =>
    JSON.parse(JSON.stringify(data.managementUnits))
  );
  const [foundationUnits, setFoundationUnits] = useState<FoundationUnit[]>(() =>
    JSON.parse(JSON.stringify(data.foundationUnits))
  );

  useEffect(() => {
    setPc(JSON.parse(JSON.stringify(data.profileContent)));
    setVisionText(data.visionText);
    setMissionItems(JSON.parse(JSON.stringify(data.missionItems)));
    setIdentityRows(JSON.parse(JSON.stringify(data.identityRows)));
    setManagementUnits(JSON.parse(JSON.stringify(data.managementUnits)));
    setFoundationUnits(JSON.parse(JSON.stringify(data.foundationUnits)));
  }, [
    data.profileContent,
    data.visionText,
    data.missionItems,
    data.identityRows,
    data.managementUnits,
    data.foundationUnits,
  ]);

  const dirty =
    JSON.stringify(pc) !== JSON.stringify(data.profileContent) ||
    visionText !== data.visionText ||
    JSON.stringify(missionItems) !== JSON.stringify(data.missionItems) ||
    JSON.stringify(identityRows) !== JSON.stringify(data.identityRows) ||
    JSON.stringify(managementUnits) !== JSON.stringify(data.managementUnits) ||
    JSON.stringify(foundationUnits) !== JSON.stringify(data.foundationUnits);

  const handleSave = () => {
    const res = saveSiteChanges({
      ...data,
      profileContent: pc,
      visionText,
      missionItems,
      identityRows,
      managementUnits,
      foundationUnits,
    });
    if (res.ok) onNotify('Data Profil, Visi-Misi, Struktur & Yayasan berhasil disimpan.');
    else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const handleDiscard = () => {
    setPc(JSON.parse(JSON.stringify(data.profileContent)));
    setVisionText(data.visionText);
    setMissionItems(JSON.parse(JSON.stringify(data.missionItems)));
    setIdentityRows(JSON.parse(JSON.stringify(data.identityRows)));
    setManagementUnits(JSON.parse(JSON.stringify(data.managementUnits)));
    setFoundationUnits(JSON.parse(JSON.stringify(data.foundationUnits)));
    onNotify('Perubahan Profil dibatalkan.');
  };

  const handleSyncIdentityFromSiteInfo = () => {
    const si = data.siteInfo;
    setIdentityRows([
      { label: 'Nama Resmi Madrasah', value: si.officialName },
      { label: 'Nama Terdaftar (Emis/Data Pokok)', value: si.registryName },
      { label: 'NPSN', value: si.npsn },
      { label: 'NSM (Nomor Statistik Madrasah)', value: si.nsm },
      {
        label: 'Status & Akreditasi',
        value: `${si.status} · Terakreditasi ${si.accreditation} (${si.accreditationNote})`,
      },
      { label: 'Yayasan Penaung', value: si.foundation },
      { label: 'Haluan Keagamaan', value: si.orientation },
      { label: 'Kepala Madrasah', value: si.principal },
      { label: 'Alamat Lengkap', value: si.addressFull },
      { label: 'Telepon / WhatsApp', value: si.phoneDisplay },
      { label: 'Email Resmi', value: si.email },
    ]);
    onNotify('Tabel identitas disinkronkan dari menu Identitas & Pengaturan.');
  };

  return (
    <div className="space-y-6">
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'halaman', label: 'Halaman Profil' },
          { key: 'visimisi', label: 'Visi & Misi' },
          { key: 'identitas', label: 'Tabel Identitas' },
          { key: 'struktur', label: 'Pimpinan & Unit' },
          { key: 'yayasan', label: 'Jejaring Yayasan' },
        ]}
      />

      {tab === 'halaman' && (
        <SectionCard title="Teks & Foto Halaman Profil Madrasah">
          <div className="space-y-4">
            <TextInput
              label="Judul Hero Profil"
              value={pc.heroTitle}
              onChange={(v) => setPc({ ...pc, heroTitle: v })}
            />
            <TextArea
              label="Subjudul Hero Profil"
              rows={2}
              value={pc.heroSubtitle}
              onChange={(v) => setPc({ ...pc, heroSubtitle: v })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Eyebrow Tentang Madrasah"
                value={pc.aboutEyebrow}
                onChange={(v) => setPc({ ...pc, aboutEyebrow: v })}
              />
              <TextInput
                label="Judul Tentang Madrasah"
                value={pc.aboutTitle}
                onChange={(v) => setPc({ ...pc, aboutTitle: v })}
              />
            </div>
            <StringListEditor
              label="Paragraf Sejarah & Penjelasan"
              items={pc.aboutParagraphs}
              onChange={(next) => setPc({ ...pc, aboutParagraphs: next })}
              multiline
              addLabel="Tambah Paragraf"
            />
            <ImageField
              label="Foto Gedung / Suasana Madrasah"
              value={pc.aboutImage}
              onChange={(v) => setPc({ ...pc, aboutImage: v })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E6DFCE]">
              <TextInput
                label="Eyebrow Tabel Identitas"
                value={pc.identityEyebrow}
                onChange={(v) => setPc({ ...pc, identityEyebrow: v })}
              />
              <TextInput
                label="Judul Tabel Identitas"
                value={pc.identityTitle}
                onChange={(v) => setPc({ ...pc, identityTitle: v })}
              />
              <TextInput
                label="Eyebrow Struktur Pimpinan"
                value={pc.managementEyebrow}
                onChange={(v) => setPc({ ...pc, managementEyebrow: v })}
              />
              <TextInput
                label="Judul Struktur Pimpinan"
                value={pc.managementTitle}
                onChange={(v) => setPc({ ...pc, managementTitle: v })}
              />
              <TextArea
                label="Deskripsi Struktur Pimpinan"
                rows={2}
                value={pc.managementDesc}
                onChange={(v) => setPc({ ...pc, managementDesc: v })}
                className="md:col-span-2"
              />
              <TextInput
                label="Judul Jejaring Yayasan (Profil)"
                value={pc.foundationTitle}
                onChange={(v) => setPc({ ...pc, foundationTitle: v })}
              />
              <TextInput
                label="Label Tombol CTA Bawah"
                value={pc.bottomCtaLabel}
                onChange={(v) => setPc({ ...pc, bottomCtaLabel: v })}
              />
            </div>
          </div>
        </SectionCard>
      )}

      {tab === 'visimisi' && (
        <div className="space-y-6">
          <SectionCard
            title="Visi Madrasah"
            description="Tampil di halaman Beranda dan halaman Profil."
          >
            <TextArea
              label="Teks Visi"
              rows={3}
              value={visionText}
              onChange={setVisionText}
            />
          </SectionCard>

          <SectionCard
            title="Daftar Misi Madrasah"
            action={
              <PrimaryButton
                onClick={() =>
                  setMissionItems((prev) => [
                    ...prev,
                    {
                      number: String(prev.length + 1).padStart(2, '0'),
                      title: 'Judul Misi Baru',
                      text: 'Uraian misi madrasah.',
                    },
                  ])
                }
              >
                <Plus className="w-4 h-4" />
                Tambah Misi
              </PrimaryButton>
            }
          >
            <div className="space-y-4">
              {missionItems.map((m, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <TextInput
                      label="Nomor"
                      value={m.number}
                      onChange={(v) => {
                        const next = [...missionItems];
                        next[idx] = { ...m, number: v };
                        setMissionItems(next);
                      }}
                      className="sm:col-span-2"
                    />
                    <TextInput
                      label="Judul Misi"
                      value={m.title}
                      onChange={(v) => {
                        const next = [...missionItems];
                        next[idx] = { ...m, title: v };
                        setMissionItems(next);
                      }}
                      className="sm:col-span-7"
                    />
                    <div className="sm:col-span-3 flex items-center justify-end gap-1 pb-0.5">
                      <MoveButtons
                        index={idx}
                        total={missionItems.length}
                        onMove={(dir) => setMissionItems((prev) => moveArrayItem(prev, idx, dir))}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMissionItems((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <TextArea
                    label="Uraian Misi"
                    rows={2}
                    value={m.text}
                    onChange={(v) => {
                      const next = [...missionItems];
                      next[idx] = { ...m, text: v };
                      setMissionItems(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'identitas' && (
        <SectionCard
          title="Baris Tabel Identitas Resmi"
          description="Menambah, mengedit, atau menyinkronkan data pada tabel identitas di halaman Profil."
          action={
            <div className="flex flex-wrap gap-2">
              <SecondaryButton onClick={handleSyncIdentityFromSiteInfo}>
                <RefreshCw className="w-4 h-4" />
                Sinkron Identitas
              </SecondaryButton>
              <PrimaryButton
                onClick={() =>
                  setIdentityRows((prev) => [...prev, { label: 'Label Baru', value: 'Isi data' }])
                }
              >
                <Plus className="w-4 h-4" />
                Tambah Baris
              </PrimaryButton>
            </div>
          }
        >
          <div className="space-y-3">
            {identityRows.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE]"
              >
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) => {
                    const next = [...identityRows];
                    next[idx] = { ...row, label: e.target.value };
                    setIdentityRows(next);
                  }}
                  placeholder="Nama field"
                  className="sm:col-span-4 px-3 py-2 rounded-xl bg-white border border-[#E6DFCE] text-sm font-medium"
                />
                <input
                  type="text"
                  value={row.value}
                  onChange={(e) => {
                    const next = [...identityRows];
                    next[idx] = { ...row, value: e.target.value };
                    setIdentityRows(next);
                  }}
                  placeholder="Nilai"
                  className="sm:col-span-6 px-3 py-2 rounded-xl bg-white border border-[#E6DFCE] text-sm"
                />
                <div className="sm:col-span-2 flex items-center justify-end gap-1">
                  <MoveButtons
                    index={idx}
                    total={identityRows.length}
                    onMove={(dir) => setIdentityRows((prev) => moveArrayItem(prev, idx, dir))}
                  />
                  <button
                    type="button"
                    onClick={() => setIdentityRows((prev) => prev.filter((_, i) => i !== idx))}
                    className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === 'struktur' && (
        <SectionCard
          title="Struktur Pimpinan & Unit Layanan"
          description="Isi nama personil jika sudah ingin ditampilkan, atau kosongkan untuk fokus pada unit layanan."
          action={
            <PrimaryButton
              onClick={() =>
                setManagementUnits((prev) => [
                  ...prev,
                  { role: 'Unit / Jabatan Baru', person: '', focus: 'Tugas pokok dan layanan.', verified: false },
                ])
              }
            >
              <Plus className="w-4 h-4" />
              Tambah Unit
            </PrimaryButton>
          }
        >
          <div className="space-y-4">
            {managementUnits.map((unit, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <TextInput
                    label="Jabatan / Nama Unit"
                    value={unit.role}
                    onChange={(v) => {
                      const next = [...managementUnits];
                      next[idx] = { ...unit, role: v };
                      setManagementUnits(next);
                    }}
                    className="md:col-span-5"
                  />
                  <TextInput
                    label="Nama Pejabat (opsional)"
                    value={unit.person ?? ''}
                    onChange={(v) => {
                      const next = [...managementUnits];
                      next[idx] = { ...unit, person: v };
                      setManagementUnits(next);
                    }}
                    className="md:col-span-5"
                  />
                  <div className="md:col-span-2 flex items-center justify-end gap-1 pb-0.5">
                    <MoveButtons
                      index={idx}
                      total={managementUnits.length}
                      onMove={(dir) =>
                        setManagementUnits((prev) => moveArrayItem(prev, idx, dir))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setManagementUnits((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <TextArea
                  label="Fokus Tugas / Layanan"
                  rows={2}
                  value={unit.focus}
                  onChange={(v) => {
                    const next = [...managementUnits];
                    next[idx] = { ...unit, focus: v };
                    setManagementUnits(next);
                  }}
                />
                <ToggleSwitch
                  checked={Boolean(unit.verified)}
                  onChange={(checked) => {
                    const next = [...managementUnits];
                    next[idx] = { ...unit, verified: checked };
                    setManagementUnits(next);
                  }}
                  label="Sorot sebagai kartu utama (warna hijau zamrud)"
                />
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === 'yayasan' && (
        <SectionCard
          title="Jejaring Unit Pendidikan Yayasan"
          description="Tampil di halaman Beranda dan bagian bawah halaman Profil."
          action={
            <PrimaryButton
              onClick={() =>
                setFoundationUnits((prev) => [
                  ...prev,
                  { level: 'Jenjang Baru', name: 'Nama Unit', desc: 'Deskripsi singkat unit.', current: false },
                ])
              }
            >
              <Plus className="w-4 h-4" />
              Tambah Unit
            </PrimaryButton>
          }
        >
          <div className="space-y-4">
            {foundationUnits.map((u, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <TextInput
                    label="Jenjang"
                    value={u.level}
                    onChange={(v) => {
                      const next = [...foundationUnits];
                      next[idx] = { ...u, level: v };
                      setFoundationUnits(next);
                    }}
                    className="md:col-span-4"
                  />
                  <TextInput
                    label="Nama Lembaga"
                    value={u.name}
                    onChange={(v) => {
                      const next = [...foundationUnits];
                      next[idx] = { ...u, name: v };
                      setFoundationUnits(next);
                    }}
                    className="md:col-span-6"
                  />
                  <div className="md:col-span-2 flex items-center justify-end gap-1 pb-0.5">
                    <MoveButtons
                      index={idx}
                      total={foundationUnits.length}
                      onMove={(dir) =>
                        setFoundationUnits((prev) => moveArrayItem(prev, idx, dir))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFoundationUnits((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <TextArea
                  label="Deskripsi Singkat"
                  rows={2}
                  value={u.desc}
                  onChange={(v) => {
                    const next = [...foundationUnits];
                    next[idx] = { ...u, desc: v };
                    setFoundationUnits(next);
                  }}
                />
                <ToggleSwitch
                  checked={Boolean(u.current)}
                  onChange={(checked) => {
                    const next = [...foundationUnits];
                    next[idx] = { ...u, current: checked };
                    setFoundationUnits(next);
                  }}
                  label="Tandai sebagai unit aktif saat ini (MA Bina Ul Muhajirin)"
                />
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <StickySaveBar dirty={dirty} onSave={handleSave} onDiscard={handleDiscard} />
    </div>
  );
}
