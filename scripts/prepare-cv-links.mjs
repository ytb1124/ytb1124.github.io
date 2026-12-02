import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const { socials } = JSON.parse(readFileSync('content/site.json', 'utf8'));

function versionedUrl(url, file) {
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  return `${url}?v=${hash.slice(0, 16)}`;
}

const links = {
  cv: versionedUrl(socials.cv, 'public/cv.pdf'),
  cvWord: versionedUrl(socials.cvWord, 'content/taebin-yoo-cv.docx'),
};

writeFileSync('app/data/generated-cv-links.json', `${JSON.stringify(links, null, 2)}\n`);
