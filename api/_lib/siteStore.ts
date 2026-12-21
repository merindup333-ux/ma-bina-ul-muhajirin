import { DEFAULT_SITE_DATA, SITE_DATA_VERSION } from '../../src/data/defaultSiteData.js';
import type {
  ExtracurricularItem,
  FacilityItem,
  GalleryItem,
  NewsItem,
  ProgramItem,
  SiteData,
} from '../../src/types';
import type { NeonSql } from './db';

const CONTENT_KEYS = [
  'siteInfo',
  'broadcastConfig',
  'navItems',
  'sectionVisibility',
  'homeContent',
  'visionText',
  'missionItems',
  'profileContent',
  'identityRows',
  'foundationUnits',
  'managementUnits',
  'academicContent',
  'newsPageContent',
  'galleryPageContent',
  'ppdbConfig',
  'ppdbSteps',
  'ppdbRequirements',
  'ppdbFaqs',
  'contactConfig',
] as const;

export async function ensureSeedData(sql: NeonSql): Promise<void> {
  const rows = (await sql`SELECT COUNT(*)::int AS cnt FROM site_content`) as { cnt: number }[];
  if ((rows[0]?.cnt ?? 0) === 0) {
    for (const key of CONTENT_KEYS) {
      const value = DEFAULT_SITE_DATA[key];
      await sql`
        INSERT INTO site_content (key, value, updated_at)
        VALUES (${key}, ${JSON.stringify(value)}::jsonb, NOW())
        ON CONFLICT (key) DO NOTHING
      `;
    }
  }

  const progRows = (await sql`SELECT COUNT(*)::int AS cnt FROM programs`) as { cnt: number }[];
  if ((progRows[0]?.cnt ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_SITE_DATA.programs.length; i++) {
      const p = DEFAULT_SITE_DATA.programs[i];
      await sql`
        INSERT INTO programs (id, tag, title, short_desc, full_desc, highlights, image, schedule, icon_name, sort_order)
        VALUES (${p.id}, ${p.tag}, ${p.title}, ${p.shortDesc}, ${p.fullDesc}, ${JSON.stringify(p.highlights)}::jsonb, ${p.image}, ${p.schedule}, ${p.iconName}, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const ekskulRows = (await sql`SELECT COUNT(*)::int AS cnt FROM extracurriculars`) as {
    cnt: number;
  }[];
  if ((ekskulRows[0]?.cnt ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_SITE_DATA.extracurriculars.length; i++) {
      const e = DEFAULT_SITE_DATA.extracurriculars[i];
      await sql`
        INSERT INTO extracurriculars (id, name, category, badge, description, achievement, sort_order)
        VALUES (${e.id}, ${e.name}, ${e.category}, ${e.badge}, ${e.desc}, ${e.achievement ?? null}, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const facRows = (await sql`SELECT COUNT(*)::int AS cnt FROM facilities`) as { cnt: number }[];
  if ((facRows[0]?.cnt ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_SITE_DATA.facilities.length; i++) {
      const f = DEFAULT_SITE_DATA.facilities[i];
      await sql`
        INSERT INTO facilities (id, name, category, description, image, sort_order)
        VALUES (${f.id}, ${f.name}, ${f.category}, ${f.desc}, ${f.image}, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const newsRows = (await sql`SELECT COUNT(*)::int AS cnt FROM news_items`) as { cnt: number }[];
  if ((newsRows[0]?.cnt ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_SITE_DATA.newsItems.length; i++) {
      const n = DEFAULT_SITE_DATA.newsItems[i];
      await sql`
        INSERT INTO news_items (id, title, category, date_label, read_time, excerpt, content, image, featured, is_illustrative, sort_order)
        VALUES (${n.id}, ${n.title}, ${n.category}, ${n.date}, ${n.readTime}, ${n.excerpt}, ${JSON.stringify(n.content)}::jsonb, ${n.image}, ${Boolean(n.featured)}, ${Boolean(n.isIllustrative)}, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const galRows = (await sql`SELECT COUNT(*)::int AS cnt FROM gallery_items`) as { cnt: number }[];
  if ((galRows[0]?.cnt ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_SITE_DATA.galleryItems.length; i++) {
      const g = DEFAULT_SITE_DATA.galleryItems[i];
      await sql`
        INSERT INTO gallery_items (id, title, caption, category, image, tall, sort_order)
        VALUES (${g.id}, ${g.title}, ${g.caption}, ${g.category}, ${g.image}, ${Boolean(g.tall)}, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }
}

export async function loadSiteDataFromDb(sql: NeonSql): Promise<SiteData> {
  const [contentRows, progRows, ekskulRows, facRows, newsRows, galRows] = await Promise.all([
    sql`SELECT key, value FROM site_content`,
    sql`SELECT id, tag, title, short_desc, full_desc, highlights, image, schedule, icon_name FROM programs ORDER BY sort_order ASC, id ASC`,
    sql`SELECT id, name, category, badge, description, achievement FROM extracurriculars ORDER BY sort_order ASC, id ASC`,
    sql`SELECT id, name, category, description, image FROM facilities ORDER BY sort_order ASC, id ASC`,
    sql`SELECT id, title, category, date_label, read_time, excerpt, content, image, featured, is_illustrative FROM news_items ORDER BY sort_order ASC, created_at DESC`,
    sql`SELECT id, title, caption, category, image, tall FROM gallery_items ORDER BY sort_order ASC, created_at DESC`,
  ]);

  const kv: Record<string, unknown> = {};
  for (const row of contentRows as { key: string; value: unknown }[]) {
    kv[row.key] = row.value;
  }

  const d = DEFAULT_SITE_DATA;
  return {
    version: SITE_DATA_VERSION,
    siteInfo: {
      ...d.siteInfo,
      ...((kv.siteInfo as Partial<SiteData['siteInfo']>) ?? {}),
      socialLinks: {
        ...d.siteInfo.socialLinks,
        ...((kv.siteInfo as Partial<SiteData['siteInfo']>)?.socialLinks ?? {}),
      },
    },
    broadcastConfig: {
      ...d.broadcastConfig,
      ...((kv.broadcastConfig as Partial<SiteData['broadcastConfig']>) ?? {}),
    },
    navItems: Array.isArray(kv.navItems) ? (kv.navItems as SiteData['navItems']) : d.navItems,
    sectionVisibility: {
      ...d.sectionVisibility,
      ...((kv.sectionVisibility as Partial<SiteData['sectionVisibility']>) ?? {}),
    },
    homeContent: {
      ...d.homeContent,
      ...((kv.homeContent as Partial<SiteData['homeContent']>) ?? {}),
    },
    visionText: typeof kv.visionText === 'string' ? kv.visionText : d.visionText,
    missionItems: Array.isArray(kv.missionItems)
      ? (kv.missionItems as SiteData['missionItems'])
      : d.missionItems,
    profileContent: {
      ...d.profileContent,
      ...((kv.profileContent as Partial<SiteData['profileContent']>) ?? {}),
    },
    identityRows: Array.isArray(kv.identityRows)
      ? (kv.identityRows as SiteData['identityRows'])
      : d.identityRows,
    foundationUnits: Array.isArray(kv.foundationUnits)
      ? (kv.foundationUnits as SiteData['foundationUnits'])
      : d.foundationUnits,
    managementUnits: Array.isArray(kv.managementUnits)
      ? (kv.managementUnits as SiteData['managementUnits'])
      : d.managementUnits,
    academicContent: {
      ...d.academicContent,
      ...((kv.academicContent as Partial<SiteData['academicContent']>) ?? {}),
    },
    programs: (progRows as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      tag: String(r.tag),
      title: String(r.title),
      shortDesc: String(r.short_desc ?? ''),
      fullDesc: String(r.full_desc ?? ''),
      highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
      image: String(r.image ?? ''),
      schedule: String(r.schedule ?? ''),
      iconName: (r.icon_name as ProgramItem['iconName']) ?? 'book',
    })),
    extracurriculars: (ekskulRows as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: r.category as ExtracurricularItem['category'],
      badge: String(r.badge ?? ''),
      desc: String(r.description ?? ''),
      achievement: r.achievement ? String(r.achievement) : undefined,
    })),
    facilities: (facRows as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: r.category as FacilityItem['category'],
      desc: String(r.description ?? ''),
      image: String(r.image ?? ''),
    })),
    newsPageContent: {
      ...d.newsPageContent,
      ...((kv.newsPageContent as Partial<SiteData['newsPageContent']>) ?? {}),
    },
    newsItems: (newsRows as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      category: r.category as NewsItem['category'],
      date: String(r.date_label ?? ''),
      readTime: String(r.read_time ?? ''),
      excerpt: String(r.excerpt ?? ''),
      content: Array.isArray(r.content) ? (r.content as string[]) : [],
      image: String(r.image ?? ''),
      featured: Boolean(r.featured),
      isIllustrative: Boolean(r.is_illustrative),
    })),
    galleryPageContent: {
      ...d.galleryPageContent,
      ...((kv.galleryPageContent as Partial<SiteData['galleryPageContent']>) ?? {}),
    },
    galleryItems: (galRows as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      caption: String(r.caption ?? ''),
      category: r.category as GalleryItem['category'],
      image: String(r.image ?? ''),
      tall: Boolean(r.tall),
    })),
    ppdbConfig: {
      ...d.ppdbConfig,
      ...((kv.ppdbConfig as Partial<SiteData['ppdbConfig']>) ?? {}),
    },
    ppdbSteps: Array.isArray(kv.ppdbSteps) ? (kv.ppdbSteps as SiteData['ppdbSteps']) : d.ppdbSteps,
    ppdbRequirements: Array.isArray(kv.ppdbRequirements)
      ? (kv.ppdbRequirements as string[])
      : d.ppdbRequirements,
    ppdbFaqs: Array.isArray(kv.ppdbFaqs) ? (kv.ppdbFaqs as SiteData['ppdbFaqs']) : d.ppdbFaqs,
    contactConfig: {
      ...d.contactConfig,
      ...((kv.contactConfig as Partial<SiteData['contactConfig']>) ?? {}),
    },
  };
}

export async function saveSiteDataToDb(sql: NeonSql, next: SiteData): Promise<void> {
  // Upsert singleton / config keys in site_content
  for (const key of CONTENT_KEYS) {
    const val = next[key];
    await sql`
      INSERT INTO site_content (key, value, updated_at)
      VALUES (${key}, ${JSON.stringify(val)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
  }

  // Sync relational collection tables
  await sql`DELETE FROM programs`;
  for (let i = 0; i < next.programs.length; i++) {
    const p = next.programs[i];
    await sql`
      INSERT INTO programs (id, tag, title, short_desc, full_desc, highlights, image, schedule, icon_name, sort_order, updated_at)
      VALUES (${p.id}, ${p.tag}, ${p.title}, ${p.shortDesc}, ${p.fullDesc}, ${JSON.stringify(p.highlights)}::jsonb, ${p.image}, ${p.schedule}, ${p.iconName}, ${i}, NOW())
    `;
  }

  await sql`DELETE FROM extracurriculars`;
  for (let i = 0; i < next.extracurriculars.length; i++) {
    const e = next.extracurriculars[i];
    await sql`
      INSERT INTO extracurriculars (id, name, category, badge, description, achievement, sort_order, updated_at)
      VALUES (${e.id}, ${e.name}, ${e.category}, ${e.badge}, ${e.desc}, ${e.achievement ?? null}, ${i}, NOW())
    `;
  }

  await sql`DELETE FROM facilities`;
  for (let i = 0; i < next.facilities.length; i++) {
    const f = next.facilities[i];
    await sql`
      INSERT INTO facilities (id, name, category, description, image, sort_order, updated_at)
      VALUES (${f.id}, ${f.name}, ${f.category}, ${f.desc}, ${f.image}, ${i}, NOW())
    `;
  }

  await sql`DELETE FROM news_items`;
  for (let i = 0; i < next.newsItems.length; i++) {
    const n = next.newsItems[i];
    await sql`
      INSERT INTO news_items (id, title, category, date_label, read_time, excerpt, content, image, featured, is_illustrative, sort_order, updated_at)
      VALUES (${n.id}, ${n.title}, ${n.category}, ${n.date}, ${n.readTime}, ${n.excerpt}, ${JSON.stringify(n.content)}::jsonb, ${n.image}, ${Boolean(n.featured)}, ${Boolean(n.isIllustrative)}, ${i}, NOW())
    `;
  }

  await sql`DELETE FROM gallery_items`;
  for (let i = 0; i < next.galleryItems.length; i++) {
    const g = next.galleryItems[i];
    await sql`
      INSERT INTO gallery_items (id, title, caption, category, image, tall, sort_order)
      VALUES (${g.id}, ${g.title}, ${g.caption}, ${g.category}, ${g.image}, ${Boolean(g.tall)}, ${i})
    `;
  }
}
