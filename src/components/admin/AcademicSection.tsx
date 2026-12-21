import { useEffect, useState } from 'react';
import { Award, Pencil, Plus, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type {
  AcademicContent,
  ExtracurricularItem,
  FacilityItem,
  ProgramItem,
} from '../../types';
import { createUid, moveArrayItem } from '../../utils/storage';
import {
  AdminModal,
  ConfirmModal,
  EmptyState,
  ImageField,
  MoveButtons,
  PrimaryButton,
  SecondaryButton,
  SectionCard,
  SelectInput,
  StickySaveBar,
  StringListEditor,
  TabBar,
  TextArea,
  TextInput,
} from './AdminUI';

type Tab = 'program' | 'ekskul' | 'fasilitas' | 'halaman';

const BLANK_PROGRAM = (): ProgramItem => ({
  id: createUid('prog'),
  tag: 'Program Unggulan',
  title: '',
  shortDesc: '',
  fullDesc: '',
  highlights: [''],
  image: '/images/library.jpg',
  schedule: 'Senin – Sabtu',
  iconName: 'book',
});

const BLANK_EKSKUL = (): ExtracurricularItem => ({
  id: createUid('ekskul'),
  name: '',
  category: 'Kepemimpinan',
  badge: 'Unggulan',
  desc: '',
  achievement: '',
});

const BLANK_FACILITY = (): FacilityItem => ({
  id: createUid('fac'),
  name: '',
  category: 'Akademik',
  desc: '',
  image: '/images/hero-campus.jpg',
});

export function AcademicSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, saveSiteChanges, updateSiteData } = useSiteData();
  const [tab, setTab] = useState<Tab>('program');

  const [programModal, setProgramModal] = useState<{ item: ProgramItem; isNew: boolean } | null>(null);
  const [ekskulModal, setEkskulModal] = useState<{ item: ExtracurricularItem; isNew: boolean } | null>(null);
  const [facilityModal, setFacilityModal] = useState<{ item: FacilityItem; isNew: boolean } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const [ac, setAc] = useState<AcademicContent>(() => JSON.parse(JSON.stringify(data.academicContent)));
  useEffect(() => {
    setAc(JSON.parse(JSON.stringify(data.academicContent)));
  }, [data.academicContent]);
  const acDirty = JSON.stringify(ac) !== JSON.stringify(data.academicContent);

  const saveProgram = () => {
    if (!programModal) return;
    if (!programModal.item.title.trim()) {
      onNotify('Judul program wajib diisi.');
      return;
    }
    const clean: ProgramItem = {
      ...programModal.item,
      highlights: programModal.item.highlights.map((h) => h.trim()).filter(Boolean),
    };
    const res = updateSiteData((prev) => ({
      ...prev,
      programs: programModal.isNew
        ? [...prev.programs, clean]
        : prev.programs.map((p) => (p.id === clean.id ? clean : p)),
    }));
    if (res.ok) {
      onNotify(programModal.isNew ? 'Program baru ditambahkan.' : 'Program diperbarui.');
      setProgramModal(null);
    } else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const saveEkskul = () => {
    if (!ekskulModal) return;
    if (!ekskulModal.item.name.trim()) {
      onNotify('Nama ekstrakurikuler wajib diisi.');
      return;
    }
    const clean: ExtracurricularItem = {
      ...ekskulModal.item,
      achievement: ekskulModal.item.achievement?.trim() || undefined,
    };
    const res = updateSiteData((prev) => ({
      ...prev,
      extracurriculars: ekskulModal.isNew
        ? [...prev.extracurriculars, clean]
        : prev.extracurriculars.map((e) => (e.id === clean.id ? clean : e)),
    }));
    if (res.ok) {
      onNotify(ekskulModal.isNew ? 'Ekstrakurikuler ditambahkan.' : 'Ekstrakurikuler diperbarui.');
      setEkskulModal(null);
    } else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  const saveFacility = () => {
    if (!facilityModal) return;
    if (!facilityModal.item.name.trim()) {
      onNotify('Nama fasilitas wajib diisi.');
      return;
    }
    const res = updateSiteData((prev) => ({
      ...prev,
      facilities: facilityModal.isNew
        ? [...prev.facilities, facilityModal.item]
        : prev.facilities.map((f) => (f.id === facilityModal.item.id ? facilityModal.item : f)),
    }));
    if (res.ok) {
      onNotify(facilityModal.isNew ? 'Fasilitas ditambahkan.' : 'Fasilitas diperbarui.');
      setFacilityModal(null);
    } else onNotify(res.error ?? 'Gagal menyimpan.');
  };

  return (
    <div className="space-y-6">
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'program', label: `Program (${data.programs.length})` },
          { key: 'ekskul', label: `Ekstrakurikuler (${data.extracurriculars.length})` },
          { key: 'fasilitas', label: `Fasilitas (${data.facilities.length})` },
          { key: 'halaman', label: 'Header & CTA' },
        ]}
      />

      {tab === 'program' && (
        <SectionCard
          title="Program Unggulan Madrasah"
          description="Tampil di bagian interaktif Beranda dan halaman Akademik."
          action={
            <PrimaryButton onClick={() => setProgramModal({ item: BLANK_PROGRAM(), isNew: true })}>
              <Plus className="w-4 h-4" />
              Tambah Program
            </PrimaryButton>
          }
        >
          {data.programs.length === 0 ? (
            <EmptyState
              title="Belum ada program"
              description="Tambahkan program unggulan pertama madrasah."
            />
          ) : (
            <div className="space-y-3">
              {data.programs.map((prog, idx) => (
                <div
                  key={prog.id}
                  className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                >
                  <img
                    src={prog.image}
                    alt={prog.title}
                    className="h-20 w-28 rounded-xl object-cover border border-[#E6DFCE] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C59B42]">
                      {prog.tag}
                    </span>
                    <h4 className="font-display font-bold text-base text-[#0B3B2E] leading-snug">
                      {prog.title}
                    </h4>
                    <p className="text-xs text-[#4E5E57] line-clamp-2 mt-0.5">{prog.shortDesc}</p>
                    <p className="text-[11px] text-[#0B3B2E]/70 mt-1">{prog.schedule}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <MoveButtons
                      index={idx}
                      total={data.programs.length}
                      onMove={(dir) =>
                        updateSiteData((prev) => ({
                          ...prev,
                          programs: moveArrayItem(prev.programs, idx, dir),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProgramModal({
                          item: { ...prog, highlights: [...prog.highlights] },
                          isNew: false,
                        })
                      }
                      className="h-8 px-3 rounded-lg bg-[#0B3B2E] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          title: 'Hapus Program?',
                          message: `Program "${prog.title}" akan dihapus dari website.`,
                          onConfirm: () => {
                            updateSiteData((prev) => ({
                              ...prev,
                              programs: prev.programs.filter((p) => p.id !== prog.id),
                            }));
                            onNotify('Program dihapus.');
                          },
                        })
                      }
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'ekskul' && (
        <SectionCard
          title="Ekstrakurikuler & Pembinaan Bakat"
          description="6 item teratas tampil di Beranda, seluruh item tampil di halaman Akademik."
          action={
            <PrimaryButton onClick={() => setEkskulModal({ item: BLANK_EKSKUL(), isNew: true })}>
              <Plus className="w-4 h-4" />
              Tambah Ekskul
            </PrimaryButton>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.extracurriculars.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B3B2E]/10 text-[#0B3B2E]">
                      {item.badge}
                    </span>
                    <span className="text-[11px] text-[#4E5E57]">{item.category}</span>
                  </div>
                  <h4 className="font-display font-bold text-base text-[#0B3B2E]">{item.name}</h4>
                  <p className="text-xs text-[#4E5E57] mt-1 leading-relaxed">{item.desc}</p>
                  {item.achievement && (
                    <p className="mt-2 text-[11px] text-[#0B3B2E] bg-[#0B3B2E]/5 rounded-lg p-2 flex items-start gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#C59B42] shrink-0 mt-0.5" />
                      {item.achievement}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6DFCE]">
                  <MoveButtons
                    index={idx}
                    total={data.extracurriculars.length}
                    onMove={(dir) =>
                      updateSiteData((prev) => ({
                        ...prev,
                        extracurriculars: moveArrayItem(prev.extracurriculars, idx, dir),
                      }))
                    }
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEkskulModal({ item: { ...item }, isNew: false })}
                      className="h-8 px-3 rounded-lg bg-[#0B3B2E] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          title: 'Hapus Ekstrakurikuler?',
                          message: `Ekstrakurikuler "${item.name}" akan dihapus.`,
                          onConfirm: () => {
                            updateSiteData((prev) => ({
                              ...prev,
                              extracurriculars: prev.extracurriculars.filter((e) => e.id !== item.id),
                            }));
                            onNotify('Ekstrakurikuler dihapus.');
                          },
                        })
                      }
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === 'fasilitas' && (
        <SectionCard
          title="Sarana & Fasilitas Madrasah"
          action={
            <PrimaryButton onClick={() => setFacilityModal({ item: BLANK_FACILITY(), isNew: true })}>
              <Plus className="w-4 h-4" />
              Tambah Fasilitas
            </PrimaryButton>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.facilities.map((fac, idx) => (
              <div
                key={fac.id}
                className="rounded-2xl overflow-hidden bg-[#FBF9F4] border border-[#E6DFCE] flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-36 bg-[#0B3B2E]">
                    <img src={fac.image} alt={fac.name} className="h-full w-full object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#07271E]/85 text-[#DEC07A] text-[10px] font-bold">
                      {fac.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h4 className="font-display font-bold text-sm text-[#0B3B2E]">{fac.name}</h4>
                    <p className="text-xs text-[#4E5E57] mt-1 line-clamp-2">{fac.desc}</p>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-[#E6DFCE] flex items-center justify-between gap-2">
                  <MoveButtons
                    index={idx}
                    total={data.facilities.length}
                    onMove={(dir) =>
                      updateSiteData((prev) => ({
                        ...prev,
                        facilities: moveArrayItem(prev.facilities, idx, dir),
                      }))
                    }
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFacilityModal({ item: { ...fac }, isNew: false })}
                      className="h-8 px-2.5 rounded-lg bg-[#0B3B2E] text-white text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          title: 'Hapus Fasilitas?',
                          message: `Fasilitas "${fac.name}" akan dihapus.`,
                          onConfirm: () => {
                            updateSiteData((prev) => ({
                              ...prev,
                              facilities: prev.facilities.filter((f) => f.id !== fac.id),
                            }));
                            onNotify('Fasilitas dihapus.');
                          },
                        })
                      }
                      className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === 'halaman' && (
        <>
          <SectionCard title="Header & Banner CTA Halaman Akademik">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Judul Hero Akademik"
                value={ac.heroTitle}
                onChange={(v) => setAc({ ...ac, heroTitle: v })}
                className="md:col-span-2"
              />
              <TextArea
                label="Subjudul Hero Akademik"
                rows={2}
                value={ac.heroSubtitle}
                onChange={(v) => setAc({ ...ac, heroSubtitle: v })}
                className="md:col-span-2"
              />
              <TextInput
                label="Eyebrow Ekstrakurikuler"
                value={ac.extracurricularEyebrow}
                onChange={(v) => setAc({ ...ac, extracurricularEyebrow: v })}
              />
              <TextInput
                label="Judul Ekstrakurikuler"
                value={ac.extracurricularTitle}
                onChange={(v) => setAc({ ...ac, extracurricularTitle: v })}
              />
              <TextInput
                label="Eyebrow Fasilitas"
                value={ac.facilityEyebrow}
                onChange={(v) => setAc({ ...ac, facilityEyebrow: v })}
              />
              <TextInput
                label="Judul Fasilitas"
                value={ac.facilityTitle}
                onChange={(v) => setAc({ ...ac, facilityTitle: v })}
              />
              <TextInput
                label="Judul Banner Ajakan Bawah"
                value={ac.ctaTitle}
                onChange={(v) => setAc({ ...ac, ctaTitle: v })}
                className="md:col-span-2"
              />
              <TextArea
                label="Deskripsi Banner Ajakan Bawah"
                rows={2}
                value={ac.ctaDesc}
                onChange={(v) => setAc({ ...ac, ctaDesc: v })}
                className="md:col-span-2"
              />
              <TextInput
                label="Tombol Utama"
                value={ac.ctaPrimaryLabel}
                onChange={(v) => setAc({ ...ac, ctaPrimaryLabel: v })}
              />
              <TextInput
                label="Tombol Sekunder"
                value={ac.ctaSecondaryLabel}
                onChange={(v) => setAc({ ...ac, ctaSecondaryLabel: v })}
              />
            </div>
          </SectionCard>
          <StickySaveBar
            dirty={acDirty}
            onSave={() => {
              const res = saveSiteChanges({ ...data, academicContent: ac });
              if (res.ok) onNotify('Header halaman Akademik disimpan.');
              else onNotify(res.error ?? 'Gagal menyimpan.');
            }}
            onDiscard={() => setAc(JSON.parse(JSON.stringify(data.academicContent)))}
          />
        </>
      )}

      {/* Program Modal */}
      <AdminModal
        open={Boolean(programModal)}
        title={programModal?.isNew ? 'Tambah Program Unggulan' : 'Edit Program Unggulan'}
        onClose={() => setProgramModal(null)}
        footer={
          <>
            <SecondaryButton onClick={() => setProgramModal(null)}>Batal</SecondaryButton>
            <PrimaryButton onClick={saveProgram}>Simpan Program</PrimaryButton>
          </>
        }
      >
        {programModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Tag / Kategori"
                value={programModal.item.tag}
                onChange={(v) =>
                  setProgramModal({ ...programModal, item: { ...programModal.item, tag: v } })
                }
              />
              <SelectInput
                label="Ikon Program"
                value={programModal.item.iconName}
                options={[
                  { label: 'Buku (Akademik)', value: 'book' },
                  { label: 'Sparkles (Qur’an/Tahfidz)', value: 'quran' },
                  { label: 'Komputer (Soft Skill)', value: 'cpu' },
                  { label: 'Perpustakaan (Literasi)', value: 'library' },
                ]}
                onChange={(v) =>
                  setProgramModal({ ...programModal, item: { ...programModal.item, iconName: v } })
                }
              />
            </div>
            <TextInput
              label="Judul Program"
              required
              value={programModal.item.title}
              onChange={(v) =>
                setProgramModal({ ...programModal, item: { ...programModal.item, title: v } })
              }
            />
            <TextArea
              label="Deskripsi Singkat (Kartu Pilihan Beranda)"
              rows={2}
              value={programModal.item.shortDesc}
              onChange={(v) =>
                setProgramModal({ ...programModal, item: { ...programModal.item, shortDesc: v } })
              }
            />
            <TextArea
              label="Deskripsi Lengkap"
              rows={3}
              value={programModal.item.fullDesc}
              onChange={(v) =>
                setProgramModal({ ...programModal, item: { ...programModal.item, fullDesc: v } })
              }
            />
            <TextInput
              label="Jadwal Pelaksanaan"
              value={programModal.item.schedule}
              onChange={(v) =>
                setProgramModal({ ...programModal, item: { ...programModal.item, schedule: v } })
              }
            />
            <StringListEditor
              label="Poin Keunggulan (Highlights)"
              items={programModal.item.highlights}
              onChange={(next) =>
                setProgramModal({ ...programModal, item: { ...programModal.item, highlights: next } })
              }
              addLabel="Tambah Poin"
            />
            <ImageField
              label="Foto Program"
              value={programModal.item.image}
              onChange={(v) =>
                setProgramModal({ ...programModal, item: { ...programModal.item, image: v } })
              }
            />
          </div>
        )}
      </AdminModal>

      {/* Ekskul Modal */}
      <AdminModal
        open={Boolean(ekskulModal)}
        title={ekskulModal?.isNew ? 'Tambah Ekstrakurikuler' : 'Edit Ekstrakurikuler'}
        onClose={() => setEkskulModal(null)}
        footer={
          <>
            <SecondaryButton onClick={() => setEkskulModal(null)}>Batal</SecondaryButton>
            <PrimaryButton onClick={saveEkskul}>Simpan Ekskul</PrimaryButton>
          </>
        }
      >
        {ekskulModal && (
          <div className="space-y-4">
            <TextInput
              label="Nama Ekstrakurikuler"
              required
              value={ekskulModal.item.name}
              onChange={(v) =>
                setEkskulModal({ ...ekskulModal, item: { ...ekskulModal.item, name: v } })
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectInput
                label="Kategori"
                value={ekskulModal.item.category}
                options={[
                  { label: 'Kepemimpinan', value: 'Kepemimpinan' },
                  { label: 'Keagamaan', value: 'Keagamaan' },
                  { label: 'Keterampilan', value: 'Keterampilan' },
                  { label: 'Seni & Olahraga', value: 'Seni & Olahraga' },
                ]}
                onChange={(v) =>
                  setEkskulModal({ ...ekskulModal, item: { ...ekskulModal.item, category: v } })
                }
              />
              <TextInput
                label="Lencana / Badge"
                placeholder="Unggulan / Wajib / Budaya"
                value={ekskulModal.item.badge}
                onChange={(v) =>
                  setEkskulModal({ ...ekskulModal, item: { ...ekskulModal.item, badge: v } })
                }
              />
            </div>
            <TextArea
              label="Deskripsi Kegiatan"
              rows={3}
              value={ekskulModal.item.desc}
              onChange={(v) =>
                setEkskulModal({ ...ekskulModal, item: { ...ekskulModal.item, desc: v } })
              }
            />
            <TextArea
              label="Catatan Prestasi (opsional)"
              rows={2}
              value={ekskulModal.item.achievement ?? ''}
              onChange={(v) =>
                setEkskulModal({ ...ekskulModal, item: { ...ekskulModal.item, achievement: v } })
              }
            />
          </div>
        )}
      </AdminModal>

      {/* Facility Modal */}
      <AdminModal
        open={Boolean(facilityModal)}
        title={facilityModal?.isNew ? 'Tambah Fasilitas' : 'Edit Fasilitas'}
        onClose={() => setFacilityModal(null)}
        footer={
          <>
            <SecondaryButton onClick={() => setFacilityModal(null)}>Batal</SecondaryButton>
            <PrimaryButton onClick={saveFacility}>Simpan Fasilitas</PrimaryButton>
          </>
        }
      >
        {facilityModal && (
          <div className="space-y-4">
            <TextInput
              label="Nama Fasilitas"
              required
              value={facilityModal.item.name}
              onChange={(v) =>
                setFacilityModal({ ...facilityModal, item: { ...facilityModal.item, name: v } })
              }
            />
            <SelectInput
              label="Kategori"
              value={facilityModal.item.category}
              options={[
                { label: 'Akademik', value: 'Akademik' },
                { label: 'Pesantren', value: 'Pesantren' },
                { label: 'Umum', value: 'Umum' },
              ]}
              onChange={(v) =>
                setFacilityModal({ ...facilityModal, item: { ...facilityModal.item, category: v } })
              }
            />
            <TextArea
              label="Deskripsi Fasilitas"
              rows={3}
              value={facilityModal.item.desc}
              onChange={(v) =>
                setFacilityModal({ ...facilityModal, item: { ...facilityModal.item, desc: v } })
              }
            />
            <ImageField
              label="Foto Fasilitas"
              value={facilityModal.item.image}
              onChange={(v) =>
                setFacilityModal({ ...facilityModal, item: { ...facilityModal.item, image: v } })
              }
            />
          </div>
        )}
      </AdminModal>

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title={confirmDelete?.title ?? ''}
        message={confirmDelete?.message ?? ''}
        onConfirm={() => confirmDelete?.onConfirm()}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
