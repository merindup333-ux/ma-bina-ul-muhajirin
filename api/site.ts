import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { SiteData } from '../src/types';
import { ensureSchema, getSql, isDatabaseConfigured } from './_lib/db.js';
import { parseJsonBody, requireAdmin } from './_lib/auth.js';
import { ensureSeedData, loadSiteDataFromDb, saveSiteDataToDb } from './_lib/siteStore.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      ok: false,
      code: 'DB_NOT_CONFIGURED',
      error: 'DATABASE_URL Neon belum dikonfigurasi pada environment server.',
    });
  }

  try {
    const sql = getSql();
    await ensureSchema(sql);
    await ensureSeedData(sql);

    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-store');
      const siteData = await loadSiteDataFromDb(sql);
      return res.status(200).json({ ok: true, source: 'neon', siteData });
    }

    if (req.method === 'PUT') {
      const session = await requireAdmin(req, res);
      if (!session) return;

      const body = parseJsonBody<{ siteData?: SiteData }>(req);
      if (!body?.siteData || typeof body.siteData !== 'object') {
        return res.status(400).json({ ok: false, error: 'Payload siteData tidak valid.' });
      }

      await saveSiteDataToDb(sql, body.siteData);
      return res.status(200).json({
        ok: true,
        source: 'neon',
        updatedAt: new Date().toISOString(),
      });
    }

    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  } catch (err) {
    console.error('API /api/site error:', err);
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan server database.',
    });
  }
}
