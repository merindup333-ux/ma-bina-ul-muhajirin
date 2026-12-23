import type {
  AnalyticsDeviceType,
  AnalyticsEventType,
  AnalyticsRange,
  AnalyticsReport,
  PublicRouteKey,
} from '../types';

const VISITOR_ID_KEY = 'mabum_anon_vid';
const SESSION_ID_KEY = 'mabum_anon_sid';
const LOCAL_EVENTS_KEY = 'mabum_local_analytics_v1';
const MAX_LOCAL_EVENTS = 500;
const WITA_TZ = 'Asia/Makassar';

interface LocalEventRecord {
  id: number;
  eventType: AnalyticsEventType;
  pageKey: string;
  path: string;
  visitorId: string;
  sessionId: string;
  deviceType: AnalyticsDeviceType;
  browser: string;
  referrerHost: string;
  metaLabel: string;
  createdAt: string;
}

function randomId(prefix: string): string {
  try {
    if (window.crypto?.randomUUID) {
      return `${prefix}_${window.crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
    }
  } catch {
    // fallback below
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getAnonymousIds(): { visitorId: string; sessionId: string } {
  let visitorId = '';
  let sessionId = '';
  try {
    visitorId = localStorage.getItem(VISITOR_ID_KEY) ?? '';
    if (!visitorId) {
      visitorId = randomId('v');
      localStorage.setItem(VISITOR_ID_KEY, visitorId);
    }
  } catch {
    visitorId = randomId('v');
  }
  try {
    sessionId = sessionStorage.getItem(SESSION_ID_KEY) ?? '';
    if (!sessionId) {
      sessionId = randomId('s');
      sessionStorage.setItem(SESSION_ID_KEY, sessionId);
    }
  } catch {
    sessionId = randomId('s');
  }
  return { visitorId, sessionId };
}

function detectDeviceType(): AnalyticsDeviceType {
  const ua = navigator.userAgent || '';
  const width = window.innerWidth || 1280;
  if (/ipad|tablet|playbook|silk/i.test(ua) || (width >= 640 && width < 1024 && /android/i.test(ua))) {
    return 'tablet';
  }
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua) || width < 640) {
    return 'mobile';
  }
  return 'desktop';
}

function detectBrowser(): string {
  const ua = navigator.userAgent || '';
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Safari';
  return 'Lainnya';
}

function getCleanReferrerHost(): string {
  try {
    const ref = document.referrer;
    if (!ref) return 'Langsung';
    const refUrl = new URL(ref);
    if (refUrl.hostname === window.location.hostname) return 'Langsung';
    return refUrl.hostname.replace(/^www\./i, '').slice(0, 100) || 'Langsung';
  } catch {
    return 'Langsung';
  }
}

function saveLocalEvent(rec: Omit<LocalEventRecord, 'id'>) {
  try {
    const raw = localStorage.getItem(LOCAL_EVENTS_KEY);
    const list: LocalEventRecord[] = raw ? JSON.parse(raw) : [];
    const next: LocalEventRecord[] = [
      { ...rec, id: Date.now() + Math.floor(Math.random() * 100) },
      ...list,
    ].slice(0, MAX_LOCAL_EVENTS);
    localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

let lastTrackedKey = '';
let lastTrackedAt = 0;

export function trackAnalyticsEvent(params: {
  eventType: AnalyticsEventType;
  pageKey: PublicRouteKey;
  path?: string;
  metaLabel?: string;
}): void {
  if (typeof window === 'undefined') return;
  const path = params.path ?? window.location.pathname ?? '/';
  const metaLabel = (params.metaLabel ?? '').trim().slice(0, 140);

  // Deduplicate rapid duplicate events (e.g. React StrictMode double effect)
  const dedupKey = `${params.eventType}:${params.pageKey}:${metaLabel}`;
  const now = Date.now();
  if (dedupKey === lastTrackedKey && now - lastTrackedAt < 1500) {
    return;
  }
  lastTrackedKey = dedupKey;
  lastTrackedAt = now;

  const { visitorId, sessionId } = getAnonymousIds();
  const deviceType = detectDeviceType();
  const browser = detectBrowser();
  const referrerHost = getCleanReferrerHost();

  const payload = {
    eventType: params.eventType,
    pageKey: params.pageKey,
    path: path.slice(0, 160),
    visitorId,
    sessionId,
    deviceType,
    browser,
    referrerHost,
    metaLabel,
  };

  // Send asynchronously to Neon Postgres API (fallback to local buffer only if API unavailable)
  void fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  })
    .then((res) => {
      const ct = res.headers.get('content-type') ?? '';
      if (!res.ok || !ct.includes('application/json')) {
        saveLocalEvent({ ...payload, createdAt: new Date().toISOString() });
      }
    })
    .catch(() => {
      saveLocalEvent({ ...payload, createdAt: new Date().toISOString() });
    });
}

function getWitaDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: WITA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

function formatWitaShortLabel(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0));
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TZ,
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

export function buildLocalAnalyticsReport(range: AnalyticsRange): AnalyticsReport {
  let events: LocalEventRecord[] = [];
  try {
    const raw = localStorage.getItem(LOCAL_EVENTS_KEY);
    events = raw ? JSON.parse(raw) : [];
  } catch {
    events = [];
  }

  const todayWita = getWitaDateKey(new Date());
  const startTodayTs = new Date(`${todayWita}T00:00:00+08:00`).getTime();
  const days = range === '7d' ? 7 : range === '90d' ? 90 : range === 'all' ? 0 : 30;
  const cutoffTs = days > 0 ? startTodayTs - (days - 1) * 86400000 : 0;
  const onlineCutoff = Date.now() - 5 * 60 * 1000;

  const filtered = events.filter((e) => new Date(e.createdAt).getTime() >= cutoffTs);
  const pageviews = filtered.filter((e) => e.eventType === 'pageview');
  const uniqueVisitors = new Set(pageviews.map((e) => e.visitorId)).size;
  const totalSessions = new Set(pageviews.map((e) => e.sessionId)).size;

  const todayViews = events.filter(
    (e) => e.eventType === 'pageview' && new Date(e.createdAt).getTime() >= startTodayTs
  );
  const onlineNow = new Set(
    events.filter((e) => new Date(e.createdAt).getTime() >= onlineCutoff).map((e) => e.sessionId)
  ).size;

  const pageMap = new Map<string, { views: number; visitors: Set<string> }>();
  const deviceMap = new Map<string, Set<string>>();
  const browserMap = new Map<string, Set<string>>();
  const refMap = new Map<string, Set<string>>();
  const articleMap = new Map<string, number>();
  const dayMap = new Map<string, { pageviews: number; visitors: Set<string> }>();

  for (const e of filtered) {
    if (e.eventType === 'pageview') {
      const p = pageMap.get(e.pageKey) ?? { views: 0, visitors: new Set<string>() };
      p.views += 1;
      p.visitors.add(e.visitorId);
      pageMap.set(e.pageKey, p);

      const dev = deviceMap.get(e.deviceType) ?? new Set<string>();
      dev.add(e.sessionId);
      deviceMap.set(e.deviceType, dev);

      const br = browserMap.get(e.browser) ?? new Set<string>();
      br.add(e.sessionId);
      browserMap.set(e.browser, br);

      const rf = refMap.get(e.referrerHost) ?? new Set<string>();
      rf.add(e.sessionId);
      refMap.set(e.referrerHost, rf);

      const dk = getWitaDateKey(new Date(e.createdAt));
      const dItem = dayMap.get(dk) ?? { pageviews: 0, visitors: new Set<string>() };
      dItem.pageviews += 1;
      dItem.visitors.add(e.visitorId);
      dayMap.set(dk, dItem);
    } else if (e.eventType === 'article_read' && e.metaLabel) {
      articleMap.set(e.metaLabel, (articleMap.get(e.metaLabel) ?? 0) + 1);
    }
  }

  const chartDays = range === '7d' ? 7 : 30;
  const baseTodayUtc = new Date(`${todayWita}T12:00:00Z`).getTime();
  const daily: AnalyticsReport['daily'] = [];
  for (let i = chartDays - 1; i >= 0; i--) {
    const key = getWitaDateKey(new Date(baseTodayUtc - i * 86400000));
    const item = dayMap.get(key);
    daily.push({
      date: key,
      label: formatWitaShortLabel(key),
      pageviews: item?.pageviews ?? 0,
      visitors: item?.visitors.size ?? 0,
    });
  }

  return {
    range,
    source: 'local',
    generatedAt: new Date().toISOString(),
    summary: {
      totalPageviews: pageviews.length,
      uniqueVisitors,
      totalSessions,
      todayPageviews: todayViews.length,
      todayVisitors: new Set(todayViews.map((e) => e.visitorId)).size,
      onlineNow,
      pagesPerSession:
        totalSessions > 0 ? Math.round((pageviews.length / totalSessions) * 10) / 10 : 0,
      articleReads: filtered.filter((e) => e.eventType === 'article_read').length,
      waClicks: filtered.filter((e) => e.eventType === 'wa_click').length,
      ppdbSubmits: filtered.filter((e) => e.eventType === 'ppdb_submit').length,
    },
    daily,
    topPages: Array.from(pageMap.entries())
      .map(([pageKey, v]) => ({ pageKey, views: v.views, visitors: v.visitors.size }))
      .sort((a, b) => b.views - a.views),
    devices: Array.from(deviceMap.entries())
      .map(([deviceType, set]) => ({ deviceType, count: set.size }))
      .sort((a, b) => b.count - a.count),
    browsers: Array.from(browserMap.entries())
      .map(([browser, set]) => ({ browser, count: set.size }))
      .sort((a, b) => b.count - a.count),
    referrers: Array.from(refMap.entries())
      .map(([referrerHost, set]) => ({ referrerHost, count: set.size }))
      .sort((a, b) => b.count - a.count),
    topArticles: Array.from(articleMap.entries())
      .map(([title, reads]) => ({ title, reads }))
      .sort((a, b) => b.reads - a.reads)
      .slice(0, 6),
    recent: events.slice(0, 20).map((e) => ({
      id: e.id,
      eventType: e.eventType,
      pageKey: e.pageKey,
      path: e.path,
      deviceType: e.deviceType,
      browser: e.browser,
      referrerHost: e.referrerHost,
      metaLabel: e.metaLabel,
      createdAt: e.createdAt,
    })),
  };
}

export function clearLocalAnalytics() {
  try {
    localStorage.removeItem(LOCAL_EVENTS_KEY);
  } catch {
    // ignore
  }
}

export function downloadAnalyticsCsv(report: AnalyticsReport) {
  const escape = (v: string | number) => {
    const s = String(v).replace(/\r?\n/g, ' ');
    if (s.includes('"') || s.includes(',') || s.includes(';')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [
    ['Tanggal (WITA)', 'Tayangan Halaman', 'Pengunjung Unik'].map(escape).join(','),
    ...report.daily.map((d) => [d.date, d.pageviews, d.visitors].map(escape).join(',')),
    '',
    ['Halaman', 'Tayangan', 'Pengunjung Unik'].map(escape).join(','),
    ...report.topPages.map((p) => [p.pageKey, p.views, p.visitors].map(escape).join(',')),
    '',
    ['Sumber Kunjungan', 'Sesi'].map(escape).join(','),
    ...report.referrers.map((r) => [r.referrerHost, r.count].map(escape).join(',')),
    '',
    ['Perangkat', 'Sesi'].map(escape).join(','),
    ...report.devices.map((d) => [d.deviceType, d.count].map(escape).join(',')),
  ];
  const csv = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `analitik-pengunjung-mabum-${report.range}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
