'use client';

import { PortfolioImage } from './portfolio-image';
import { VideoPoster } from './video-poster';
import { useEffect, useRef, useState } from 'react';
import { projectSummaries } from '../data/project-summaries';
import { getProjectImage, getProjectSummary, Locale, localizedPath, Project, site, projectStatusLabel } from '../data/site';

type NavItem = { label: string; koreanLabel: string; path: string; shortLabel?: string; external?: boolean };

const navigation: NavItem[] = [
  { label: 'About', koreanLabel: '소개', path: '/profile' },
  { label: 'Projects', koreanLabel: '프로젝트', path: '/projects' },
  { label: 'Music', koreanLabel: '음악', path: '/music-production' },
  { label: 'Publications', shortLabel: 'Papers', koreanLabel: '논문·발표', path: '/publications' },
  { label: 'CV', koreanLabel: 'CV', path: site.socials.cv, external: true },
];

function NavigationLabel({ item, locale }: { item: NavItem; locale: Locale }) {
  if (locale === 'ko') return item.koreanLabel;
  if (!item.shortLabel) return item.label;
  return <><span className="nav-full">{item.label}</span><span className="nav-short">{item.shortLabel}</span></>;
}

const koreanCategories: Record<string, string> = {
  'ACOUSTICS SYSTEM': '공간 음향 시스템',
  'SPATIAL AUDIO RESEARCH': '공간 음향 연구',
  'IMMERSIVE AUDIO': '몰입형 오디오',
  'NETWORK AUDIO': '네트워크 오디오',
  'INTERACTIVE INSTRUMENT': '인터랙티브 악기',
  'AI MUSIC TOOL': 'AI 음악 도구',
  'ACCESSIBLE MUSIC TECHNOLOGY': '접근 가능한 음악 기술',
};

/** `section` marks the menu item for a page whose URL sits under another one. */
export function Header({ locale, path = '/', section }: { locale: Locale; path?: string; section?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    // --header-fade lets the home header darken gradually instead of switching at 40px.
    const update = () => {
      setScrolled(window.scrollY > 40);
      headerRef.current?.style.setProperty('--header-fade', String(Math.min(1, window.scrollY / (window.innerHeight * .7))));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const englishPath = path || '/';
  const koreanPath = `/ko${englishPath === '/' ? '/' : englishPath}`;
  // Switching language keeps the reader at the same section.
  const keepHash = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!window.location.hash) return;
    event.preventDefault();
    window.location.assign(event.currentTarget.pathname + window.location.hash);
  };
  return (
    <header ref={headerRef} className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="brand-group">
        <a className="brand" href={localizedPath(locale, '/')}>{locale==='ko'?'유태빈':site.name}</a>
        <nav className="language-toggle" aria-label={locale === 'ko' ? '언어 선택' : 'Language'}>
          <a href={englishPath} lang="en" hrefLang="en" data-visit-label="영어 페이지 열기" aria-current={locale === 'en' ? 'true' : undefined} onClick={keepHash}>EN</a>
          <span aria-hidden="true">·</span>
          <a href={koreanPath} lang="ko" hrefLang="ko" data-visit-label="한국어 페이지 열기" aria-current={locale === 'ko' ? 'true' : undefined} onClick={keepHash}>KO</a>
        </nav>
      </div>
      <nav className="desktop-nav" aria-label={locale === 'ko' ? '주요 메뉴' : 'Primary navigation'}>
        {navigation.map(item=>{
          const current = section ?? path;
          const active = !item.external && (current === item.path || current.startsWith(`${item.path}/`));
          return (
            <a
              key={item.label}
              className={active ? 'is-active' : ''}
              aria-current={active ? 'page' : undefined}
              href={item.external ? item.path : localizedPath(locale, item.path)}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
            >
              <NavigationLabel item={item} locale={locale}/>
            </a>
          );
        })}
      </nav>
    </header>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="site-footer">
      <div className="footer-simple">
        <nav className="footer-pages" aria-label={locale === 'ko' ? '하단 메뉴' : 'Footer navigation'}>
          {navigation.map(item => <a key={item.label} href={item.external ? item.path : localizedPath(locale, item.path)}
            {...(item.external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>
            <NavigationLabel item={item} locale={locale}/>
          </a>)}
        </nav>
        <nav className="footer-socials" aria-label={locale === 'ko' ? '연락처와 소셜 미디어' : 'Contact and social links'}>
          <a href={localizedPath(locale, '/contact')}>{locale === 'ko' ? '연락처' : 'Contact'}</a>
          <a href={site.socials.instagram}>Instagram</a>
          <a href={site.socials.linkedin}>LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}

export function PageShell({ children, locale, path, section }: { children: React.ReactNode; locale: Locale; path?: string; section?: string }) {
  return <div lang={locale} className={`site-frame locale-${locale}${path==='/'?' is-home':''}`}><Header locale={locale} path={path} section={section} /><main>{children}</main><Footer locale={locale} /></div>;
}

export function HeroTitle({ children, className = '', locale = 'en' }: { children: React.ReactNode; className?: string; locale?: Locale }) {
  const projectClass = children === 'Projects' ? 'projects-title' : '';
  return <section className={`page-title ${projectClass} ${className}`}><span className="page-kicker">{locale === 'ko' ? '유태빈 / 포트폴리오' : 'TAEBIN YOO / PORTFOLIO'}</span><h1>{children}</h1></section>;
}

export function ProjectCard({ project, locale, compact=false, eager=false }: { project: Project; locale: Locale; compact?:boolean; minimal?:boolean; eager?:boolean }) {
  const localizedQuestion = projectSummaries[project.slug]?.[locale]?.question ?? project.question;
  const summary = getProjectSummary(project, locale);

  return (
    <a className="project-card-link" href={localizedPath(locale, `/projects/${project.slug}`)} aria-label={locale==='ko'?(project.titleKo??project.title):project.title}>
      <article className={`project-card${compact?' is-compact':''}`}>
        <div className={`project-media${project.slug==='sound-manna'?' ensemble-thumbnail':''}${project.slug==='corrective-impulse-response'?' localized-thumbnail':''}`}><PortfolioImage src={getProjectImage(project,locale)} alt="" width={1200} height={800}
          sizes={compact ? '(max-width: 480px) 96px, (max-width: 1100px) 45vw, 285px' : '(max-width: 1100px) 45vw, 560px'}
          loading={compact || eager ? 'eager' : 'lazy'} fetchPriority={compact || eager ? 'low' : undefined} /></div>
        <div className="project-copy">
          <div className="project-meta"><span>{project.year}{project.ongoing && (locale === 'ko' ? '–현재' : '–Present')}</span><span>{locale === 'ko' ? (koreanCategories[project.category] ?? project.category) : project.category}</span></div>
          <h3>{locale==='ko'?(project.titleKo??project.title):project.title}</h3>
          {project.status && <span className="project-status">{projectStatusLabel(project.status,locale)}</span>}
          <p className="project-question">{localizedQuestion}</p>
          {summary && <p className="project-result">{summary}</p>}
        </div>
      </article>
    </a>
  );
}

export function YoutubeEmbed({ playlist = false, url, locale = 'en', title }: { playlist?: boolean; url?: string; locale?: Locale; title?: string }) {
  let src = playlist
    ? 'https://www.youtube.com/embed/videoseries?list=PL_kWYUD-HpqlcTCfJSD_4k87kQdzyD4DZ'
    : 'https://www.youtube.com/embed/FkPcCPqDZV0';
  if (url) {
    try {
      const parsed = new URL(url);
      const list = parsed.searchParams.get('list');
      const video = parsed.hostname === 'youtu.be' ? parsed.pathname.slice(1) : parsed.searchParams.get('v');
      if (playlist && list) src = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(list)}`;
      if (!playlist && video) src = `https://www.youtube.com/embed/${encodeURIComponent(video)}`;
    } catch { /* Keep the current embed when the saved link is incomplete. */ }
  }
  const label = title ?? (locale === 'ko' ? '유태빈 영상' : 'Taebin Yoo video');
  if (!playlist) return <div className="video-frame"><VideoPoster src={src} title={label} locale={locale}/></div>;
  return <div className="video-frame"><iframe src={src} title={label} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>;
}
