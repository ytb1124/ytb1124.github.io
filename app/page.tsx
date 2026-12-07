import Image from 'next/image';
import { Fragment } from 'react';
import { PageShell } from './components/site';
import { FitToLines } from './components/fit-to-lines';
import { StrandProject } from './components/strand-project';
import { WaterShader } from './components/water-shader';
import { allProjects, Locale, localizedPath, site } from './data/site';
import narrative from '../content/home-narrative.json';
import './home.css';

export default function HomePage({ locale = 'en' as Locale }: { locale?: Locale }) {
  const home = locale === 'ko' ? site.koreanHome : site.home;
  const copy = narrative[locale];
  return (
    <PageShell locale={locale} path="/">
      <div className="home-hero-intro">
        <div className="home-hero-water" aria-hidden="true">
          <WaterShader />
        </div>
        <section className="home-hero">
          <h1 lang="en">{home.hero.split('\n').map(line => <span key={line}>{line}</span>)}</h1>
          <a className="hero-orb" href="#at-a-glance" aria-label={locale === 'ko' ? '짧은 소개 보기' : 'A little about me'} />
        </section>
        <section className="home-brief" id="at-a-glance" aria-labelledby="home-intro-title">
          <div className="home-brief-portrait">
            <Image
              src={site.assets.homePortrait}
              alt={locale === 'ko' ? '유태빈' : 'Taebin Yoo'}
              width={720}
              height={960}
              loading="lazy"
            />
          </div>
          <FitToLines className="home-brief-copy">
            <h2 id="home-intro-title">{locale === 'ko' ? '유태빈' : site.name}</h2>
            <p className="home-brief-role">{home.role}</p>
            <p>{home.intro.map((phrase, index) => <span key={phrase}>{index > 0 && ' '}<span className="home-brief-phrase">{phrase}</span></span>)}</p>
            <div className="home-brief-bottom">
              <a href={localizedPath(locale, '/profile')}>{copy.aboutLink}</a>
            </div>
          </FitToLines>
        </section>
      </div>

      <section className="home-inquiry home-research" aria-labelledby="home-projects-title">
        <div className="section-head">
          <h2 id="home-projects-title">{locale === 'ko' ? '연구와 프로젝트' : 'Research & Projects'}</h2>
          <a href={localizedPath(locale, '/projects')}>{locale === 'ko' ? '모든 프로젝트 보기 →' : 'View All Projects →'}</a>
        </div>
        <ol className="home-inquiry-path">
          {copy.steps.map((step, index) => (
            <li key={step.title}>
              {/* Number and keyword share one line. */}
              <div className="home-inquiry-marker"><span className="home-inquiry-number">{String(index + 1).padStart(2, '0')}</span><span className="home-inquiry-focus">{step.focus}</span></div>
              <h3>{step.title}</h3>
              <h4>{step.question}</h4>
              <div className="home-strand-projects">
                {step.links.map(link => allProjects.find(project => project.slug === link.slug)).filter(project => project !== undefined).map(project => <StrandProject key={project.slug} project={project} locale={locale} />)}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-closing" aria-labelledby="home-story-title">
        <div className="home-story">
          <div className="home-story-copy">
            <h2 id="home-story-title">
              {home.quote.split('\n').filter(Boolean).map((line, index) => <span key={index}>
                {locale === 'en' && index === 1 ? line.split(/(?<=,) /).map((phrase, part) => <Fragment key={part}>
                  {part > 0 && ' '}<span className="home-closing-phrase">{phrase}</span>
                </Fragment>) : line}
              </span>)}
            </h2>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
