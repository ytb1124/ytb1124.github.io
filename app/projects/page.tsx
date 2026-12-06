import { PortfolioImage } from '../components/portfolio-image';
import { PageShell } from '../components/site';
import { musicProduction, softwareHref } from '../data/music-production';
import { allProjects, getProjectImage, localizedPath, projectStatusLabel, site, type Locale, type Project } from '../data/site';
import narrative from '../../content/home-narrative.json';
import './projects.css';

export const dynamic = 'force-static';

/** "Sound Manna (Music Exploration App…)" → name and subtitle, like the About chapters. */
function splitTitle(title: string) {
  const match = /^(.*?)\s*\((.+)\)$/.exec(title);
  return match ? { name: match[1], subtitle: match[2] } : { name: title };
}

type Card = {
  key: string;
  href: string;
  external?: boolean;
  image: string;
  thumb?: 'contain' | 'ensemble' | 'icon';
  meta: string[];
  title: string;
  eager?: boolean;
};

type Step = { id: string; number: string; focus: string; title: string; question: string; cards: Card[] };

function ProjectRow({ card }: { card: Card }) {
  const { name, subtitle } = splitTitle(card.title);
  return <li>
    <a className="projects-row" href={card.href} {...(card.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <div className={`projects-thumb${card.thumb ? ` is-${card.thumb}` : ''}`}>
        <PortfolioImage src={card.image} alt="" width={1200} height={750} sizes="(max-width: 640px) 104px, (max-width: 1100px) 128px, 152px" loading={card.eager ? 'eager' : 'lazy'} />
      </div>
      <div className="projects-copy">
        <p className="projects-meta">{card.meta.filter(Boolean).join(' · ')}</p>
        <h3><span className="projects-name">{name}</span>{subtitle && <span className="projects-subtitle">{subtitle}</span>}</h3>
      </div>
      <span className="projects-arrow" aria-hidden="true">{card.external ? '↗' : '→'}</span>
    </a>
  </li>;
}

function projectMeta(project: Project, locale: Locale) {
  const ko = locale === 'ko';
  return [`${project.year}${project.ongoing ? (ko ? '–현재' : '–Present') : ''}`, projectStatusLabel(project.status, locale)];
}

export default function ProjectsPage({ locale = 'en' as const }: { locale?: Locale }) {
  const ko = locale === 'ko';
  const copy = site.pageContent[locale].projects;
  const focus = narrative[locale].steps;

  const steps: Step[] = [
    ...site.sections.map((section, index) => ({
      id: `research-${index + 1}`,
      number: String(index + 1).padStart(2, '0'),
      focus: focus[index]?.focus ?? '',
      title: ko ? section.koreanTitle : section.title,
      question: ko ? section.koreanQuestion : section.question,
      cards: section.projects.map((project, projectIndex) => ({
        key: project.slug,
        href: localizedPath(locale, `/projects/${project.slug}`),
        image: getProjectImage(project, locale),
        thumb: project.slug === 'sound-manna' ? 'ensemble' as const : project.slug === 'corrective-impulse-response' ? 'contain' as const : undefined,
        meta: projectMeta(project, locale),
        title: ko ? project.titleKo ?? project.title : project.title,
        eager: index === 0 && projectIndex < 2,
      })),
    })),
    {
      // Software made for production work. The pages keep their /music-production/ URLs.
      id: 'production-tools',
      number: String(site.sections.length + 1).padStart(2, '0'),
      focus: copy.tools.focus,
      title: copy.tools.title,
      question: copy.tools.question,
      cards: musicProduction.software.map(tool => {
        const project = allProjects.find(item => item.slug === tool.projectSlug);
        return {
          key: tool.name,
          href: softwareHref(tool, locale),
          external: Boolean(tool.href),
          image: tool.image,
          thumb: tool.image.endsWith('.svg') ? 'icon' as const : undefined,
          meta: project ? projectMeta(project, locale) : [],
          title: project ? (ko ? project.titleKo ?? project.title : project.title) : tool.name,
        };
      }),
    },
  ];

  return <PageShell locale={locale} path="/projects">
    <div className="projects-page">
      <h1 className="sr-only">{copy.title}</h1>

      {/* The flow at a glance, as on the home page: four steps that jump to their sections. */}
      <nav className="projects-flow" aria-label={ko ? '연구 흐름' : 'Research flow'}>
        <ol>{steps.map(step => <li key={step.id}>
          <a href={`#${step.id}`}>
            <span className="projects-flow-focus">{step.focus || step.title}</span>
          </a>
        </li>)}</ol>
      </nav>

      <div className="projects-grid">
      {steps.map(step => <section className="projects-strand" id={step.id} key={step.id} aria-labelledby={`${step.id}-title`}>
        <div className="projects-strand-head">
          <div className="projects-strand-heading">
            <span className="projects-strand-number" aria-hidden="true">{step.number}</span>
            <h2 id={`${step.id}-title`}>{step.title}</h2>
          </div>
          <p className="projects-strand-question">{step.question}</p>
        </div>
        <ul className="projects-list">{step.cards.map(card => <ProjectRow key={card.key} card={card} />)}</ul>
      </section>)}
      </div>
    </div>
  </PageShell>;
}
