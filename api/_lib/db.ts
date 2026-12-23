import { neon } from '@neondatabase/serverless';

export type NeonSql = ReturnType<typeof neon>;

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? '';
  return url.trim().length > 0 ? url.trim() : null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

let cachedSql: NeonSql | null = null;
let cachedUrl: string | null = null;

// Lazy initialization (safe at build time when DATABASE_URL is absent; never use Proxy wrappers)
export function getSql(): NeonSql {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error('DATABASE_URL belum dikonfigurasi.');
  }
  if (!cachedSql || cachedUrl !== url) {
    cachedSql = neon(url);
    cachedUrl = url;
  }
  return cachedSql;
}

export async function ensureSchema(sql: NeonSql): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS programs (
      id TEXT PRIMARY KEY,
      tag TEXT NOT NULL,
      title TEXT NOT NULL,
      short_desc TEXT NOT NULL DEFAULT '',
      full_desc TEXT NOT NULL DEFAULT '',
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      image TEXT NOT NULL DEFAULT '',
      schedule TEXT NOT NULL DEFAULT '',
      icon_name TEXT NOT NULL DEFAULT 'book',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS extracurriculars (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      badge TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      achievement TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS facilities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS news_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      date_label TEXT NOT NULL,
      read_time TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      content JSONB NOT NULL DEFAULT '[]'::jsonb,
      image TEXT NOT NULL DEFAULT '',
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      is_illustrative BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS gallery_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      tall BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ppdb_submissions (
      reg_number TEXT PRIMARY KEY,
      submitted_at TEXT NOT NULL,
      full_name TEXT NOT NULL,
      nisn TEXT NOT NULL DEFAULT '',
      gender TEXT NOT NULL,
      birth_place TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      origin_school TEXT NOT NULL,
      graduation_year TEXT NOT NULL,
      program_track TEXT NOT NULL,
      boarding_choice TEXT NOT NULL,
      parent_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Menunggu',
      admin_note TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'website',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`ALTER TABLE ppdb_submissions ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'website'`;

  await sql`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      created_at_label TEXT NOT NULL,
      name TEXT NOT NULL,
      contact TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL DEFAULT 'Administrator Madrasah',
      password_hash TEXT NOT NULL,
      is_default_password BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS visitor_events (
      id BIGSERIAL PRIMARY KEY,
      event_type TEXT NOT NULL DEFAULT 'pageview',
      page_key TEXT NOT NULL,
      path TEXT NOT NULL DEFAULT '/',
      visitor_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      device_type TEXT NOT NULL DEFAULT 'desktop',
      browser TEXT NOT NULL DEFAULT 'Lainnya',
      referrer_host TEXT NOT NULL DEFAULT 'Langsung',
      meta_label TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_news_sort ON news_items (sort_order, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_news_category ON news_items (category)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_gallery_sort ON gallery_items (sort_order, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_ppdb_created ON ppdb_submissions (created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_ppdb_status ON ppdb_submissions (status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_messages_created ON contact_messages (created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_analytics_created ON visitor_events (created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_analytics_event_created ON visitor_events (event_type, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_analytics_page_created ON visitor_events (page_key, created_at DESC)`;
}
