import type { APIRoute } from 'astro';
import { SITE_URL, site, faqs } from '../config/site';
import { orderedProjects } from '../lib/projects';
import { highlights } from '../data/highlights';
import experience from '../data/experience.json';
import achievements from '../data/achievements.json';
import certifications from '../data/certifications.json';

export const prerender = true;

export const GET: APIRoute = () => {
  const projects = orderedProjects();
  const isHttp = (v: unknown): v is string => typeof v === 'string' && v.startsWith('http');

  const lines: string[] = [
    `# ${site.name}: Complete Portfolio Dossier`,
    '',
    `Canonical URL: ${SITE_URL}/`,
    `Role: ${site.jobTitle} (Fullstack Machine Learning Engineer background)`,
    `Location: ${site.location.city}, ${site.location.region}, ${site.location.country}`,
    `Education: ${site.university.program}, ${site.university.name}`,
    `Languages: ${site.languages.join(', ')}`,
    `GitHub: ${site.social.github}`,
    `LinkedIn: ${site.social.linkedin}`,
    '',
    '## Biography',
    site.longBio,
    '',
    '## Core Technical Areas',
    site.knowsAbout.join(', '),
    '',
    `## Projects (${projects.length} Total)`,
  ];

  for (const p of projects) {
    lines.push('');
    lines.push(`### ${p.name}`);
    lines.push(`- URL: ${SITE_URL}/projects/${p.id}`);
    lines.push(`- Category: ${p.category} | Role: ${p.role} | Timeline: ${p.timeline}`);
    if (isHttp(p.demo_link)) lines.push(`- Live / Reference: ${p.demo_link}`);
    if (isHttp(p.github_link)) lines.push(`- Source: ${p.github_link}`);
    lines.push(`- Overview: ${p.overview}`);
    if (p.challenge) lines.push(`- Challenge: ${p.challenge}`);
    if (p.result) lines.push(`- Result: ${p.result}`);
    const techList = Object.values(p.technologies_grouped ?? {}).flat();
    if (techList.length) lines.push(`- Technologies: ${techList.join(', ')}`);
  }

  lines.push('', '## Experience');
  for (const e of experience) {
    lines.push('');
    lines.push(`### ${e.role} at ${e.company}`);
    lines.push(`- Period: ${e.period} (${e.type}, ${e.location})`);
    lines.push(`- Summary: ${e.description}`);
    if (e.technologies?.length) lines.push(`- Stack: ${e.technologies.join(', ')}`);
  }

  lines.push('', '## Achievements & Awards');
  for (const a of achievements) {
    lines.push(`- **${a.name}**, ${a.organization} (${a.year}): ${a.description}`);
  }

  lines.push('', '## Certifications');
  for (const c of certifications) {
    const verify = isHttp(c.verificationUrl) ? ` (${c.verificationUrl})` : '';
    lines.push(`- **${c.name}**, ${c.organization} (${c.date})${verify}`);
  }

  lines.push('', '## Highlights & Press');
  for (const h of highlights) {
    lines.push(`- [${h.title}](${SITE_URL}/highlights/${h.slug}) (${h.dateDisplay}, source: ${h.sourceName}): ${h.description}`);
  }

  lines.push('', '## Frequently Asked Questions');
  for (const f of faqs) {
    lines.push('');
    lines.push(`### ${f.q}`);
    lines.push(f.a);
  }

  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
