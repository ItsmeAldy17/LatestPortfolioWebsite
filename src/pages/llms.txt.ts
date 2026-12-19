import type { APIRoute } from 'astro';
import { SITE_URL, site } from '../config/site';
import { orderedProjects } from '../lib/projects';
import { highlights } from '../data/highlights';
import achievements from '../data/achievements.json';

export const prerender = true;

const FEATURED_IDS = ['27', '20', '17', '26', '24', '8', '15', '19'];

export const GET: APIRoute = () => {
  const allProjects = orderedProjects();
  const byId = new Map(allProjects.map((p) => [p.id, p]));
  const featured = FEATURED_IDS.map((id) => byId.get(id)).filter((p) => p !== undefined);

  const lines = [
    `# ${site.name} (${site.jobTitle})`,
    '',
    `> ${site.description}`,
    '',
    `- Website: ${SITE_URL}/`,
    `- Full LLM Dossier: ${SITE_URL}/llms-full.txt`,
    `- Sitemap: ${SITE_URL}/sitemap.xml`,
    `- Location: ${site.location.city}, ${site.location.country}`,
    `- Education: ${site.university.program}, ${site.university.name}`,
    `- GitHub: ${site.social.github}`,
    `- LinkedIn: ${site.social.linkedin}`,
    '',
    '## Core Pages',
    `- [Home & Overview](${SITE_URL}/): Biography, selected work, career timeline, awards, press, and FAQ.`,
    `- [All Projects (${allProjects.length})](${SITE_URL}/projects): Complete portfolio across ML, Computer Vision, OCR, RAG, Web, IoT, and Data Engineering.`,
    `- [Achievements (${achievements.length})](${SITE_URL}/achievements): National and international competition awards.`,
    `- [Certifications](${SITE_URL}/certifications): Verified credentials in ML, SQL, Cloud, and Data.`,
    `- [Highlights & Press (${highlights.length})](${SITE_URL}/highlights): Media coverage published by Universitas Gadjah Mada.`,
    '',
    '## Selected Flagship Projects',
    ...featured.map((p) => {
      const live = typeof p.demo_link === 'string' && p.demo_link.startsWith('http') ? ` | Live: ${p.demo_link}` : '';
      return `- [${p.name}](${SITE_URL}/projects/${p.id}) (${p.category}, ${p.timeline}): ${p.role}.${live}`;
    }),
    '',
    '## Press & Media Coverage',
    ...highlights.map(
      (h) => `- [${h.title}](${SITE_URL}/highlights/${h.slug}) (${h.dateDisplay}): ${h.description}`
    ),
    '',
    '## Core Expertise',
    site.knowsAbout.join(', '),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
