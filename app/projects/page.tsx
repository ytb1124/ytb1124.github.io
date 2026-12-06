import { PageIntro } from '../components/page-intro';
import { PortfolioImage } from '../components/portfolio-image';
import { PageShell } from '../components/site';
import { musicProduction, softwareHref } from '../data/music-production';
import { allProjects, getProjectCardCopy, getProjectImage, localizedPath, site, type Locale, type Project } from '../data/site';
import narrative from '../../content/home-narrative.json';
import './projects.css';

export const dynamic = 'force-static';

type Card = {
  key: string;
  href: string;
  external?: boolean;
  image: string;
  thumb?: 'contain' | 'ensemble' | 'icon';
  year?: string;
  title: string;
  description?: string;
  eager?: boolean;
};

type Step = { id: string; number?: string; focus: string; title: string; question?: string; cards: Card[] };

function ProjectRow({ card, tool = false }: { card: Card; tool?: boolean }) {
  const titleParts = card.key === 'sound-manna' ? /^(.*?)\s+(\(.+\))$/.exec(card.title) : null;
  const sizes = tool
    ? 'clamp(76px, 12vw, 128px)'
    : '(max-width: 640px) clamp(72px, 22vw, 104px), (max-width: 980px) 128px, clamp(84px, 9vw, 116px)';
  return <li>
    <a className="projects-row" href={card.href} {...(card.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <div className={`projects-thumb${card.thumb ? ` is-${card.thumb}` : ''}`}>
        <PortfolioImage src={card.image} alt="" width={1200} height={750} sizes={sizes} loading={card.eager ? 'eager' : 'lazy'} />
      </div>
      <div className="projects-copy">
        {card.year && <p className="projects-meta">{card.year}</p>}
        <h3 className="projects-name">{titleParts
          ? <>{titleParts[1]}{' '}<span className="projects-name-note">{titleParts[2]}</span></>
          : card.title}</h3>
        {card.description && <p className="projects-description">{card.description}</p>}
      </div>
      <span className="projects-arrow" aria-hidden="true">{card.external ? '↗' : '→'}</span>
    </a>
  </li>;
}

function projectYear(project: Project, locale: Locale) {
  return `${project.year}${project.ongoing ? (locale === 'ko' ? '–현재' : '–Present') : ''}`;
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
      cards: section.projects.map((project, projectIndex): Card => {
        const { title } = getProjectCardCopy(project, locale);
        return {
          key: project.slug,
          href: localizedPath(locale, `/projects/${project.slug}`),
          image: getProjectImage(project, locale),
          thumb: project.slug === 'sound-manna' ? 'ensemble' : project.slug === 'corrective-impulse-response' ? 'contain' : undefined,
          year: projectYear(project, locale),
          title,
          eager: index === 0 && projectIndex < 2,
        };
      }),
    })),
    {
      // Software made for production work. The pages keep their /music-production/ URLs.
      id: 'production-tools',
      focus: copy.tools.focus,
      title: copy.tools.title,
      cards: musicProduction.software.map(tool => {
        const project = allProjects.find(item => item.slug === tool.projectSlug);
        return {
          key: tool.name,
          href: softwareHref(tool, locale),
          external: Boolean(tool.href),
          image: tool.image,
          thumb: tool.image.endsWith('.svg') ? 'icon' as const : undefined,
          year: project ? projectYear(project, locale) : undefined,
          title: project ? getProjectCardCopy(project, locale).title : tool.name,
          description: tool.description[locale],
        };
      }),
    },
  ];

  return <PageShell locale={locale} path="/projects">
    <div className="projects-page">
      <PageIntro title={copy.title}
        action={<nav className="projects-flow" aria-label={ko ? '연구 흐름' : 'Research flow'}>
          <ol>{steps.map(step => <li key={step.id}>
            <a href={`#${step.id}`}>
              {step.number && <span className="projects-flow-number">{step.number}</span>}
              <span className="projects-flow-focus">{step.focus || step.title}</span>
            </a>
          </li>)}</ol>
        </nav>}
      />

      <div className="projects-grid">
        {steps.map(step => {
          const isTools = step.id === 'production-tools';
          return <section className="projects-strand" id={step.id} key={step.id} aria-labelledby={`${step.id}-title`}>
            <div className="projects-strand-head">
              <div className="projects-strand-heading">
                <span className="projects-strand-number" aria-hidden="true">{step.number ?? '+'}</span>
                <h2 id={`${step.id}-title`}>{step.title}</h2>
              </div>
              {step.question && <p className="projects-strand-question">{step.question}</p>}
            </div>
            <ul className={isTools ? 'projects-list projects-tools-grid' : 'projects-list'}>
              {step.cards.map(card => <ProjectRow key={card.key} card={card} tool={isTools} />)}
              {isTools && !step.cards.some(card => card.key === 'Morendo') && <li className="projects-tool-preview">
                <div>
                  <h3 className="projects-name">Morendo</h3>
                  <p className="projects-description">{ko ? '추가 예정' : 'Coming soon'}</p>
                </div>
              </li>}
            </ul>
          </section>;
        })}
      </div>
    </div>
  </PageShell>;
}
