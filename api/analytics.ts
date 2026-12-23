import type { VercelRequest, VercelResponse } from '@vercel/node';
import type {
  AnalyticsDeviceType,
  AnalyticsEventType,
  AnalyticsRange,
  AnalyticsReport,
} from '../src/types';
import { ensureSchema, getSql, isDatabaseConfigured } from './_lib/db.js';
import { parseJsonBody, requireAdmin } from './_lib/auth.js';

const VALID_EVENTS: AnalyticsEventType[] = ['pageview', 'article_read', 'wa_click', 'ppdb_submit'];
const VALID_PAGES = new Set(['beranda', 'profil', 'akademik', 'berita', 'galeri', 'ppdb', 'kontak']);
const VALID_DEVICES = new Set<AnalyticsDeviceType>(['mobile', 'tablet', 'desktop']);
const VALID_RANGES: AnalyticsRange[] = ['7d', '30d', '90d', 'all'];
const WITA_TZ = 'Asia/Makassar';

const BOT_PATTERN =
  /(bot|crawler|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|preview|headlesschrome|lighthouse|pingdom|uptimerobot|curl|wget|python-requests|vercel-screenshot)/i;

function clip(val: unknown, max: number, fallback = ''): string {
  const s = typeof val === 'string' ? val.trim() : '';
  return (s || fallback).slice(0, max);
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

function getRangeCutoff(range: AnalyticsRange): Date | null {
  if (range === 'all') return null;
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  // Start of (today - (days - 1)) in WITA (+08:00)
  const todayWita = getWitaDateKey(new Date());
  const startTodayUtc = new Date(`${todayWita}T00:00:00+08:00`).getTime();
  return new Date(startTodayUtc - (days - 1) * 86400000);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      ok: false,
      code: 'DB_NOT_CONFIGURED',
      error: 'DATABASE_URL Neon belum dikonfigurasi.',
    });
  }

  try {
    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'POST') {
      const ua = String(req.headers['user-agent'] ?? '');
      if (ua && BOT_PATTERN.test(ua)) {
        return res.status(200).json({ ok: true, skipped: 'bot' });
      }

      const body = parseJsonBody<{
        eventType?: string;
        pageKey?: string;
        path?: string;
        visitorId?: string;
        sessionId?: string;
        deviceType?: string;
        browser?: string;
        referrerHost?: string;
        metaLabel?: string;
      }>(req);

      const eventType = VALID_EVENTS.includes(body.eventType as AnalyticsEventType)
        ? (body.eventType as AnalyticsEventType)
        : 'pageview';
      const pageKey = VALID_PAGES.has(String(body.pageKey ?? '').toLowerCase())
        ? String(body.pageKey).toLowerCase()
        : 'beranda';
      const visitorId = clip(body.visitorId, 64);
      const sessionId = clip(body.sessionId, 64);

      if (!visitorId || !sessionId) {
        return res.status(400).json({ ok: false, error: 'ID anonim tidak lengkap.' });
      }

      const deviceType: AnalyticsDeviceType = VALID_DEVICES.has(
        body.deviceType as AnalyticsDeviceType
      )
        ? (body.deviceType as AnalyticsDeviceType)
        : 'desktop';
      const browser = clip(body.browser, 32, 'Lainnya');
      const path = clip(body.path, 160, '/');
      const referrerHost = clip(body.referrerHost, 100, 'Langsung');
      const metaLabel = clip(body.metaLabel, 140, '');

      await sql`
        INSERT INTO visitor_events (
          event_type, page_key, path, visitor_id, session_id,
          device_type, browser, referrer_host, meta_label
        ) VALUES (
          ${eventType}, ${pageKey}, ${path}, ${visitorId}, ${sessionId},
          ${deviceType}, ${browser}, ${referrerHost}, ${metaLabel}
        )
      `;

      return res.status(201).json({ ok: true });
    }

    if (req.method === 'GET') {
      const session = await requireAdmin(req, res);
      if (!session) return;
      res.setHeader('Cache-Control', 'no-store');

      const rawRange = typeof req.query.range === 'string' ? req.query.range : '30d';
      const range: AnalyticsRange = VALID_RANGES.includes(rawRange as AnalyticsRange)
        ? (rawRange as AnalyticsRange)
        : '30d';

      const cutoff = getRangeCutoff(range);
      const cutoffIso = cutoff ? cutoff.toISOString() : '1970-01-01T00:00:00.000Z';
      const todayWita = getWitaDateKey(new Date());
      const startTodayIso = new Date(`${todayWita}T00:00:00+08:00`).toISOString();
      const onlineCutoffIso = new Date(Date.now() - 5 * 60 * 1000).toISOString();

      const [
        summaryRows,
        todayRows,
        onlineRows,
        dailyRows,
        pageRows,
        deviceRows,
        browserRows,
        referrerRows,
        articleRows,
        recentRows,
      ] = await Promise.all([
        sql`
          SELECT
            COUNT(*) FILTER (WHERE event_type = 'pageview')::int AS total_pageviews,
            COUNT(DISTINCT visitor_id) FILTER (WHERE event_type = 'pageview')::int AS unique_visitors,
            COUNT(DISTINCT session_id) FILTER (WHERE event_type = 'pageview')::int AS total_sessions,
            COUNT(*) FILTER (WHERE event_type = 'article_read')::int AS article_reads,
            COUNT(*) FILTER (WHERE event_type = 'wa_click')::int AS wa_clicks,
            COUNT(*) FILTER (WHERE event_type = 'ppdb_submit')::int AS ppdb_submits
          FROM visitor_events
          WHERE created_at >= ${cutoffIso}::timestamptz
        `,
        sql`
          SELECT
            COUNT(*) FILTER (WHERE event_type = 'pageview')::int AS today_pageviews,
            COUNT(DISTINCT visitor_id) FILTER (WHERE event_type = 'pageview')::int AS today_visitors
          FROM visitor_events
          WHERE created_at >= ${startTodayIso}::timestamptz
        `,
        sql`
          SELECT COUNT(DISTINCT session_id)::int AS online_now
          FROM visitor_events
          WHERE created_at >= ${onlineCutoffIso}::timestamptz
        `,
        sql`
          SELECT
            TO_CHAR(created_at AT TIME ZONE 'Asia/Makassar', 'YYYY-MM-DD') AS day_key,
            COUNT(*)::int AS pageviews,
            COUNT(DISTINCT visitor_id)::int AS visitors
          FROM visitor_events
          WHERE event_type = 'pageview' AND created_at >= ${cutoffIso}::timestamptz
          GROUP BY day_key
          ORDER BY day_key ASC
        `,
        sql`
          SELECT
            page_key,
            COUNT(*)::int AS views,
            COUNT(DISTINCT visitor_id)::int AS visitors
          FROM visitor_events
          WHERE event_type = 'pageview' AND created_at >= ${cutoffIso}::timestamptz
          GROUP BY page_key
          ORDER BY views DESC
          LIMIT 10
        `,
        sql`
          SELECT device_type, COUNT(DISTINCT session_id)::int AS cnt
          FROM visitor_events
          WHERE event_type = 'pageview' AND created_at >= ${cutoffIso}::timestamptz
          GROUP BY device_type
          ORDER BY cnt DESC
        `,
        sql`
          SELECT browser, COUNT(DISTINCT session_id)::int AS cnt
          FROM visitor_events
          WHERE event_type = 'pageview' AND created_at >= ${cutoffIso}::timestamptz
          GROUP BY browser
          ORDER BY cnt DESC
          LIMIT 6
        `,
        sql`
          SELECT referrer_host, COUNT(DISTINCT session_id)::int AS cnt
          FROM visitor_events
          WHERE event_type = 'pageview' AND created_at >= ${cutoffIso}::timestamptz
          GROUP BY referrer_host
          ORDER BY cnt DESC
          LIMIT 8
        `,
        sql`
          SELECT meta_label, COUNT(*)::int AS reads
          FROM visitor_events
          WHERE event_type = 'article_read' AND meta_label <> '' AND created_at >= ${cutoffIso}::timestamptz
          GROUP BY meta_label
          ORDER BY reads DESC
          LIMIT 6
        `,
        sql`
          SELECT id, event_type, page_key, path, device_type, browser, referrer_host, meta_label, created_at
          FROM visitor_events
          ORDER BY created_at DESC
          LIMIT 20
        `,
      ]);

      const s = (summaryRows as Record<string, number>[])[0] ?? {};
      const t = (todayRows as Record<string, number>[])[0] ?? {};
      const o = (onlineRows as Record<string, number>[])[0] ?? {};

      const totalPageviews = Number(s.total_pageviews ?? 0);
      const totalSessions = Number(s.total_sessions ?? 0);
      const pagesPerSession =
        totalSessions > 0 ? Math.round((totalPageviews / totalSessions) * 10) / 10 : 0;

      // Fill daily timeline cleanly (7d => 7 days, 30d/90d/all => last 14 or 30 days for crisp chart readability)
      const chartDays = range === '7d' ? 7 : range === '30d' ? 30 : 30;
      const dayMap = new Map<string, { pageviews: number; visitors: number }>();
      for (const r of dailyRows as { day_key: string; pageviews: number; visitors: number }[]) {
        dayMap.set(r.day_key, { pageviews: Number(r.pageviews), visitors: Number(r.visitors) });
      }
      const daily: AnalyticsReport['daily'] = [];
      const baseTodayUtc = new Date(`${todayWita}T12:00:00Z`).getTime();
      for (let i = chartDays - 1; i >= 0; i--) {
        const key = getWitaDateKey(new Date(baseTodayUtc - i * 86400000));
        const point = dayMap.get(key);
        daily.push({
          date: key,
          label: formatWitaShortLabel(key),
          pageviews: point?.pageviews ?? 0,
          visitors: point?.visitors ?? 0,
        });
      }

      const report: AnalyticsReport = {
        range,
        source: 'neon',
        generatedAt: new Date().toISOString(),
        summary: {
          totalPageviews,
          uniqueVisitors: Number(s.unique_visitors ?? 0),
          totalSessions,
          todayPageviews: Number(t.today_pageviews ?? 0),
          todayVisitors: Number(t.today_visitors ?? 0),
          onlineNow: Number(o.online_now ?? 0),
          pagesPerSession,
          articleReads: Number(s.article_reads ?? 0),
          waClicks: Number(s.wa_clicks ?? 0),
          ppdbSubmits: Number(s.ppdb_submits ?? 0),
        },
        daily,
        topPages: (pageRows as Record<string, unknown>[]).map((r) => ({
          pageKey: String(r.page_key),
          views: Number(r.views ?? 0),
          visitors: Number(r.visitors ?? 0),
        })),
        devices: (deviceRows as Record<string, unknown>[]).map((r) => ({
          deviceType: String(r.device_type),
          count: Number(r.cnt ?? 0),
        })),
        browsers: (browserRows as Record<string, unknown>[]).map((r) => ({
          browser: String(r.browser),
          count: Number(r.cnt ?? 0),
        })),
        referrers: (referrerRows as Record<string, unknown>[]).map((r) => ({
          referrerHost: String(r.referrer_host),
          count: Number(r.cnt ?? 0),
        })),
        topArticles: (articleRows as Record<string, unknown>[]).map((r) => ({
          title: String(r.meta_label),
          reads: Number(r.reads ?? 0),
        })),
        recent: (recentRows as Record<string, unknown>[]).map((r) => ({
          id: Number(r.id),
          eventType: r.event_type as AnalyticsEventType,
          pageKey: String(r.page_key),
          path: String(r.path ?? '/'),
          deviceType: r.device_type as AnalyticsDeviceType,
          browser: String(r.browser ?? 'Lainnya'),
          referrerHost: String(r.referrer_host ?? 'Langsung'),
          metaLabel: String(r.meta_label ?? ''),
          createdAt:
            r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
        })),
      };

      return res.status(200).json({ ok: true, report });
    }

    if (req.method === 'DELETE') {
      const session = await requireAdmin(req, res);
      if (!session) return;
      await sql`TRUNCATE TABLE visitor_events`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  } catch (err) {
    console.error('API /api/analytics error:', err);
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan server analitik.',
    });
  }
}
