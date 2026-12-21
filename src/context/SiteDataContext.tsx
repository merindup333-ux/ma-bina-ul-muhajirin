import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_SITE_DATA } from '../data/defaultSiteData';
import type {
  AdminAccount,
  BackupPayload,
  ContactMessage,
  PpdbSubmission,
  SiteData,
} from '../types';
import {
  cloneSiteData,
  getOrCreateAdminAccount,
  hashPassword,
  loadAdminSession,
  loadContactMessages,
  loadPpdbSubmissions,
  loadSiteData,
  mergeWithDefaults,
  PPDB_LAST_KEY,
  saveAdminAccount,
  saveAdminSession,
  saveContactMessages,
  savePpdbSubmissions,
  saveSiteData,
} from '../utils/storage';

interface SaveResult {
  ok: boolean;
  error?: string;
}

export type StorageMode = 'checking' | 'neon' | 'local';

interface SiteDataContextValue {
  data: SiteData;
  storageMode: StorageMode;
  syncError: string | null;
  clearSyncError: () => void;
  lastSavedAt: string | null;
  refreshFromServer: () => Promise<void>;
  refreshInboxes: () => Promise<number>;
  newPpdbAlerts: PpdbSubmission[];
  dismissNewPpdbAlerts: () => void;
  saveSiteChanges: (next: SiteData) => SaveResult;
  updateSiteData: (updater: (prev: SiteData) => SiteData) => SaveResult;
  resetContentToDefault: () => SaveResult;
  importBackupPayload: (payload: BackupPayload, includeInboxes: boolean) => SaveResult;

  ppdbSubmissions: PpdbSubmission[];
  addPpdbSubmission: (item: PpdbSubmission) => SaveResult;
  updatePpdbSubmission: (regNumber: string, patch: Partial<PpdbSubmission>) => SaveResult;
  deletePpdbSubmission: (regNumber: string) => SaveResult;
  clearAllPpdbSubmissions: () => SaveResult;

  contactMessages: ContactMessage[];
  addContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => SaveResult;
  toggleMessageRead: (id: string) => SaveResult;
  deleteContactMessage: (id: string) => SaveResult;

  isAdminAuthenticated: boolean;
  adminAccount: AdminAccount | null;
  loginAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  updateAdminCredentials: (params: {
    currentPassword: string;
    newUsername: string;
    newDisplayName: string;
    newPassword?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

async function safeJson<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get('content-type') ?? '';
  if (!ct.includes('application/json')) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(() => loadSiteData());
  const [ppdbSubmissions, setPpdbSubmissions] = useState<PpdbSubmission[]>(() =>
    loadPpdbSubmissions()
  );
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    loadContactMessages()
  );
  const [storageMode, setStorageMode] = useState<StorageMode>('checking');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    loadAdminSession()
  );
  const [adminAccount, setAdminAccount] = useState<AdminAccount | null>(null);
  const [newPpdbAlerts, setNewPpdbAlerts] = useState<PpdbSubmission[]>([]);

  const storageModeRef = useRef<StorageMode>('checking');
  const seenPpdbRefs = useRef<Set<string> | null>(null);
  useEffect(() => {
    storageModeRef.current = storageMode;
  }, [storageMode]);

  const markSaved = useCallback(() => {
    setLastSavedAt(
      new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  }, []);

  const loadAdminInboxesFromNeon = useCallback(async (detectNew = false): Promise<number> => {
    let addedCount = 0;
    try {
      const [ppdbRes, msgRes] = await Promise.all([
        fetch('/api/ppdb', { credentials: 'include', cache: 'no-store' }),
        fetch('/api/messages', { credentials: 'include', cache: 'no-store' }),
      ]);
      if (ppdbRes.ok) {
        const json = await safeJson<{ ok: boolean; items?: PpdbSubmission[] }>(ppdbRes);
        if (json?.ok && Array.isArray(json.items)) {
          if (detectNew && seenPpdbRefs.current) {
            const incoming = json.items.filter(
              (item) =>
                !seenPpdbRefs.current!.has(item.regNumber) &&
                (item.source ?? 'website') === 'website'
            );
            if (incoming.length > 0) {
              addedCount = incoming.length;
              setNewPpdbAlerts((prev) => {
                const existing = new Set(prev.map((x) => x.regNumber));
                const fresh = incoming.filter((x) => !existing.has(x.regNumber));
                return [...fresh, ...prev];
              });
            }
          }
          seenPpdbRefs.current = new Set(json.items.map((item) => item.regNumber));
          setPpdbSubmissions(json.items);
          savePpdbSubmissions(json.items);
        }
      }
      if (msgRes.ok) {
        const json = await safeJson<{ ok: boolean; items?: ContactMessage[] }>(msgRes);
        if (json?.ok && Array.isArray(json.items)) {
          setContactMessages(json.items);
          saveContactMessages(json.items);
        }
      }
    } catch {
      // ignore transient network failure
    }
    return addedCount;
  }, []);

  const refreshInboxes = useCallback(async (): Promise<number> => {
    if (storageModeRef.current === 'neon') {
      return loadAdminInboxesFromNeon(true);
    }
    const localItems = loadPpdbSubmissions();
    setPpdbSubmissions(localItems);
    setContactMessages(loadContactMessages());
    return 0;
  }, [loadAdminInboxesFromNeon]);

  const dismissNewPpdbAlerts = useCallback(() => {
    setNewPpdbAlerts([]);
  }, []);

  // Poll Neon Postgres every 20 seconds when admin is signed in to detect new website PPDB submissions
  useEffect(() => {
    if (!isAdminAuthenticated || storageMode !== 'neon') return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadAdminInboxesFromNeon(true);
      }
    }, 20000);
    return () => window.clearInterval(timer);
  }, [isAdminAuthenticated, storageMode, loadAdminInboxesFromNeon]);

  const refreshFromServer = useCallback(async () => {
    try {
      const res = await fetch('/api/site', { credentials: 'include', cache: 'no-store' });
      const json = await safeJson<{ ok: boolean; source?: string; siteData?: Partial<SiteData> }>(
        res
      );
      if (res.ok && json?.ok && json.source === 'neon' && json.siteData) {
        const merged = mergeWithDefaults(json.siteData);
        setData(merged);
        saveSiteData(merged);
        setStorageMode('neon');
        setSyncError(null);

        const authRes = await fetch('/api/auth', { credentials: 'include', cache: 'no-store' });
        const authJson = await safeJson<{
          ok: boolean;
          authenticated: boolean;
          isDefaultPassword?: boolean;
          user?: { username: string; displayName: string; isDefaultPassword: boolean; updatedAt: string };
        }>(authRes);

        if (authRes.ok && authJson?.ok) {
          if (authJson.authenticated && authJson.user) {
            setIsAdminAuthenticated(true);
            saveAdminSession(true);
            setAdminAccount({
              username: authJson.user.username,
              displayName: authJson.user.displayName,
              passwordHash: '',
              isDefaultPassword: authJson.user.isDefaultPassword,
              updatedAt: authJson.user.updatedAt,
            });
            await loadAdminInboxesFromNeon();
          } else {
            setIsAdminAuthenticated(false);
            saveAdminSession(false);
            setAdminAccount({
              username: 'admin',
              displayName: 'Administrator Madrasah',
              passwordHash: '',
              isDefaultPassword: Boolean(authJson.isDefaultPassword ?? true),
              updatedAt: '',
            });
          }
        }
        return;
      }
    } catch {
      // Fallback to localStorage mode below
    }

    setStorageMode('local');
    const localAcc = await getOrCreateAdminAccount();
    setAdminAccount(localAcc);
  }, [loadAdminInboxesFromNeon]);

  useEffect(() => {
    void refreshFromServer();
  }, [refreshFromServer]);

  // Keep document title synced with site identity
  useEffect(() => {
    const cleanMotto = data.siteInfo.motto.replace(/\.$/, '');
    document.title = `${data.siteInfo.shortName} — ${cleanMotto}`;
  }, [data.siteInfo.shortName, data.siteInfo.motto]);

  const persistSiteToNeon = useCallback((next: SiteData) => {
    if (storageModeRef.current !== 'neon') return;
    void fetch('/api/site', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ siteData: next }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const json = await safeJson<{ error?: string }>(res);
          setSyncError(json?.error ?? 'Gagal menyimpan perubahan ke database Neon.');
        } else {
          setSyncError(null);
          markSaved();
        }
      })
      .catch(() => {
        setSyncError('Koneksi ke server database Neon terputus saat menyimpan.');
      });
  }, [markSaved]);

  const saveSiteChanges = useCallback(
    (next: SiteData): SaveResult => {
      const result = saveSiteData(next);
      if (result.ok) {
        setData(next);
        markSaved();
        persistSiteToNeon(next);
      }
      return result;
    },
    [markSaved, persistSiteToNeon]
  );

  const updateSiteData = useCallback(
    (updater: (prev: SiteData) => SiteData): SaveResult => {
      let result: SaveResult = { ok: true };
      setData((prev) => {
        const next = updater(prev);
        result = saveSiteData(next);
        if (result.ok) {
          markSaved();
          persistSiteToNeon(next);
          return next;
        }
        return prev;
      });
      return result;
    },
    [markSaved, persistSiteToNeon]
  );

  const resetContentToDefault = useCallback((): SaveResult => {
    const fresh = cloneSiteData(DEFAULT_SITE_DATA);
    const result = saveSiteData(fresh);
    if (result.ok) {
      setData(fresh);
      markSaved();
      persistSiteToNeon(fresh);
    }
    return result;
  }, [markSaved, persistSiteToNeon]);

  const importBackupPayload = useCallback(
    (payload: BackupPayload, includeInboxes: boolean): SaveResult => {
      const merged = mergeWithDefaults(payload.siteData);
      const res = saveSiteData(merged);
      if (!res.ok) return res;
      setData(merged);
      persistSiteToNeon(merged);

      if (includeInboxes) {
        if (Array.isArray(payload.ppdbSubmissions)) {
          const pRes = savePpdbSubmissions(payload.ppdbSubmissions);
          if (pRes.ok) {
            setPpdbSubmissions(payload.ppdbSubmissions);
            if (storageModeRef.current === 'neon') {
              for (const item of payload.ppdbSubmissions) {
                void fetch('/api/ppdb', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify(item),
                });
              }
            }
          }
        }
        if (Array.isArray(payload.contactMessages)) {
          const cRes = saveContactMessages(payload.contactMessages);
          if (cRes.ok) {
            setContactMessages(payload.contactMessages);
            if (storageModeRef.current === 'neon') {
              for (const msg of payload.contactMessages) {
                void fetch('/api/messages', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify(msg),
                });
              }
            }
          }
        }
      }
      markSaved();
      return { ok: true };
    },
    [markSaved, persistSiteToNeon]
  );

  const addPpdbSubmission = useCallback((item: PpdbSubmission): SaveResult => {
    const normalized: PpdbSubmission = {
      ...item,
      status: item.status ?? 'Menunggu',
      adminNote: item.adminNote ?? '',
    };
    let result: SaveResult = { ok: true };
    setPpdbSubmissions((prev) => {
      const next = [normalized, ...prev];
      result = savePpdbSubmissions(next);
      return result.ok ? next : prev;
    });
    if (storageModeRef.current === 'neon') {
      void fetch('/api/ppdb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(normalized),
      }).catch(() => {
        setSyncError('Gagal mengirim data pendaftar PPDB ke Neon Postgres.');
      });
    }
    return result;
  }, []);

  const updatePpdbSubmission = useCallback(
    (regNumber: string, patch: Partial<PpdbSubmission>): SaveResult => {
      let result: SaveResult = { ok: true };
      setPpdbSubmissions((prev) => {
        const next = prev.map((row) =>
          row.regNumber === regNumber ? { ...row, ...patch } : row
        );
        result = savePpdbSubmissions(next);
        return result.ok ? next : prev;
      });
      if (storageModeRef.current === 'neon') {
        void fetch('/api/ppdb', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ regNumber, status: patch.status, adminNote: patch.adminNote }),
        }).catch(() => {
          setSyncError('Gagal memperbarui status pendaftar di Neon Postgres.');
        });
      }
      return result;
    },
    []
  );

  const deletePpdbSubmission = useCallback((regNumber: string): SaveResult => {
    let result: SaveResult = { ok: true };
    setPpdbSubmissions((prev) => {
      const next = prev.filter((row) => row.regNumber !== regNumber);
      result = savePpdbSubmissions(next);
      if (result.ok) {
        try {
          const lastRaw = localStorage.getItem(PPDB_LAST_KEY);
          if (lastRaw) {
            const parsed = JSON.parse(lastRaw) as PpdbSubmission;
            if (parsed?.regNumber === regNumber) localStorage.removeItem(PPDB_LAST_KEY);
          }
        } catch {
          // ignore
        }
      }
      return result.ok ? next : prev;
    });
    if (storageModeRef.current === 'neon') {
      void fetch(`/api/ppdb?regNumber=${encodeURIComponent(regNumber)}`, {
        method: 'DELETE',
        credentials: 'include',
      }).catch(() => {
        setSyncError('Gagal menghapus data pendaftar di Neon Postgres.');
      });
    }
    return result;
  }, []);

  const clearAllPpdbSubmissions = useCallback((): SaveResult => {
    const result = savePpdbSubmissions([]);
    if (result.ok) {
      setPpdbSubmissions([]);
      try {
        localStorage.removeItem(PPDB_LAST_KEY);
      } catch {
        // ignore
      }
      if (storageModeRef.current === 'neon') {
        void fetch('/api/ppdb?all=true', { method: 'DELETE', credentials: 'include' });
      }
    }
    return result;
  }, []);

  const addContactMessage = useCallback(
    (msg: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>): SaveResult => {
      const newMsg: ContactMessage = {
        ...msg,
        id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: new Date().toLocaleString('id-ID', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        read: false,
      };
      let result: SaveResult = { ok: true };
      setContactMessages((prev) => {
        const next = [newMsg, ...prev];
        result = saveContactMessages(next);
        return result.ok ? next : prev;
      });
      if (storageModeRef.current === 'neon') {
        void fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(newMsg),
        }).catch(() => {
          setSyncError('Gagal menyimpan pesan ke Neon Postgres.');
        });
      }
      return result;
    },
    []
  );

  const toggleMessageRead = useCallback((id: string): SaveResult => {
    let result: SaveResult = { ok: true };
    let targetRead = false;
    setContactMessages((prev) => {
      const next = prev.map((m) => {
        if (m.id === id) {
          targetRead = !m.read;
          return { ...m, read: targetRead };
        }
        return m;
      });
      result = saveContactMessages(next);
      return result.ok ? next : prev;
    });
    if (storageModeRef.current === 'neon') {
      void fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id, read: targetRead }),
      });
    }
    return result;
  }, []);

  const deleteContactMessage = useCallback((id: string): SaveResult => {
    let result: SaveResult = { ok: true };
    setContactMessages((prev) => {
      const next = prev.filter((m) => m.id !== id);
      result = saveContactMessages(next);
      return result.ok ? next : prev;
    });
    if (storageModeRef.current === 'neon') {
      void fetch(`/api/messages?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    }
    return result;
  }, []);

  const loginAdmin = useCallback(
    async (username: string, password: string) => {
      if (storageModeRef.current === 'neon') {
        try {
          const res = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ action: 'login', username, password }),
          });
          const json = await safeJson<{
            ok: boolean;
            error?: string;
            user?: {
              username: string;
              displayName: string;
              isDefaultPassword: boolean;
              updatedAt: string;
            };
          }>(res);
          if (!res.ok || !json?.ok || !json.user) {
            return { ok: false, error: json?.error ?? 'Username atau kata sandi tidak sesuai.' };
          }
          saveAdminSession(true);
          setIsAdminAuthenticated(true);
          setAdminAccount({
            username: json.user.username,
            displayName: json.user.displayName,
            passwordHash: '',
            isDefaultPassword: json.user.isDefaultPassword,
            updatedAt: json.user.updatedAt,
          });
          await loadAdminInboxesFromNeon();
          return { ok: true };
        } catch {
          return { ok: false, error: 'Gagal menghubungi server autentikasi Neon.' };
        }
      }

      const account = adminAccount ?? (await getOrCreateAdminAccount());
      const inputHash = await hashPassword(password);
      if (
        username.trim().toLowerCase() === account.username.trim().toLowerCase() &&
        inputHash === account.passwordHash
      ) {
        saveAdminSession(true);
        setIsAdminAuthenticated(true);
        setAdminAccount(account);
        return { ok: true };
      }
      return { ok: false, error: 'Username atau kata sandi tidak sesuai.' };
    },
    [adminAccount, loadAdminInboxesFromNeon]
  );

  const logoutAdmin = useCallback(() => {
    saveAdminSession(false);
    setIsAdminAuthenticated(false);
    if (storageModeRef.current === 'neon') {
      void fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'logout' }),
      });
    }
  }, []);

  const updateAdminCredentials = useCallback(
    async (params: {
      currentPassword: string;
      newUsername: string;
      newDisplayName: string;
      newPassword?: string;
    }) => {
      if (storageModeRef.current === 'neon') {
        try {
          const res = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ action: 'update', ...params }),
          });
          const json = await safeJson<{
            ok: boolean;
            error?: string;
            user?: {
              username: string;
              displayName: string;
              isDefaultPassword: boolean;
              updatedAt: string;
            };
          }>(res);
          if (!res.ok || !json?.ok || !json.user) {
            return { ok: false, error: json?.error ?? 'Gagal memperbarui akun admin.' };
          }
          setAdminAccount({
            username: json.user.username,
            displayName: json.user.displayName,
            passwordHash: '',
            isDefaultPassword: json.user.isDefaultPassword,
            updatedAt: json.user.updatedAt,
          });
          return { ok: true };
        } catch {
          return { ok: false, error: 'Gagal menghubungi server database Neon.' };
        }
      }

      const account = adminAccount ?? (await getOrCreateAdminAccount());
      const currentHash = await hashPassword(params.currentPassword);
      if (currentHash !== account.passwordHash) {
        return { ok: false, error: 'Kata sandi saat ini tidak cocok.' };
      }
      const nextUsername = params.newUsername.trim();
      if (nextUsername.length < 3) {
        return { ok: false, error: 'Username minimal 3 karakter.' };
      }
      if (params.newPassword && params.newPassword.length < 6) {
        return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
      }
      const nextHash = params.newPassword
        ? await hashPassword(params.newPassword)
        : account.passwordHash;
      const updated: AdminAccount = {
        username: nextUsername,
        displayName: params.newDisplayName.trim() || 'Administrator Madrasah',
        passwordHash: nextHash,
        isDefaultPassword: params.newPassword ? false : account.isDefaultPassword,
        updatedAt: new Date().toISOString(),
      };
      saveAdminAccount(updated);
      setAdminAccount(updated);
      return { ok: true };
    },
    [adminAccount]
  );

  const clearSyncError = useCallback(() => setSyncError(null), []);

  const value = useMemo<SiteDataContextValue>(
    () => ({
      data,
      storageMode,
      syncError,
      clearSyncError,
      lastSavedAt,
      refreshFromServer,
      refreshInboxes,
      newPpdbAlerts,
      dismissNewPpdbAlerts,
      saveSiteChanges,
      updateSiteData,
      resetContentToDefault,
      importBackupPayload,
      ppdbSubmissions,
      addPpdbSubmission,
      updatePpdbSubmission,
      deletePpdbSubmission,
      clearAllPpdbSubmissions,
      contactMessages,
      addContactMessage,
      toggleMessageRead,
      deleteContactMessage,
      isAdminAuthenticated,
      adminAccount,
      loginAdmin,
      logoutAdmin,
      updateAdminCredentials,
    }),
    [
      data,
      storageMode,
      syncError,
      clearSyncError,
      lastSavedAt,
      refreshFromServer,
      refreshInboxes,
      newPpdbAlerts,
      dismissNewPpdbAlerts,
      saveSiteChanges,
      updateSiteData,
      resetContentToDefault,
      importBackupPayload,
      ppdbSubmissions,
      addPpdbSubmission,
      updatePpdbSubmission,
      deletePpdbSubmission,
      clearAllPpdbSubmissions,
      contactMessages,
      addContactMessage,
      toggleMessageRead,
      deleteContactMessage,
      isAdminAuthenticated,
      adminAccount,
      loginAdmin,
      logoutAdmin,
      updateAdminCredentials,
    ]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData harus digunakan di dalam SiteDataProvider.');
  return ctx;
}
