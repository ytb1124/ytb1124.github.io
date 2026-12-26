# Taebin Yoo portfolio

Source for my portfolio site, [taebin.link](https://taebin.link). It started as a rebuild in code of my earlier Framer portfolio (https://taebin-yoo.framer.website).

## Edit content

Text, links, project metadata, and image paths live in the JSON files under `content/`. Replace a file in `public/images/` or use the private admin screen to change a photo. Layout and responsive behavior live in `app/components/` and `app/globals.css`.

Set `hidden: true` on a project in `content/projects.json` to exclude it from public listings and both language versions of its detail page while retaining its source content.

Share the CV at https://taebin.link/cv.pdf or https://taebin.link/cv.docx. For a content update, edit `content/taebin-yoo-cv.docx`, export it to `public/cv.pdf`, and publish the two files together. The build also serves the CV at its older addresses under `/reports/`. Links on the site include a version derived from the file, so updated CVs use a fresh cache entry. A browser that already opened an unversioned address may cache the file for up to four hours.

The English single-page portfolio is available at `/simple`. Its layout lives in `app/simple/`; its copy reads the same content as the main site rather than maintaining a separate draft:

- Introduction, name, portrait, education, career highlights, contact, and CV: `content/site.json`.
- Project order: `site.json` section lists. Titles, card summaries, images, visibility, and resources: `content/projects.json`. Technical roles use the English STAR action from `content/project-summaries.json`. Each project detail page reads its localized situation, task, action, and result from the same file.
- Music production titles, summaries, first process paragraph, recording credit, photos, and media links: `content/music-production.json`.
- Writing titles and citations: `site.json` (`pageContent.en.experience`). Paper and article URLs: the original project's resources, classified by `kind: "paper"` or `kind: "article"`. Both writing lists use `app/data/writing.ts`.

Edit these shared fields, including through `/admin`, then save and deploy normally. The same GitHub Pages build regenerates the original pages and `/simple`; no separate sync, scheduled task, or second save is needed. Personal story sections are intentionally omitted from `/simple`. Page-specific navigation and section labels remain in the layout.

`npm run build` also runs `npm run validate:simple`, which compares the exported pages with the current source content and checks catalog order, shared copy, resources, music highlights, and CV links. This fails deployment if a copied sentence drifts from its source.

## Run locally

```bash
npm install
npm run dev
```

## Build for GitHub Pages

```bash
npm run build
```

The build writes the static site to `dist/client` and creates directory-style route copies for GitHub Pages. GitHub Actions checks that the run matches the current `main` commit before building and again before publishing. To redeploy the current version manually, use **Run workflow** from `main`. The public [version file](https://taebin.link/version.json) records the deployed commit.

## Admin

The private editing screen is available at `/admin`. Public content is stored as JSON in `content/`, while the Cloudflare Worker in `admin-worker/` authenticates the administrator and commits approved edits and uploaded images to `main`. Worker credentials are stored only as Cloudflare secrets.

## School links and visit history

`/michigan`, `/mcgill`, `/mit`, `/sfu`, and `/georgiatech` all render the main homepage component at their own URLs. Each page points its canonical URL to the homepage. To add a school address, add one entry with a `slug` and display `name` to the array in `content/school-links.json`. The next GitHub Pages deployment generates the address, and the admin Worker needs a deployment to accept visits for the new slug.

Every portfolio page starts an anonymous, tab-scoped visit. Visits without a school link, share link or `?ref=` tag are listed as **일반 방문** and send no notice unless the visitor opens a `/go/` report link. The admin shows the tag and entry path alongside the visit. School slugs and any optional `refs` aliases in the same school list are grouped under their school. For example, `/projects/sound-manna?ref=umich` is grouped under Michigan. The site records link and button clicks and subsequent page views on the portfolio in the same tab. Attribution expires after 30 minutes without activity. Visit history is available under **방문 기록** in `/admin` and uses Seoul time. While the signed-in admin page is open, new tagged visits and direct `/go/` clicks show a banner and can also trigger browser notifications after permission is granted.

**방문 기록** opens with a dashboard: counts, including what is new since the last check in that browser, visits per day, whether each school or share link was opened, visits worth a look, and the most opened pages and reports. The full list follows. `visitReasons` in `lib/portfolio-visits.ts` decides which visits are worth a look: a link the owner sent, a university or research network, an opened report, or more than a minute of reading. Crawlers are left out unless **봇도 보기** is on.

Opening `/admin` while signed in leaves that browser out of the history. The checkbox in **방문 기록** turns this on or off per browser. Clearing site data resets it until the next admin visit.

Admin logins last 30 days and renew each time the admin page is opened.

The visit tables are managed by the admin Worker's D1 migrations. Apply new migrations before deploying changes to that Worker.

For new visits, the Worker records Cloudflare's estimated country and first-level region when available. The visit history shows these estimates and stores no raw IP addresses. It also stores the network name (such as a carrier or university), the external site or portfolio page the visitor came from when the browser reports it, and whether the visit looks automated. `admin-worker/src/visit-automation.ts` holds the bot rules. Visits that look like bots stay in the history and send no live notice. Cloud and VPN networks are only marked, because people use them too.

## Permanent CV links

CV links use `https://taebin.link/go/<slug>` with or without a trailing slash. Edit the destination in `content/go-links.json` and deploy GitHub Pages to update an existing link. The 13 initial slugs are permanent because submitted CVs can keep using them. Never delete or rename a permanent slug. The build fails if one is missing.

Same-site file destinations, including `/reports/*.pdf`, must exist at their exact paths in `dist/client`. The build fails with the slug and expected file path if a destination is missing.

Report buttons on the site use the same addresses, so a click is not proof that someone read the CV. The redirect pages record clicks in **방문 기록**. An optional `?ref=umich` or other school tag assigns the click to that school. The redirect opens the configured destination as written. To register any additional slug for analytics, deploy the admin Worker after adding it to the same destination file.
