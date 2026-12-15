import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'dist/client');
const reports = join(root, 'reports');
cpSync(join(reports, 'corrective-ir-paper-en.pdf'), join(reports, 'corrective-ir-en.pdf'));

// The CV lives at one address: /cv.pdf (and /cv.docx, built from content/taebin-yoo-cv.docx).
// Older dated links get a copy of the same file so anyone holding one still sees the latest CV.
cpSync('content/taebin-yoo-cv.docx', join(root, 'cv.docx'));
const legacyCvNames = ['taebin-yoo-cv', ...['1110', '1113', '1115', '1116', '1119', '1126', '1127', '1128'].map(date => `taebin-yoo-cv-2026${date}`)];
for (const name of legacyCvNames) cpSync(join(root, 'cv.pdf'), join(reports, `${name}.pdf`));
cpSync(join(root, 'cv.docx'), join(reports, 'taebin-yoo-cv-20261128.docx'));

const schoolLinks = JSON.parse(readFileSync('content/school-links.json', 'utf8'));
const shareRoutes = JSON.parse(readFileSync('content/portfolio-share-links.json', 'utf8'));
const portfolioRoutes = [...schoolLinks.map(({ slug }) => slug), ...shareRoutes];
const routes = ['admin', 'contact', 'experience', 'music-production', 'profile', 'projects', 'publications', 'simple', 'ko', 'ko/contact', 'ko/experience', 'ko/music-production', 'ko/profile', 'ko/projects', 'ko/publications', ...portfolioRoutes];
function collectProjectRoutes(dir, prefix = '') {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collectProjectRoutes(join(root, relative), relative);
    else {
      const match = relative.match(/^((?:ko\/)?(?:projects|music-production)\/.+)\.html$/);
      if (match) routes.push(match[1]);
    }
  }
}
collectProjectRoutes(root);

for (const route of routes) {
  const source = join(root, `${route}.html`);
  const rsc = join(root, `${route}.rsc`);
  if (portfolioRoutes.includes(route) && (!existsSync(source) || !existsSync(rsc))) {
    throw new Error(`Missing portfolio link export: /${route}`);
  }
  if (!existsSync(source)) continue;
  const targetDir = join(root, route);
  mkdirSync(targetDir, { recursive: true });
  cpSync(source, join(targetDir, 'index.html'));
  if (existsSync(rsc)) cpSync(rsc, join(targetDir, 'index.rsc'));
}

const music = JSON.parse(readFileSync('content/music-production.json', 'utf8'));
const musicSlugs = [
  ...music.selectedProjects.projects.map(work => work.slug ?? work.id),
  ...music.software.map(tool => tool.projectSlug).filter(Boolean),
];
const redirects = {
  ...Object.fromEntries(musicSlugs.map(slug => [`projects/${slug}`, `music-production/${slug}`])),
  'projects/live-immerssive-audio': 'music-production/live-immersive-audio',
  'music-production/live-immerssive-audio': 'music-production/live-immersive-audio',
  'projects/audio-to-midi-system': 'music-production/passaggio',
  'projects/listening-tool-ci': 'projects/sound-manna',
};
for (const page of ['report', 'data']) {
  const path = `spatial-renderer-system-identification/${page}`;
  redirects[`projects/${path}`] = `music-production/${path}`;
}

for (const prefix of ['', 'ko/']) {
  const lang = prefix ? 'ko' : 'en';
  const label = lang === 'en' ? 'Open the project' : '프로젝트 열기';
  for (const [oldPath, newPath] of Object.entries(redirects)) {
    const legacyRoute = join(root, prefix, oldPath);
    const destination = `/${prefix}${newPath}/`;
    if (!existsSync(join(root, prefix, newPath, 'index.html'))) {
      throw new Error(`Missing project redirect destination: ${destination}`);
    }

    const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="canonical" href="https://taebin.link${destination}">
  <script>location.replace(${JSON.stringify(destination)} + location.search + location.hash);</script>
  <meta http-equiv="refresh" content="0; url=${destination}">
  <title>${label}</title>
</head>
<body><a href="${destination}">${label}</a></body>
</html>
`;
    mkdirSync(legacyRoute, { recursive: true });
    writeFileSync(join(legacyRoute, 'index.html'), html);
    writeFileSync(`${legacyRoute}.html`, html);
  }
}
