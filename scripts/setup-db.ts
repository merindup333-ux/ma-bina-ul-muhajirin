import 'dotenv/config';
import dotenv from 'dotenv';
import { ensureSchema, getSql } from '../api/_lib/db';
import { ensureDefaultAdmin } from '../api/_lib/auth';
import { ensureSeedData } from '../api/_lib/siteStore';

// Load .env.local explicitly if present (dotenv/config only reads .env)
dotenv.config({ path: '.env.local', override: true });

async function main() {
  console.log('Menghubungkan ke Neon Postgres...');
  const sql = getSql();

  console.log('Membuat tabel schema (idempoten)...');
  await ensureSchema(sql);

  console.log('Mengisi data awal MA Bina Ul Muhajirin (jika tabel masih kosong)...');
  await ensureSeedData(sql);

  console.log('Menyiapkan akun admin default (jika belum ada)...');
  await ensureDefaultAdmin(sql);

  const stats = (await sql`
    SELECT
      (SELECT COUNT(*)::int FROM site_content) AS site_content_keys,
      (SELECT COUNT(*)::int FROM programs) AS programs,
      (SELECT COUNT(*)::int FROM extracurriculars) AS extracurriculars,
      (SELECT COUNT(*)::int FROM facilities) AS facilities,
      (SELECT COUNT(*)::int FROM news_items) AS news_items,
      (SELECT COUNT(*)::int FROM gallery_items) AS gallery_items,
      (SELECT COUNT(*)::int FROM ppdb_submissions) AS ppdb_submissions,
      (SELECT COUNT(*)::int FROM contact_messages) AS contact_messages,
      (SELECT COUNT(*)::int FROM admin_users) AS admin_users
  `) as Record<string, number>[];

  console.log('Database Neon siap digunakan! Ringkasan baris:');
  console.table(stats[0]);
}

main().catch((err) => {
  console.error('Gagal menyiapkan database Neon:', err instanceof Error ? err.message : err);
  process.exit(1);
});
