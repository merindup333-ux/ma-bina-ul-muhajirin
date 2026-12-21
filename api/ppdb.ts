import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { PpdbSource, PpdbStatus, PpdbSubmission } from '../src/types';
import { ensureSchema, getSql, isDatabaseConfigured } from './_lib/db.js';
import { parseJsonBody, requireAdmin } from './_lib/auth.js';

function mapRow(r: Record<string, unknown>): PpdbSubmission {
  const createdRaw = r.created_at;
  const createdAt =
    createdRaw instanceof Date
      ? createdRaw.toISOString()
      : typeof createdRaw === 'string'
      ? createdRaw
      : undefined;
  return {
    regNumber: String(r.reg_number),
    submittedAt: String(r.submitted_at),
    createdAt,
    source: (r.source as PpdbSource) === 'manual' ? 'manual' : 'website',
    fullName: String(r.full_name),
    nisn: String(r.nisn ?? ''),
    gender: (r.gender as PpdbSubmission['gender']) ?? 'Laki-laki',
    birthPlace: String(r.birth_place ?? ''),
    birthDate: String(r.birth_date ?? ''),
    originSchool: String(r.origin_school ?? ''),
    graduationYear: String(r.graduation_year ?? ''),
    programTrack: String(r.program_track ?? ''),
    boardingChoice: String(r.boarding_choice ?? ''),
    parentName: String(r.parent_name ?? ''),
    phone: String(r.phone ?? ''),
    address: String(r.address ?? ''),
    notes: String(r.notes ?? ''),
    status: (r.status as PpdbStatus) ?? 'Menunggu',
    adminNote: String(r.admin_note ?? ''),
  };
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

    if (req.method === 'GET') {
      const session = await requireAdmin(req, res);
      if (!session) return;
      res.setHeader('Cache-Control', 'no-store');
      const rows = (await sql`
        SELECT * FROM ppdb_submissions ORDER BY created_at DESC
      `) as Record<string, unknown>[];
      return res.status(200).json({ ok: true, items: rows.map(mapRow) });
    }

    if (req.method === 'POST') {
      const item = parseJsonBody<PpdbSubmission>(req);
      if (!item?.regNumber || !item?.fullName || !item?.originSchool) {
        return res.status(400).json({ ok: false, error: 'Data pendaftaran wajib belum lengkap.' });
      }
      const source: PpdbSource = item.source === 'manual' ? 'manual' : 'website';
      await sql`
        INSERT INTO ppdb_submissions (
          reg_number, submitted_at, full_name, nisn, gender, birth_place, birth_date,
          origin_school, graduation_year, program_track, boarding_choice, parent_name,
          phone, address, notes, status, admin_note, source
        ) VALUES (
          ${item.regNumber}, ${item.submittedAt}, ${item.fullName}, ${item.nisn ?? ''},
          ${item.gender}, ${item.birthPlace ?? ''}, ${item.birthDate ?? ''},
          ${item.originSchool}, ${item.graduationYear ?? ''}, ${item.programTrack ?? ''},
          ${item.boardingChoice ?? ''}, ${item.parentName ?? ''}, ${item.phone ?? ''},
          ${item.address ?? ''}, ${item.notes ?? ''}, ${item.status ?? 'Menunggu'},
          ${item.adminNote ?? ''}, ${source}
        )
        ON CONFLICT (reg_number) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          nisn = EXCLUDED.nisn,
          status = EXCLUDED.status,
          admin_note = EXCLUDED.admin_note,
          source = EXCLUDED.source
      `;
      return res.status(201).json({ ok: true, item: { ...item, source, createdAt: item.createdAt ?? new Date().toISOString() } });
    }

    if (req.method === 'PATCH') {
      const session = await requireAdmin(req, res);
      if (!session) return;
      const body = parseJsonBody<{ regNumber?: string; status?: PpdbStatus; adminNote?: string }>(req);
      if (!body?.regNumber) {
        return res.status(400).json({ ok: false, error: 'regNumber wajib disertakan.' });
      }
      await sql`
        UPDATE ppdb_submissions
        SET status = COALESCE(${body.status ?? null}, status),
            admin_note = COALESCE(${body.adminNote ?? null}, admin_note)
        WHERE reg_number = ${body.regNumber}
      `;
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const session = await requireAdmin(req, res);
      if (!session) return;
      const regNumber = typeof req.query.regNumber === 'string' ? req.query.regNumber : '';
      const clearAll = req.query.all === 'true';
      if (clearAll) {
        await sql`DELETE FROM ppdb_submissions`;
        return res.status(200).json({ ok: true });
      }
      if (!regNumber) {
        return res.status(400).json({ ok: false, error: 'regNumber wajib disertakan.' });
      }
      await sql`DELETE FROM ppdb_submissions WHERE reg_number = ${regNumber}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  } catch (err) {
    console.error('API /api/ppdb error:', err);
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan server PPDB.',
    });
  }
}
