import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, MessageCircle, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import type { ContactConfig, ContactMessage } from '../../types';
import {
  ConfirmModal,
  EmptyState,
  SectionCard,
  StickySaveBar,
  StringListEditor,
  TabBar,
  TextArea,
  TextInput,
} from './AdminUI';

type Tab = 'pesan' | 'pengaturan';

export function ContactAdminSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const { data, saveSiteChanges, contactMessages, toggleMessageRead, deleteContactMessage } =
    useSiteData();
  const [tab, setTab] = useState<Tab>('pesan');
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const [cc, setCc] = useState<ContactConfig>(() => JSON.parse(JSON.stringify(data.contactConfig)));
  useEffect(() => {
    setCc(JSON.parse(JSON.stringify(data.contactConfig)));
  }, [data.contactConfig]);
  const dirty = JSON.stringify(cc) !== JSON.stringify(data.contactConfig);

  const unreadCount = contactMessages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'pesan', label: 'Kotak Pesan Masuk', badge: unreadCount },
          { key: 'pengaturan', label: 'Pengaturan Halaman Kontak' },
        ]}
      />

      {tab === 'pesan' && (
        <SectionCard
          title="Riwayat Pesan Pengunjung"
          description="Setiap pesan dari formulir Kontak otomatis dicatat di sini selain diarahkan ke WhatsApp."
        >
          {contactMessages.length === 0 ? (
            <EmptyState
              title="Belum ada pesan masuk"
              description="Pesan yang dikirim melalui halaman Kontak & Lokasi akan tercatat di sini."
            />
          ) : (
            <div className="space-y-3">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-2xl border transition-colors ${
                    msg.read
                      ? 'bg-[#FBF9F4] border-[#E6DFCE]'
                      : 'bg-white border-[#C59B42] shadow-sm'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {!msg.read && (
                          <span className="px-2 py-0.5 rounded-full bg-[#C59B42] text-[#07271E] text-[10px] font-bold">
                            Baru
                          </span>
                        )}
                        <span className="font-bold text-sm text-[#0B3B2E]">{msg.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-[#0B3B2E]/10 text-[#0B3B2E]">
                          {msg.topic}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4E5E57] mt-1">
                        {msg.createdAt} {msg.contact ? `· Kontak: ${msg.contact}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleMessageRead(msg.id)}
                        className="h-8 px-3 rounded-lg bg-white border border-[#E6DFCE] text-xs font-semibold text-[#0B3B2E] inline-flex items-center gap-1 cursor-pointer hover:bg-[#F3EFE4]"
                      >
                        {msg.read ? (
                          <>
                            <Circle className="w-3.5 h-3.5" /> Tandai Baru
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Tandai Dibaca
                          </>
                        )}
                      </button>
                      {msg.contact && /\d{8,}/.test(msg.contact.replace(/[^\d]/g, '')) && (
                        <a
                          href={`https://wa.me/${msg.contact
                            .replace(/[^\d]/g, '')
                            .replace(/^0/, '62')}?text=${encodeURIComponent(
                            `Assalamu'alaikum ${msg.name}, menindaklanjuti pesan Anda terkait "${msg.topic}": `
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-8 px-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Balas WA
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(msg)}
                        className="h-8 w-8 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[#18221E] mt-3 leading-relaxed whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'pengaturan' && (
        <>
          <SectionCard
            title="Pengaturan Konten Halaman Kontak"
            description="Alamat, telepon, email, peta Google Maps, dan jam layanan diatur terpusat di menu Identitas & Kontak."
          >
            <div className="space-y-4">
              <TextInput
                label="Judul Hero Kontak"
                value={cc.heroTitle}
                onChange={(v) => setCc({ ...cc, heroTitle: v })}
              />
              <TextArea
                label="Subjudul Hero"
                rows={2}
                value={cc.heroSubtitle}
                onChange={(v) => setCc({ ...cc, heroSubtitle: v })}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="Eyebrow Form Pesan"
                  value={cc.formEyebrow}
                  onChange={(v) => setCc({ ...cc, formEyebrow: v })}
                />
                <TextInput
                  label="Judul Form Pesan"
                  value={cc.formTitle}
                  onChange={(v) => setCc({ ...cc, formTitle: v })}
                />
                <TextInput
                  label="Subjudul Form Pesan"
                  value={cc.formSubtitle}
                  onChange={(v) => setCc({ ...cc, formSubtitle: v })}
                  className="md:col-span-2"
                />
                <TextInput
                  label="Keterangan Kartu Alamat (opsional)"
                  value={cc.addressCardDesc}
                  onChange={(v) => setCc({ ...cc, addressCardDesc: v })}
                />
                <TextInput
                  label="Keterangan Kartu Telepon"
                  value={cc.phoneCardDesc}
                  onChange={(v) => setCc({ ...cc, phoneCardDesc: v })}
                />
                <TextInput
                  label="Keterangan Kartu Email"
                  value={cc.emailCardDesc}
                  onChange={(v) => setCc({ ...cc, emailCardDesc: v })}
                />
                <TextInput
                  label="Judul Kotak Jam Layanan"
                  value={cc.serviceHoursTitle}
                  onChange={(v) => setCc({ ...cc, serviceHoursTitle: v })}
                />
              </div>
              <StringListEditor
                label="Opsi Perihal di Formulir Kontak"
                items={cc.topics}
                onChange={(next) => setCc({ ...cc, topics: next })}
                addLabel="Tambah Opsi Perihal"
              />
            </div>
          </SectionCard>

          <StickySaveBar
            dirty={dirty}
            onSave={() => {
              const res = saveSiteChanges({
                ...data,
                contactConfig: { ...cc, topics: cc.topics.filter((t) => t.trim()) },
              });
              if (res.ok) onNotify('Pengaturan halaman Kontak disimpan.');
              else onNotify(res.error ?? 'Gagal menyimpan.');
            }}
            onDiscard={() => setCc(JSON.parse(JSON.stringify(data.contactConfig)))}
          />
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Pesan Masuk?"
        message={`Pesan dari "${deleteTarget?.name ?? ''}" akan dihapus dari kotak masuk.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteContactMessage(deleteTarget.id);
          onNotify('Pesan dihapus.');
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
