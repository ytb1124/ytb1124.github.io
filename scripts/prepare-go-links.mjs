import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const output = 'dist/client';
const siteOrigin = 'https://taebin.link';
const links = JSON.parse(readFileSync('content/go-links.json', 'utf8'));

// Published CVs depend on these addresses. Keep this list independent of the destination file.
const permanentSlugs = [
  'compensation-filter-video',
  'electronic-drums-video',
  'arirang-film',
  'merry-night-album',
  'yamaha-outdoor-video',
  'tutti-video',
  'ponte-video',
  'passaggio-video',
  'room-correction-paper',
  'corrective-ir-paper',
  'stage-sound-article',
  'sound-manna-app',
  'matrix-site',
];
const missingSlugs = permanentSlugs.filter(slug => !Object.hasOwn(links, slug));
if (missingSlugs.length) throw new Error(`Missing permanent CV links: ${missingSlugs.join(', ')}`);

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

// This function is inlined so tracking can start as soon as the redirect page loads.
function openGoLink({ path, label, target }) {
  let leaving = false;
  const leave = () => {
    if (leaving) return;
    leaving = true;
    clearTimeout(timer);
    location.replace(target);
  };
  const timer = setTimeout(leave, 200);
  try {
    // The owner's own browsers, set in /admin. Same key as VISIT_EXCLUSION_KEY.
    if (localStorage.getItem('taebin-exclude-visits') === 'on') return leave();
  } catch { /* Storage can be blocked. Record the click as usual. */ }
  try {
    const query = new URLSearchParams(location.search);
    const tag = query.get('ref');
    const ref = /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(tag ?? '') ? tag : null;
    // The Worker validates both values. Only the host or this site's path is sent.
    const from = document.referrer ? new URL(document.referrer) : null;
    const internal = from?.origin === location.origin;
    const at = Date.now();
    void fetch('https://admin-api.taebin.link/portfolio-event', {
      method: 'POST',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({
        key: crypto.randomUUID(), entryPath: path, ref, startedAt: at, at,
        kind: 'click', number: 2, path, label, target,
        referrerSite: internal || !from ? query.get('via') : from.hostname,
        referrerPage: internal ? from.pathname : query.get('page'),
      }),
    }).then(leave, leave);
  } catch {
    leave();
  }
}

for (const [slug, target] of Object.entries(links)) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 155) {
    throw new Error(`Invalid CV link slug: ${slug}`);
  }
  if (typeof target !== 'string' || target.length > 400 || /[\s\\]/.test(target)) {
    throw new Error(`Invalid CV link target: ${slug}`);
  }
  const rootRelative = target.startsWith('/') && !target.startsWith('//');
  const url = new URL(target, siteOrigin);
  if ((!rootRelative && !target.startsWith('https://')) || url.username || url.password || url.searchParams.has('ref')) {
    throw new Error(`Invalid CV link target: ${slug}`);
  }
  if (url.origin === siteOrigin) {
    const pathname = decodeURI(url.pathname);
    const candidates = extname(pathname) ? [pathname] : [pathname, `${pathname}.html`, join(pathname, 'index.html')];
    if (!candidates.some(path => statSync(join(output, path), { throwIfNoEntry: false })?.isFile())) {
      throw new Error(`Missing exported CV link target: ${slug} → ${target} (expected ${join(output, pathname)})`);
    }
  }

  const href = escapeAttribute(target);
  const settings = JSON.stringify({ path: `/go/${slug}`, label: slug.replaceAll('-', ' '), target })
    .replaceAll('<', '\\u003c');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="referrer" content="no-referrer">
  <noscript><meta http-equiv="refresh" content="0; url=${href}"></noscript>
  <title>Opening…</title>
  <script>(${openGoLink})(${settings});</script>
</head>
<body><p><a href="${href}">Opening…</a></p></body>
</html>
`;

  const dir = join(output, 'go', slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}.html`, html);
  writeFileSync(join(dir, 'index.html'), html);
}

console.log(`Generated ${Object.keys(links).length} CV links and verified all permanent slugs.`);
