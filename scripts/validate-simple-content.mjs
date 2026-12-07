import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Check the exported pages against the editable source on every deployment.
// This catches stale copies even after a later edit to shared content.
const root = join(process.cwd(), 'dist/client');
const readJson = name => JSON.parse(readFileSync(`content/${name}.json`, 'utf8'));
const site = readJson('site');
const projects = readJson('projects');
const summaries = readJson('project-summaries');
const production = readJson('music-production');
const experience = site.pageContent.en.experience;
const normalize = text => String(text).replace(/\s+/g, ' ').trim();
const decode = text => text.replace(/&(amp|lt|gt|quot|apos|#x[\da-f]+|#\d+);/gi, (_, entity) => {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  if (entity[0] !== '#') return named[entity.toLowerCase()];
  return String.fromCodePoint(entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : Number(entity.slice(1)));
});
function readPage(route) {
  const html = readFileSync(join(root, route ? `${route}.html` : 'index.html'), 'utf8');
  const visible = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  return {
    html,
    text: normalize(decode(visible.replace(/<[^>]*>/g, ' '))),
    links: [...visible.matchAll(/\bhref="([^"]+)"/g)].map(match => decode(match[1])),
    projectSlugs: [...visible.matchAll(/<article class="simple-project" id="([^"]+)"/g)].map(match => match[1]),
  };
}
const simple = readPage('simple');
let checks = 0;
function copied(text, originalRoute) {
  if (!text) return;
  assert.ok(simple.text.includes(normalize(text)), `/simple is missing shared copy: ${text}`);
  if (originalRoute !== undefined) assert.ok(readPage(originalRoute).text.includes(normalize(text)), `Original /${originalRoute} is missing shared copy: ${text}`);
  checks++;
}

copied(site.name, '');
copied(site.home.intro.join(' '), '');
copied(site.pageContent.en.contact.location, 'contact');
copied(site.pageContent.en.contact.intro, 'contact');
copied(site.contact.email, 'contact');
copied(experience.school, 'profile');
for (const [,degree,period] of site.experience.education) {
  copied(degree, 'profile');
  copied(period, 'profile');
}
for (const [, role, organization] of experience.highlights) {
  copied(role, 'profile');
  copied(organization, 'profile');
}
const publicBySlug = new Map(projects.filter(project => !project.hidden).map(project => [project.slug, project]));
const catalog = [...new Set(site.sections.flatMap(section => section.projectSlugs))].map(slug => publicBySlug.get(slug)).filter(Boolean);
const catalogPages = { en: readPage('projects'), ko: readPage('ko/projects') };
assert.deepEqual(simple.projectSlugs, catalog.map(project => project.slug), 'Catalog order, additions, removals, and hidden projects must match the main catalog');
for (const project of catalog) {
  copied(project.title);
  copied(project.summary?.en ?? project.description, `projects/${project.slug}`);
  const story = summaries[project.slug];
  copied(story?.en?.action, `projects/${project.slug}`);
  for (const locale of ['en','ko']) {
    const route = `${locale === 'ko' ? 'ko/' : ''}projects/${project.slug}`;
    const page = readPage(route);
    const title = locale === 'ko' ? project.titleKo ?? project.title : project.title;
    const parts = title.match(/^(.*?)\s*\((.+)\)$/);
    const description = project.catalogDescription?.[locale] ?? parts?.[2] ?? project.summary?.[locale] ?? (locale === 'en' ? project.description : undefined);
    assert.ok(catalogPages[locale].text.includes(normalize(title)), `Missing project title for /${route}`);
    if (description) {
      assert.ok(page.text.includes(normalize(description)), `Missing matching introduction in /${route}`);
    }
    for (const stage of ['situation','task','action','result']) {
      const value = story?.[locale]?.[stage];
      if (value?.trim()) assert.ok(page.text.includes(normalize(value)), `Missing ${stage} in /${route}`);
    }
  }
  if (project.plannedSubmission) {
    const submission = project.plannedSubmission;
    if (submission.leadAuthor) copied(submission.leadAuthor, 'publications');
    copied(submission.citation, 'publications');
    for (const locale of ['en', 'ko']) {
      const route = `${locale === 'ko' ? 'ko/' : ''}projects/${project.slug}`;
      const note = submission.projectNote[locale];
      assert.ok(readPage(route).text.includes(normalize(note)), `Missing submission note in /${route}`);
    }
  }
  for (const resource of project.resources ?? []) assert.ok(simple.links.includes(resource.href), `Missing project resource: ${resource.href}`);
}
const ir = catalog.find(project => project.slug === 'corrective-impulse-response');
if (ir) for (const field of ['paperTitle', 'paperVenue', 'paperCitation', 'writingAward', 'magazineTitle', 'magazineVenue', 'magazineCitation']) copied(experience[field].replace(/\s*↗$/, ''), 'publications');
copied(site.pageContent.en.music.intro, 'music-production');
for (const project of production.selectedProjects.projects) {
  copied(project.title, 'music-production');
  const route = `music-production/${project.slug ?? project.id}`;
  copied(project.question.en, route);
  copied(project.body.en[0], route);
  if (project.videoUrl) assert.ok(simple.links.includes(project.videoUrl), `Missing production video: ${project.id}`);
  if (project.websiteUrl) assert.ok(simple.links.includes(project.websiteUrl), `Missing production website: ${project.id}`);
}
for (const prefix of ['', 'ko/']) {
  const profile = readPage(prefix + 'profile');
  assert.ok(profile.html.includes('id="experience"'), 'About must have an Experience section');
  assert.ok(readPage(prefix + 'experience').links.includes(`/${prefix}profile#experience`), 'The old Experience URL must link to About');

  const musicPath = `/${prefix}music-production`;
  const overview = readPage(prefix + 'music-production');
  // Production tools are listed on Projects but keep their /music-production/ URLs.
  const projectsPath = `/${prefix}projects`;
  const projectsOverview = readPage(prefix + 'projects');
  const works = production.selectedProjects.projects.map(work => [work.slug ?? work.id, overview, `${musicPath}/#production-projects`, musicPath]);
  const tools = production.software.filter(tool => tool.projectSlug).map(tool => [tool.projectSlug, projectsOverview, `${projectsPath}/#production-tools`, projectsPath]);
  for (const [slug] of tools) {
    const project = publicBySlug.get(slug);
    const title = prefix ? project.titleKo ?? project.title : project.title;
    assert.ok(projectsOverview.text.includes(normalize(title)), `Missing tool title for ${prefix}music-production/${slug}`);
  }
  for (const [slug, listing, back, menu] of [...works, ...tools]) {
    const path = `${musicPath}/${slug}/`;
    assert.ok(listing.links.includes(path), `Missing card link to ${path}`);
    const page = readPage(`${prefix}music-production/${slug}`);
    assert.ok(page.links.includes(back), `Missing return link on ${path}`);
    assert.ok(page.html.includes(`aria-current="page" href="${menu}"`), `${menu} menu must be active on ${path}`);
    assert.ok(existsSync(join(root, path, 'index.html')));
    const legacy = readPage(`${prefix}projects/${slug}`);
    assert.ok(legacy.links.includes(path), `Legacy project URL must open ${path}`);
  }
  for (const section of ['projects', 'music-production']) {
    const alias = readPage(`${prefix}${section}/live-immerssive-audio`);
    assert.ok(alias.links.includes(`${musicPath}/live-immersive-audio/`), 'The original Yamaha URL must stay usable');
  }
}
copied(production.studio.albumTitle, 'music-production');
copied(production.studio.note.en, 'music-production');
for (const key of ['cv', 'cvWord']) {
  const path = site.socials[key];
  const hash = createHash('sha256').update(readFileSync(join(root, path))).digest('hex');
  assert.ok(simple.links.includes(`${path}?v=${hash.slice(0, 16)}`), `CV link must match the published ${path}`);
}
assert.ok(simple.links.includes(production.studio.playlistUrl), 'Album link must match');
assert.ok(simple.links.includes(production.mixing.playlistUrl), 'Mixing playlist must match');
for (const href of simple.links.filter(link => link.startsWith('/'))) {
  const path = new URL(href, 'https://taebin.link').pathname.slice(1);
  assert.ok(existsSync(join(root, path)) || existsSync(join(root, `${path}.html`)), `Missing exported link: ${href}`);
}
assert.equal(readFileSync(join(root, 'simple/index.html'), 'utf8'), simple.html, 'Directory route must match /simple');
console.log(`Content sync verified: ${checks} shared text checks, ${catalog.length} projects, production highlights, resources, and CV.`);
