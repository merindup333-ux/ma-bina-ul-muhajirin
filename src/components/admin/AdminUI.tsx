import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Link2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { PRESET_IMAGES } from '../../data/defaultSiteData';
import { compressImageFile, formatBytes } from '../../utils/storage';

export function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white rounded-3xl border border-[#E6DFCE] shadow-[0_2px_14px_rgba(7,39,30,0.03)] overflow-hidden ${className}`}
    >
      {(title || description || action) && (
        <div className="px-6 py-5 border-b border-[#E6DFCE]/80 flex flex-wrap items-start justify-between gap-4 bg-[#FBF9F4]/60">
          <div className="min-w-0">
            {title && (
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B3B2E] leading-snug">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs sm:text-sm text-[#4E5E57] mt-1 leading-relaxed">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}

export function FieldLabel({
  label,
  hint,
  required,
}: {
  label: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <div className="mb-1.5">
      <label className="block text-xs font-bold text-[#0B3B2E]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      {hint && <p className="text-[11px] text-[#4E5E57] mt-0.5 leading-snug">{hint}</p>}
    </div>
  );
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#E6DFCE] text-sm text-[#18221E] placeholder:text-[#4E5E57]/55 focus:outline-none focus:ring-2 focus:ring-[#0B3B2E]/25 focus:border-[#0B3B2E] transition-colors';

export function TextInput({
  label,
  hint,
  required,
  value,
  onChange,
  placeholder,
  type = 'text',
  className = '',
}: {
  label: string;
  hint?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <FieldLabel label={label} hint={hint} required={required} />
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={INPUT_CLASS}
      />
    </div>
  );
}

export function TextArea({
  label,
  hint,
  required,
  value,
  onChange,
  placeholder,
  rows = 3,
  className = '',
}: {
  label: string;
  hint?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <FieldLabel label={label} hint={hint} required={required} />
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={INPUT_CLASS}
      />
    </div>
  );
}

export function SelectInput<T extends string>({
  label,
  hint,
  value,
  onChange,
  options,
  className = '',
}: {
  label: string;
  hint?: string;
  value: T;
  onChange: (value: T) => void;
  options: { label: string; value: T }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <FieldLabel label={label} hint={hint} />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={INPUT_CLASS}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] hover:border-[#C59B42]/60 transition-colors text-left cursor-pointer"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#0B3B2E]">{label}</p>
        {description && <p className="text-xs text-[#4E5E57] mt-0.5">{description}</p>}
      </div>
      <span
        className={`relative shrink-0 h-6 w-11 rounded-full transition-colors ${
          checked ? 'bg-[#0B3B2E]' : 'bg-[#C9C3B4]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  disabled,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B2E] text-white text-sm font-semibold hover:bg-[#115240] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  type = 'button',
  disabled,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E6DFCE] text-[#0B3B2E] text-sm font-semibold hover:bg-[#F3EFE4] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

export function DangerButton({
  children,
  onClick,
  type = 'button',
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

export function TabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: T; label: string; badge?: number }[];
  active: T;
  onChange: (key: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 bg-[#F3EFE4] p-1.5 rounded-2xl border border-[#E6DFCE] w-fit max-w-full">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              isActive
                ? 'bg-[#0B3B2E] text-white shadow-sm'
                : 'text-[#4E5E57] hover:text-[#0B3B2E] hover:bg-white/70'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.badge === 'number' && tab.badge > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-[#C59B42] text-[#07271E]' : 'bg-[#0B3B2E] text-white'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function StickySaveBar({
  dirty,
  onSave,
  onDiscard,
  label = 'Perubahan belum disimpan',
}: {
  dirty: boolean;
  onSave: () => void;
  onDiscard: () => void;
  label?: string;
}) {
  if (!dirty) return null;
  return (
    <div className="sticky bottom-4 z-30 mt-6 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-[#07271E] text-white shadow-2xl border border-[#DEC07A]/50">
      <div className="flex items-center gap-2.5 text-xs sm:text-sm">
        <span className="h-2.5 w-2.5 rounded-full bg-[#DEC07A] animate-pulse" />
        <span className="font-medium">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDiscard}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Batal
        </button>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#C59B42] hover:bg-[#DEC07A] text-xs sm:text-sm font-bold text-[#07271E] transition-colors cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Simpan Perubahan
        </button>
      </div>
    </div>
  );
}

export function MoveButtons({
  index,
  total,
  onMove,
}: {
  index: number;
  total: number;
  onMove: (dir: 'up' | 'down') => void;
}) {
  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove('up')}
        aria-label="Geser ke atas"
        className="h-8 w-8 rounded-lg border border-[#E6DFCE] bg-white text-[#0B3B2E] hover:bg-[#F3EFE4] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
      >
        <ArrowUp className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        disabled={index === total - 1}
        onClick={() => onMove('down')}
        aria-label="Geser ke bawah"
        className="h-8 w-8 rounded-lg border border-[#E6DFCE] bg-white text-[#0B3B2E] hover:bg-[#F3EFE4] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
      >
        <ArrowDown className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  maxWidth = 'max-w-2xl',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#07271E]/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative z-10 w-full ${maxWidth} max-h-[90vh] bg-[#FBF9F4] rounded-3xl border border-[#E6DFCE] shadow-2xl flex flex-col overflow-hidden`}
      >
        <div className="px-6 py-4 bg-white border-b border-[#E6DFCE] flex items-start justify-between gap-4 shrink-0">
          <div>
            <h3 className="font-display text-xl font-bold text-[#0B3B2E]">{title}</h3>
            {subtitle && <p className="text-xs text-[#4E5E57] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="h-9 w-9 rounded-xl bg-[#F3EFE4] text-[#4E5E57] hover:text-[#0B3B2E] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 space-y-4">{children}</div>
        {footer && (
          <div className="px-6 py-4 bg-white border-t border-[#E6DFCE] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Ya, Hapus',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AdminModal
      open={open}
      title={title}
      onClose={onCancel}
      maxWidth="max-w-md"
      footer={
        <>
          <SecondaryButton onClick={onCancel}>Batal</SecondaryButton>
          <DangerButton
            onClick={() => {
              onConfirm();
              onCancel();
            }}
          >
            {confirmLabel}
          </DangerButton>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#4E5E57] leading-relaxed">{message}</p>
      </div>
    </AdminModal>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="text-center py-14 px-6 bg-white rounded-3xl border border-dashed border-[#C59B42]/50">
      <p className="font-display text-lg font-bold text-[#0B3B2E]">{title}</p>
      <p className="text-sm text-[#4E5E57] mt-1 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ImageField({
  label,
  hint,
  value,
  onChange,
  isLogo = false,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (next: string) => void;
  isLogo?: boolean;
}) {
  const [mode, setMode] = useState<'upload' | 'preset' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastInfo, setLastInfo] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLastInfo(null);
    setUploading(true);
    try {
      const result = await compressImageFile(file, {
        maxDim: isLogo ? 360 : 1200,
        quality: isLogo ? 0.85 : 0.76,
        preserveTransparency: isLogo,
      });
      onChange(result.dataUrl);
      setLastInfo(`Terunggah (${result.width}×${result.height}px · ${formatBytes(result.sizeBytes)})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses gambar.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <FieldLabel label={label} hint={hint} />
      <div className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6DFCE] space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <div
            className={`shrink-0 rounded-2xl overflow-hidden border border-[#E6DFCE] bg-white flex items-center justify-center ${
              isLogo ? 'h-20 w-20 p-1.5' : 'h-24 w-36'
            }`}
          >
            {value ? (
              <img
                src={value}
                alt={label}
                className={`h-full w-full ${isLogo ? 'object-contain' : 'object-cover'}`}
              />
            ) : (
              <ImageIcon className="w-6 h-6 text-[#4E5E57]/40" />
            )}
          </div>

          <div className="flex-1 w-full space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: 'upload', label: 'Unggah Foto', icon: Upload },
                  { key: 'preset', label: 'Pustaka Bawaan', icon: ImageIcon },
                  { key: 'url', label: 'URL Gambar', icon: Link2 },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMode(m.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      mode === m.key
                        ? 'bg-[#0B3B2E] text-white'
                        : 'bg-white border border-[#E6DFCE] text-[#4E5E57] hover:text-[#0B3B2E]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            {mode === 'upload' && (
              <div className="space-y-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B3B2E]/10 hover:bg-[#0B3B2E]/20 text-[#0B3B2E] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? 'Memproses gambar...' : 'Pilih Foto dari Perangkat'}
                </button>
                <p className="text-[11px] text-[#4E5E57]">
                  Format JPG, PNG, atau WebP — otomatis dikompresi agar hemat ruang browser.
                </p>
                {lastInfo && (
                  <p className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> {lastInfo}
                  </p>
                )}
              </div>
            )}

            {mode === 'preset' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRESET_IMAGES.map((preset) => {
                  const selected = value === preset.path;
                  return (
                    <button
                      key={preset.path}
                      type="button"
                      onClick={() => {
                        onChange(preset.path);
                        setError(null);
                      }}
                      className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#0B3B2E] ring-2 ring-[#C59B42]'
                          : 'border-[#E6DFCE] hover:border-[#C59B42]'
                      }`}
                    >
                      <div className="h-12 w-full bg-white overflow-hidden">
                        <img
                          src={preset.path}
                          alt={preset.label}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="px-2 py-1 text-[10px] font-semibold text-[#0B3B2E] truncate bg-white">
                        {preset.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {mode === 'url' && (
              <input
                type="text"
                value={value.startsWith('data:') ? '' : value}
                onChange={(e) => {
                  onChange(e.target.value);
                  setError(null);
                }}
                placeholder="https://... atau /images/hero-campus.jpg"
                className={INPUT_CLASS}
              />
            )}

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StringListEditor({
  label,
  hint,
  items,
  onChange,
  placeholder = 'Tulis poin baru...',
  multiline = false,
  addLabel = 'Tambah Item',
}: {
  label: string;
  hint?: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  multiline?: boolean;
  addLabel?: string;
}) {
  const updateAt = (idx: number, val: string) => {
    const next = [...items];
    next[idx] = val;
    onChange(next);
  };
  const removeAt = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };
  const moveAt = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <FieldLabel label={label} hint={hint} />
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="h-9 w-7 shrink-0 rounded-lg bg-[#F3EFE4] text-[#4E5E57] text-xs font-bold flex items-center justify-center mt-0.5">
              {idx + 1}
            </span>
            {multiline ? (
              <textarea
                rows={3}
                value={item}
                onChange={(e) => updateAt(idx, e.target.value)}
                placeholder={placeholder}
                className={`${INPUT_CLASS} flex-1`}
              />
            ) : (
              <input
                type="text"
                value={item}
                onChange={(e) => updateAt(idx, e.target.value)}
                placeholder={placeholder}
                className={`${INPUT_CLASS} flex-1`}
              />
            )}
            <div className="flex items-center gap-1 shrink-0 pt-0.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveAt(idx, 'up')}
                aria-label="Naik"
                className="h-9 w-8 rounded-lg border border-[#E6DFCE] bg-white text-[#0B3B2E] disabled:opacity-30 flex items-center justify-center cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => moveAt(idx, 'down')}
                aria-label="Turun"
                className="h-9 w-8 rounded-lg border border-[#E6DFCE] bg-white text-[#0B3B2E] disabled:opacity-30 flex items-center justify-center cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label="Hapus item"
                className="h-9 w-8 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-[#0B3B2E]/35 text-[#0B3B2E] text-xs font-semibold hover:bg-[#F3EFE4] transition-colors cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        {addLabel}
      </button>
    </div>
  );
}
