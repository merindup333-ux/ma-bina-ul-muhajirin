import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema, getSql, isDatabaseConfigured } from './_lib/db.js';
import { ensureSeedData } from './_lib/siteStore.js';
import { ensureDefaultAdmin } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  }

  if (!isDatabaseConfigured()) {
    return res.status(200).json({
      ok: true,
      databaseConfigured: false,
      tablesReady: false,
      message: 'DATABASE_URL belum dihubungkan. Tambahkan database Neon melalui Vercel Storage/Integrations.',
    });
  }

  try {
    const sql = getSql();
    await ensureSchema(sql);
    await ensureSeedData(sql);
    await ensureDefaultAdmin(sql);

    const rows = (await sql`
      SELECT
        (SELECT COUNT(*)::int FROM site_content) AS site_content_keys,
        (SELECT COUNT(*)::int FROM programs) AS programs,
        (SELECT COUNT(*)::int FROM extracurriculars) AS extracurriculars,
        (SELECT COUNT(*)::int FROM facilities) AS facilities,
        (SELECT COUNT(*)::int FROM news_items) AS news_items,
        (SELECT COUNT(*)::int FROM gallery_items) AS gallery_items,
        (SELECT COUNT(*)::int FROM ppdb_submissions) AS ppdb_submissions,
        (SELECT COUNT(*)::int FROM contact_messages) AS contact_messages,
        (SELECT COUNT(*)::int FROM admin_users) AS admin_users,
        (SELECT COUNT(*)::int FROM visitor_events) AS visitor_events
    `) as Record<string, number>[];

    return res.status(200).json({
      ok: true,
      databaseConfigured: true,
      tablesReady: true,
      provider: 'neon-postgres',
      counts: rows[0] ?? {},
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      databaseConfigured: true,
      tablesReady: false,
      error: err instanceof Error ? err.message : 'Gagal terhubung ke database Neon.',
    });
  }
}
