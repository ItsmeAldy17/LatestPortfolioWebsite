import type { APIRoute } from 'astro';
import { SITE_URL, absoluteUrl, site } from '../config/site';
import { orderedProjects } from '../lib/projects';
import { highlights } from '../data/highlights';

export const prerender = true;

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

interface UrlEntry {
  loc: string;
  lastmod: string;
  changefreq: 'weekly' | 'monthly';
  priority: string;
  images?: { loc: string; title: string }[];
}

export const GET: APIRoute = () => {
  const now = new Date().toISOString();
  const projects = orderedProjects();

  const entries: UrlEntry[] = [
    {
      loc: `${SITE_URL}/`,
      lastmod: now,
      changefreq: 'weekly',
      priority: '1.0',
      images: [
        { loc: absoluteUrl(site.ogImage), title: `${site.name}, ${site.jobTitle} Portfolio` },
        { loc: absoluteUrl(site.image), title: `${site.name}, ${site.jobTitle}` },
      ],
    },
    {
      loc: `${SITE_URL}/projects`,
      lastmod: now,
      changefreq: 'weekly',
      priority: '0.9',
      images: [{ loc: absoluteUrl(site.ogImage), title: `All Projects by ${site.name}` }],
    },
    {
      loc: `${SITE_URL}/achievements`,
      lastmod: now,
      changefreq: 'monthly',
      priority: '0.7',
    },
    {
      loc: `${SITE_URL}/certifications`,
      lastmod: now,
      changefreq: 'monthly',
      priority: '0.7',
    },
    {
      loc: `${SITE_URL}/highlights`,
      lastmod: now,
      changefreq: 'monthly',
      priority: '0.8',
    },
    ...projects.map((p) => ({
      loc: `${SITE_URL}/projects/${p.id}`,
      lastmod: now,
      changefreq: 'monthly' as const,
      priority: '0.8',
      images: p.card_image_src
        ? [{ loc: absoluteUrl(p.card_image_src), title: p.name }]
        : undefined,
    })),
    ...highlights.map((h) => ({
      loc: `${SITE_URL}/highlights/${h.slug}`,
      lastmod: new Date(h.date).toISOString(),
      changefreq: 'monthly' as const,
      priority: '0.7',
      images: h.coverImage
        ? [{ loc: absoluteUrl(h.coverImage), title: h.title }]
        : undefined,
    })),
  ];

  const body = entries
    .map((e) => {
      const imgs = (e.images ?? [])
        .map(
          (img) =>
            `    <image:image>\n      <image:loc>${esc(img.loc)}</image:loc>\n      <image:title>${esc(img.title)}</image:title>\n    </image:image>`
        )
        .join('\n');
      return [
        '  <url>',
        `    <loc>${esc(e.loc)}</loc>`,
        `    <lastmod>${esc(e.lastmod)}</lastmod>`,
        `    <changefreq>${e.changefreq}</changefreq>`,
        `    <priority>${e.priority}</priority>`,
        ...(imgs ? [imgs] : []),
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
