import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { NeonSql } from './db';

const COOKIE_NAME = 'mabum_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  uid: number;
  username: string;
  exp: number;
}

function getAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  // Derive deterministic fallback from DATABASE_URL only if AUTH_SECRET wasn't set yet,
  // so deployments still work securely without crashing. Configure AUTH_SECRET in Vercel for best practice.
  const dbFallback = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? 'local-dev-secret';
  return crypto.createHash('sha256').update(`mabum_session_key::${dbFallback}`).digest('hex');
}

export function hashPasswordServer(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordServer(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  const expected = Buffer.from(hexHash, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function sign(data: string): string {
  return crypto.createHmac('sha256', getAuthSecret()).update(data).digest('base64url');
}

export function createSessionToken(user: { id: number; username: string }): string {
  const payload: SessionPayload = {
    uid: user.id,
    username: user.username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function parseSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(encoded);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload?.uid || !payload?.username || !payload?.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function readCookie(req: VercelRequest, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  const pairs = header.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) return decodeURIComponent(pair.slice(idx + 1).trim());
  }
  return undefined;
}

export function setSessionCookie(res: VercelResponse, token: string): void {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: VercelResponse): void {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function getSession(req: VercelRequest): SessionPayload | null {
  return parseSessionToken(readCookie(req, COOKIE_NAME));
}

export async function requireAdmin(
  req: VercelRequest,
  res: VercelResponse
): Promise<SessionPayload | null> {
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Sesi admin tidak valid atau telah berakhir. Silakan login ulang.' });
    return null;
  }
  return session;
}

export async function ensureDefaultAdmin(sql: NeonSql): Promise<void> {
  const rows = (await sql`SELECT COUNT(*)::int AS cnt FROM admin_users`) as { cnt: number }[];
  if ((rows[0]?.cnt ?? 0) > 0) return;

  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD?.trim() || 'mabum2026';
  const passwordHash = hashPasswordServer(initialPassword);
  const isDefault = !process.env.ADMIN_INITIAL_PASSWORD?.trim();

  await sql`
    INSERT INTO admin_users (username, display_name, password_hash, is_default_password)
    VALUES ('admin', 'Administrator Madrasah', ${passwordHash}, ${isDefault})
    ON CONFLICT (username) DO NOTHING
  `;
}

export function parseJsonBody<T>(req: VercelRequest): T {
  if (req.body && typeof req.body === 'object') return req.body as T;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as T;
  }
  return {} as T;
}
