import { DEFAULT_SITE_DATA, SITE_DATA_VERSION } from '../data/defaultSiteData';
import type {
  AdminAccount,
  BackupPayload,
  ContactMessage,
  PpdbSubmission,
  SiteData,
} from '../types';

export const CMS_STORAGE_KEY = 'mabum_cms_site_data_v1';
export const PPDB_SUBMISSIONS_KEY = 'mabum_ppdb_submissions_v1';
export const PPDB_LAST_KEY = 'mabum_ppdb_last_submission';
export const CONTACT_MESSAGES_KEY = 'mabum_contact_messages_v1';
export const ADMIN_ACCOUNT_KEY = 'mabum_admin_account_v1';
export const ADMIN_SESSION_KEY = 'mabum_admin_session_v1';

export const DEFAULT_ADMIN_USERNAME = 'admin';
export const DEFAULT_ADMIN_PASSWORD = 'mabum2026';

function normalizeLocalImagePaths<T>(value: T): T {
  if (typeof value === 'string') {
    return (value.startsWith('./images/') ? value.replace(/^\.\/images\//, '/images/') : value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizeLocalImagePaths(item)) as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = normalizeLocalImagePaths(v);
    }
    return out as T;
  }
  return value;
}

export function mergeWithDefaults(partial: Partial<SiteData> | null | undefined): SiteData {
  if (!partial || typeof partial !== 'object') {
    return cloneSiteData(DEFAULT_SITE_DATA);
  }
  const normalizedPartial = normalizeLocalImagePaths(partial);
  const d = DEFAULT_SITE_DATA;
  return {
    version: SITE_DATA_VERSION,
    siteInfo: {
      ...d.siteInfo,
      ...(normalizedPartial.siteInfo ?? {}),
      serviceHours: Array.isArray(normalizedPartial.siteInfo?.serviceHours)
        ? normalizedPartial.siteInfo.serviceHours
        : d.siteInfo.serviceHours,
      socialLinks: {
        ...d.siteInfo.socialLinks,
        ...(normalizedPartial.siteInfo?.socialLinks ?? {}),
      },
    },
    broadcastConfig: {
      ...d.broadcastConfig,
      ...(normalizedPartial.broadcastConfig ?? {}),
      items: Array.isArray(normalizedPartial.broadcastConfig?.items)
        ? normalizedPartial.broadcastConfig.items
        : d.broadcastConfig.items,
    },
    navItems:
      Array.isArray(normalizedPartial.navItems) && normalizedPartial.navItems.length > 0
        ? normalizedPartial.navItems
        : d.navItems,
    sectionVisibility: {
      ...d.sectionVisibility,
      ...(normalizedPartial.sectionVisibility ?? {}),
    },
    homeContent: {
      ...d.homeContent,
      ...(normalizedPartial.homeContent ?? {}),
      heroStats: Array.isArray(normalizedPartial.homeContent?.heroStats)
        ? normalizedPartial.homeContent.heroStats
        : d.homeContent.heroStats,
      welcomeParagraphs: Array.isArray(normalizedPartial.homeContent?.welcomeParagraphs)
        ? normalizedPartial.homeContent.welcomeParagraphs
        : d.homeContent.welcomeParagraphs,
      welcomePillars: Array.isArray(normalizedPartial.homeContent?.welcomePillars)
        ? normalizedPartial.homeContent.welcomePillars
        : d.homeContent.welcomePillars,
    },
    visionText:
      typeof normalizedPartial.visionText === 'string'
        ? normalizedPartial.visionText
        : d.visionText,
    missionItems: Array.isArray(normalizedPartial.missionItems)
      ? normalizedPartial.missionItems
      : d.missionItems,
    profileContent: {
      ...d.profileContent,
      ...(normalizedPartial.profileContent ?? {}),
      aboutParagraphs: Array.isArray(normalizedPartial.profileContent?.aboutParagraphs)
        ? normalizedPartial.profileContent.aboutParagraphs
        : d.profileContent.aboutParagraphs,
    },
    identityRows: Array.isArray(normalizedPartial.identityRows)
      ? normalizedPartial.identityRows
      : d.identityRows,
    foundationUnits: Array.isArray(normalizedPartial.foundationUnits)
      ? normalizedPartial.foundationUnits
      : d.foundationUnits,
    managementUnits: Array.isArray(normalizedPartial.managementUnits)
      ? normalizedPartial.managementUnits
      : d.managementUnits,
    academicContent: {
      ...d.academicContent,
      ...(normalizedPartial.academicContent ?? {}),
    },
    programs: Array.isArray(normalizedPartial.programs) ? normalizedPartial.programs : d.programs,
    extracurriculars: Array.isArray(normalizedPartial.extracurriculars)
      ? normalizedPartial.extracurriculars
      : d.extracurriculars,
    facilities: Array.isArray(normalizedPartial.facilities)
      ? normalizedPartial.facilities
      : d.facilities,
    newsPageContent: {
      ...d.newsPageContent,
      ...(normalizedPartial.newsPageContent ?? {}),
    },
    newsItems: Array.isArray(normalizedPartial.newsItems) ? normalizedPartial.newsItems : d.newsItems,
    galleryPageContent: {
      ...d.galleryPageContent,
      ...(normalizedPartial.galleryPageContent ?? {}),
    },
    galleryItems: Array.isArray(normalizedPartial.galleryItems)
      ? normalizedPartial.galleryItems
      : d.galleryItems,
    ppdbConfig: {
      ...d.ppdbConfig,
      ...(normalizedPartial.ppdbConfig ?? {}),
      programTrackOptions: Array.isArray(normalizedPartial.ppdbConfig?.programTrackOptions)
        ? normalizedPartial.ppdbConfig.programTrackOptions
        : d.ppdbConfig.programTrackOptions,
      graduationYearOptions: Array.isArray(normalizedPartial.ppdbConfig?.graduationYearOptions)
        ? normalizedPartial.ppdbConfig.graduationYearOptions
        : d.ppdbConfig.graduationYearOptions,
      boardingOptions: Array.isArray(normalizedPartial.ppdbConfig?.boardingOptions)
        ? normalizedPartial.ppdbConfig.boardingOptions
        : d.ppdbConfig.boardingOptions,
    },
    ppdbSteps: Array.isArray(normalizedPartial.ppdbSteps) ? normalizedPartial.ppdbSteps : d.ppdbSteps,
    ppdbRequirements: Array.isArray(normalizedPartial.ppdbRequirements)
      ? normalizedPartial.ppdbRequirements
      : d.ppdbRequirements,
    ppdbFaqs: Array.isArray(normalizedPartial.ppdbFaqs) ? normalizedPartial.ppdbFaqs : d.ppdbFaqs,
    contactConfig: {
      ...d.contactConfig,
      ...(normalizedPartial.contactConfig ?? {}),
      topics: Array.isArray(normalizedPartial.contactConfig?.topics)
        ? normalizedPartial.contactConfig.topics
        : d.contactConfig.topics,
    },
  };
}

export function cloneSiteData(data: SiteData): SiteData {
  return JSON.parse(JSON.stringify(data)) as SiteData;
}

export function loadSiteData(): SiteData {
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return cloneSiteData(DEFAULT_SITE_DATA);
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    return mergeWithDefaults(parsed);
  } catch {
    return cloneSiteData(DEFAULT_SITE_DATA);
  }
}

export function saveSiteData(data: SiteData): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Kapasitas penyimpanan browser penuh! Kurangi ukuran atau jumlah foto yang diunggah, lalu ekspor backup JSON.'
        : 'Gagal menyimpan data ke penyimpanan lokal browser.';
    return { ok: false, error: msg };
  }
}

export function loadPpdbSubmissions(): PpdbSubmission[] {
  try {
    const raw = localStorage.getItem(PPDB_SUBMISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as PpdbSubmission[];
    }
    // Migrate legacy single last submission if present
    const legacy = localStorage.getItem(PPDB_LAST_KEY);
    if (legacy) {
      const item = JSON.parse(legacy) as PpdbSubmission;
      if (item?.regNumber) {
        return [{ ...item, status: item.status ?? 'Menunggu' }];
      }
    }
  } catch {
    // ignore corrupted data
  }
  return [];
}

export function savePpdbSubmissions(items: PpdbSubmission[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(PPDB_SUBMISSIONS_KEY, JSON.stringify(items));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal menyimpan data pendaftar PPDB.' };
  }
}

export function loadContactMessages(): ContactMessage[] {
  try {
    const raw = localStorage.getItem(CONTACT_MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ContactMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveContactMessages(items: ContactMessage[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(CONTACT_MESSAGES_KEY, JSON.stringify(items));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal menyimpan pesan masuk.' };
  }
}

export function getStorageUsageBytes(): { totalBytes: number; breakdown: Record<string, number> } {
  const keys = [
    CMS_STORAGE_KEY,
    PPDB_SUBMISSIONS_KEY,
    PPDB_LAST_KEY,
    CONTACT_MESSAGES_KEY,
    ADMIN_ACCOUNT_KEY,
  ];
  const breakdown: Record<string, number> = {};
  let totalBytes = 0;
  try {
    for (const k of keys) {
      const v = localStorage.getItem(k) ?? '';
      // UTF-16 estimate ~2 bytes/char in localStorage
      const bytes = (k.length + v.length) * 2;
      breakdown[k] = bytes;
      totalBytes += bytes;
    }
  } catch {
    // ignore
  }
  return { totalBytes, breakdown };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// Deterministic salted SHA-256 hash using Web Crypto with fallback for non-secure HTTP contexts
export async function hashPassword(password: string): Promise<string> {
  const salted = `mabum_cms_salt_v1::${password}`;
  try {
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(salted);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback below
  }
  // Simple non-crypto fallback (only when crypto.subtle unavailable)
  let hash = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export async function getOrCreateAdminAccount(): Promise<AdminAccount> {
  try {
    const raw = localStorage.getItem(ADMIN_ACCOUNT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminAccount;
      if (parsed?.username && parsed?.passwordHash) return parsed;
    }
  } catch {
    // recreate default
  }
  const passwordHash = await hashPassword(DEFAULT_ADMIN_PASSWORD);
  return {
    username: DEFAULT_ADMIN_USERNAME,
    displayName: 'Administrator Madrasah',
    passwordHash,
    isDefaultPassword: true,
    updatedAt: new Date().toISOString(),
  };
}

export function saveAdminAccount(account: AdminAccount): void {
  try {
    localStorage.setItem(ADMIN_ACCOUNT_KEY, JSON.stringify(account));
  } catch {
    // ignore
  }
}

export function loadAdminSession(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export function saveAdminSession(active: boolean): void {
  try {
    if (active) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
    } else {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function compressImageFile(
  file: File,
  options: { maxDim?: number; quality?: number; preserveTransparency?: boolean } = {}
): Promise<{ dataUrl: string; sizeBytes: number; width: number; height: number }> {
  const { maxDim = 1280, quality = 0.78, preserveTransparency = false } = options;
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, atau WebP).'));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error('Ukuran file asli terlalu besar (maksimal 12 MB).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia di browser ini.'));
          return;
        }
        const mime =
          preserveTransparency && (file.type === 'image/png' || file.type === 'image/webp')
            ? 'image/png'
            : 'image/jpeg';
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL(mime, quality);
        const base64Len = dataUrl.split(',')[1]?.length ?? dataUrl.length;
        const sizeBytes = Math.round((base64Len * 3) / 4);
        resolve({ dataUrl, sizeBytes, width, height });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBackupJson(
  siteData: SiteData,
  ppdbSubmissions: PpdbSubmission[],
  contactMessages: ContactMessage[],
  includeInboxes: boolean
) {
  const payload: BackupPayload = {
    app: 'ma-bina-ul-muhajirin-cms',
    version: SITE_DATA_VERSION,
    exportedAt: new Date().toISOString(),
    siteData,
    ...(includeInboxes ? { ppdbSubmissions, contactMessages } : {}),
  };
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `backup-mabum-cms-${dateStamp}.json`,
    'application/json;charset=utf-8'
  );
}

export function downloadSiteSnapshotTs(siteData: SiteData) {
  const json = JSON.stringify(siteData, null, 2);
  const source = `// Dihasilkan otomatis oleh Panel Admin MA Bina Ul Muhajirin pada ${new Date().toLocaleString('id-ID')}
// Timpa isi src/data/cmsSnapshot.ts atau impor ke defaultSiteData.ts untuk publikasi permanen.
import type { SiteData } from '../types';

export const PUBLISHED_SITE_DATA: SiteData = ${json};
`;
  triggerDownload(source, 'cmsSnapshot.ts', 'text/typescript;charset=utf-8');
}

export function downloadSchoolDataTs(siteData: SiteData) {
  const si = siteData.siteInfo;
  const schoolInfoObj = {
    shortName: si.shortName,
    officialName: si.officialName,
    registryName: si.registryName,
    foundation: si.foundation,
    orientation: si.orientation,
    motto: si.motto,
    bismillah: si.bismillah,
    npsn: si.npsn,
    nsm: si.nsm,
    accreditation: si.accreditation,
    accreditationNote: si.accreditationNote,
    status: si.status,
    principal: si.principal,
    addressShort: si.addressShort,
    addressFull: si.addressFull,
    postalCode: si.postalCode,
    phoneDisplay: si.phoneDisplay,
    whatsappNumber: si.whatsappNumber,
    email: si.email,
    websiteRef: si.websiteRef,
    mapsEmbedUrl: si.mapsEmbedUrl,
    mapsOpenUrl: si.mapsOpenUrl,
    serviceHours: si.serviceHours,
  };

  const ts = `// Dihasilkan oleh Panel Admin MA Bina Ul Muhajirin pada ${new Date().toLocaleString('id-ID')}
import type {
  ExtracurricularItem,
  FacilityItem,
  FaqItem,
  FoundationUnit,
  GalleryItem,
  ManagementUnit,
  NewsItem,
  ProgramItem,
} from '../types';

export const SCHOOL_INFO = ${JSON.stringify(schoolInfoObj, null, 2)};

export const VISION_TEXT = ${JSON.stringify(siteData.visionText)};

export const MISSION_ITEMS = ${JSON.stringify(siteData.missionItems, null, 2)};

export const IDENTITY_ROWS = ${JSON.stringify(siteData.identityRows, null, 2)};

export const PROGRAMS: ProgramItem[] = ${JSON.stringify(siteData.programs, null, 2)};

export const EXTRACURRICULARS: ExtracurricularItem[] = ${JSON.stringify(siteData.extracurriculars, null, 2)};

export const FACILITIES: FacilityItem[] = ${JSON.stringify(siteData.facilities, null, 2)};

export const FOUNDATION_UNITS: FoundationUnit[] = ${JSON.stringify(siteData.foundationUnits, null, 2)};

export const MANAGEMENT_UNITS: ManagementUnit[] = ${JSON.stringify(siteData.managementUnits, null, 2)};

export const NEWS_ITEMS: NewsItem[] = ${JSON.stringify(siteData.newsItems, null, 2)};

export const GALLERY_ITEMS: GalleryItem[] = ${JSON.stringify(siteData.galleryItems, null, 2)};

export const PPDB_STEPS = ${JSON.stringify(siteData.ppdbSteps, null, 2)};

export const PPDB_REQUIREMENTS = ${JSON.stringify(siteData.ppdbRequirements, null, 2)};

export const PPDB_FAQS: FaqItem[] = ${JSON.stringify(siteData.ppdbFaqs, null, 2)};
`;
  triggerDownload(ts, 'schoolData.ts', 'text/typescript;charset=utf-8');
}

export function downloadPpdbCsv(submissions: PpdbSubmission[]) {
  const headers = [
    'No. Registrasi',
    'Sumber',
    'Status',
    'Waktu Daftar',
    'Nama Lengkap',
    'NISN',
    'Jenis Kelamin',
    'Tempat Lahir',
    'Tanggal Lahir',
    'Asal Sekolah',
    'Tahun Lulus',
    'Pilihan Program',
    'Status Tinggal',
    'Nama Orang Tua/Wali',
    'No. WhatsApp',
    'Alamat',
    'Catatan Pendaftar',
    'Catatan Panitia',
  ];
  const escape = (v: string | undefined) => {
    const s = String(v ?? '').replace(/\r?\n/g, ' ');
    if (s.includes('"') || s.includes(',') || s.includes(';')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const rows = submissions.map((s) =>
    [
      s.regNumber,
      s.source === 'manual' ? 'Input Manual' : 'Website Online',
      s.status ?? 'Menunggu',
      s.submittedAt,
      s.fullName,
      s.nisn ? `'${s.nisn}` : '',
      s.gender,
      s.birthPlace,
      s.birthDate,
      s.originSchool,
      s.graduationYear,
      s.programTrack,
      s.boardingChoice,
      s.parentName,
      s.phone ? `'${s.phone}` : '',
      s.address,
      s.notes,
      s.adminNote ?? '',
    ]
      .map(escape)
      .join(',')
  );
  // Prepend UTF-8 BOM for clean Excel compatibility in Indonesian Windows environments
  const csv = '\uFEFF' + [headers.map(escape).join(','), ...rows].join('\r\n');
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerDownload(csv, `data-pendaftar-ppdb-mabum-${dateStamp}.csv`, 'text/csv;charset=utf-8');
}

export function createUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function moveArrayItem<T>(arr: T[], index: number, direction: 'up' | 'down'): T[] {
  const target = direction === 'up' ? index - 1 : index + 1;
  if (target < 0 || target >= arr.length) return arr;
  const next = [...arr];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}
