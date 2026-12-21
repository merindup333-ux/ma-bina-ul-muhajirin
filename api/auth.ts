import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema, getSql, isDatabaseConfigured } from './_lib/db.js';
import {
  clearSessionCookie,
  createSessionToken,
  ensureDefaultAdmin,
  getSession,
  hashPasswordServer,
  parseJsonBody,
  requireAdmin,
  setSessionCookie,
  verifyPasswordServer,
} from './_lib/auth.js';

interface AdminUserRow {
  id: number;
  username: string;
  display_name: string;
  password_hash: string;
  is_default_password: boolean;
  updated_at: string;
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
    await ensureDefaultAdmin(sql);

    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-store');
      const session = getSession(req);
      const defaults = (await sql`
        SELECT username, display_name, is_default_password, updated_at
        FROM admin_users
        ORDER BY id ASC
        LIMIT 1
      `) as Pick<AdminUserRow, 'username' | 'display_name' | 'is_default_password' | 'updated_at'>[];

      if (!session) {
        return res.status(200).json({
          ok: true,
          authenticated: false,
          isDefaultPassword: Boolean(defaults[0]?.is_default_password ?? true),
        });
      }

      const rows = (await sql`
        SELECT id, username, display_name, is_default_password, updated_at
        FROM admin_users
        WHERE id = ${session.uid}
        LIMIT 1
      `) as Omit<AdminUserRow, 'password_hash'>[];

      const user = rows[0];
      if (!user) {
        clearSessionCookie(res);
        return res.status(200).json({ ok: true, authenticated: false, isDefaultPassword: false });
      }

      return res.status(200).json({
        ok: true,
        authenticated: true,
        user: {
          username: user.username,
          displayName: user.display_name,
          isDefaultPassword: Boolean(user.is_default_password),
          updatedAt: user.updated_at,
        },
      });
    }

    if (req.method === 'POST') {
      const body = parseJsonBody<{
        action?: 'login' | 'logout' | 'update';
        username?: string;
        password?: string;
        currentPassword?: string;
        newUsername?: string;
        newDisplayName?: string;
        newPassword?: string;
      }>(req);

      if (body.action === 'logout') {
        clearSessionCookie(res);
        return res.status(200).json({ ok: true });
      }

      if (body.action === 'login') {
        const username = String(body.username ?? '').trim().toLowerCase();
        const password = String(body.password ?? '');
        if (!username || !password) {
          return res.status(400).json({ ok: false, error: 'Username dan kata sandi wajib diisi.' });
        }

        const rows = (await sql`
          SELECT id, username, display_name, password_hash, is_default_password, updated_at
          FROM admin_users
          WHERE LOWER(username) = ${username}
          LIMIT 1
        `) as AdminUserRow[];

        const user = rows[0];
        if (!user || !verifyPasswordServer(password, user.password_hash)) {
          return res.status(401).json({ ok: false, error: 'Username atau kata sandi tidak sesuai.' });
        }

        const token = createSessionToken({ id: user.id, username: user.username });
        setSessionCookie(res, token);

        return res.status(200).json({
          ok: true,
          user: {
            username: user.username,
            displayName: user.display_name,
            isDefaultPassword: Boolean(user.is_default_password),
            updatedAt: user.updated_at,
          },
        });
      }

      if (body.action === 'update') {
        const session = await requireAdmin(req, res);
        if (!session) return;

        const rows = (await sql`
          SELECT id, username, display_name, password_hash, is_default_password, updated_at
          FROM admin_users
          WHERE id = ${session.uid}
          LIMIT 1
        `) as AdminUserRow[];
        const user = rows[0];
        if (!user) {
          return res.status(404).json({ ok: false, error: 'Akun admin tidak ditemukan.' });
        }

        const currentPassword = String(body.currentPassword ?? '');
        if (!verifyPasswordServer(currentPassword, user.password_hash)) {
          return res.status(401).json({ ok: false, error: 'Kata sandi saat ini tidak cocok.' });
        }

        const nextUsername = String(body.newUsername ?? user.username).trim();
        if (nextUsername.length < 3) {
          return res.status(400).json({ ok: false, error: 'Username minimal 3 karakter.' });
        }
        const nextDisplayName = String(body.newDisplayName ?? user.display_name).trim() || 'Administrator Madrasah';
        const newPassword = body.newPassword ? String(body.newPassword) : '';
        if (newPassword && newPassword.length < 6) {
          return res.status(400).json({ ok: false, error: 'Kata sandi baru minimal 6 karakter.' });
        }

        const nextHash = newPassword ? hashPasswordServer(newPassword) : user.password_hash;
        const nextIsDefault = newPassword ? false : Boolean(user.is_default_password);

        const updated = (await sql`
          UPDATE admin_users
          SET username = ${nextUsername},
              display_name = ${nextDisplayName},
              password_hash = ${nextHash},
              is_default_password = ${nextIsDefault},
              updated_at = NOW()
          WHERE id = ${user.id}
          RETURNING id, username, display_name, is_default_password, updated_at
        `) as Omit<AdminUserRow, 'password_hash'>[];

        const u = updated[0];
        const token = createSessionToken({ id: u.id, username: u.username });
        setSessionCookie(res, token);

        return res.status(200).json({
          ok: true,
          user: {
            username: u.username,
            displayName: u.display_name,
            isDefaultPassword: Boolean(u.is_default_password),
            updatedAt: u.updated_at,
          },
        });
      }

      return res.status(400).json({ ok: false, error: 'Aksi auth tidak dikenali.' });
    }

    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  } catch (err) {
    console.error('API /api/auth error:', err);
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan autentikasi server.',
    });
  }
}
