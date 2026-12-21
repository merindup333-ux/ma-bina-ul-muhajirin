import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ContactMessage } from '../src/types';
import { ensureSchema, getSql, isDatabaseConfigured } from './_lib/db.js';
import { parseJsonBody, requireAdmin } from './_lib/auth.js';

function mapRow(r: Record<string, unknown>): ContactMessage {
  return {
    id: String(r.id),
    createdAt: String(r.created_at_label),
    name: String(r.name),
    contact: String(r.contact ?? ''),
    topic: String(r.topic ?? ''),
    message: String(r.message ?? ''),
    read: Boolean(r.is_read),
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
        SELECT * FROM contact_messages ORDER BY created_at DESC
      `) as Record<string, unknown>[];
      return res.status(200).json({ ok: true, items: rows.map(mapRow) });
    }

    if (req.method === 'POST') {
      const body = parseJsonBody<{
        id?: string;
        createdAt?: string;
        name?: string;
        contact?: string;
        topic?: string;
        message?: string;
      }>(req);
      if (!body?.name?.trim() || !body?.message?.trim()) {
        return res.status(400).json({ ok: false, error: 'Nama dan pesan wajib diisi.' });
      }
      const id = body.id || `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      const createdAtLabel =
        body.createdAt ||
        new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

      await sql`
        INSERT INTO contact_messages (id, created_at_label, name, contact, topic, message, is_read)
        VALUES (${id}, ${createdAtLabel}, ${body.name.trim()}, ${body.contact?.trim() ?? ''}, ${body.topic?.trim() ?? 'Informasi Umum'}, ${body.message.trim()}, FALSE)
      `;
      return res.status(201).json({
        ok: true,
        item: {
          id,
          createdAt: createdAtLabel,
          name: body.name.trim(),
          contact: body.contact?.trim() ?? '',
          topic: body.topic?.trim() ?? 'Informasi Umum',
          message: body.message.trim(),
          read: false,
        },
      });
    }

    if (req.method === 'PATCH') {
      const session = await requireAdmin(req, res);
      if (!session) return;
      const body = parseJsonBody<{ id?: string; read?: boolean }>(req);
      if (!body?.id || typeof body.read !== 'boolean') {
        return res.status(400).json({ ok: false, error: 'id dan status read wajib disertakan.' });
      }
      await sql`
        UPDATE contact_messages SET is_read = ${body.read} WHERE id = ${body.id}
      `;
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const session = await requireAdmin(req, res);
      if (!session) return;
      const id = typeof req.query.id === 'string' ? req.query.id : '';
      if (!id) {
        return res.status(400).json({ ok: false, error: 'id wajib disertakan.' });
      }
      await sql`DELETE FROM contact_messages WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  } catch (err) {
    console.error('API /api/messages error:', err);
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan server pesan.',
    });
  }
}
