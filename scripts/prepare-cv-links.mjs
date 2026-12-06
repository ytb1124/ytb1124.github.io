import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const { socials } = JSON.parse(readFileSync('content/site.json', 'utf8'));

function versionedUrl(url, file) {
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  return `${url}?v=${hash.slice(0, 16)}`;
}

const links = {
  cv: versionedUrl(socials.cv, 'public/cv.pdf'),
  cvWord: versionedUrl(socials.cvWord, 'content/taebin-yoo-cv.docx'),
};

const path = 'app/data/generated-cv-links.json';
const contents = `${JSON.stringify(links, null, 2)}\n`;
if (!existsSync(path) || readFileSync(path, 'utf8') !== contents) {
  writeFileSync(path, contents);
}
