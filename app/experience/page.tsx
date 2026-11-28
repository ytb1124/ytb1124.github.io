import { PageIntro } from '../components/page-intro';
import { PageShell } from '../components/site';
import { localizedPath, site } from '../data/site';
import { koreanExperience } from '../data/korean';

export const dynamic = 'force-static';

export default function ExperiencePage({ locale = 'en' as const }: { locale?: 'en' | 'ko' }) {
  const ko = locale === 'ko';
  const copy = site.pageContent[locale].experience;
  const exp = ko ? { ...site.experience, ...koreanExperience } : site.experience;
  return <PageShell locale={locale} path="/experience">
    <div className="experience-essential overview-page">
      <PageIntro eyebrow={copy.eyebrow} title={exp.title}
        aside={<div className="cv-downloads">
          <a className="pill-link" href={site.socials.cv} target="_blank" rel="noopener noreferrer">{ko ? 'CV 보기 (PDF)' : 'View CV (PDF)'}</a>
          <a className="pill-link" href={site.socials.cvWord} download>{ko ? 'Word 다운로드' : 'Download Word'}</a>
        </div>}
      />
      <section className="education-line education-programs" aria-label={ko ? '학력' : 'Education'}>
        <strong>{copy.school}</strong>
        <ul>{exp.education.map(([,degree,period]) => <li key={degree}>{degree} <span>· {period}</span></li>)}</ul>
        <p>{copy.admission}</p>
      </section>
      <section className="career-highlights" aria-labelledby="career-heading">
        <h2 id="career-heading">{ko ? '주요 경력' : 'Selected experience'}</h2>
        {copy.highlights.map(([period,role,org,description]) => <article className="career-line" key={role}><time>{period}</time><div><h3>{role}</h3><span>{org}</span></div><p>{description}</p></article>)}
        <a className="text-link career-work-link" href={localizedPath(locale,'/music-production')}>{ko ? '공연과 음악 제작 작업 보기 →' : 'See my sound and music work →'}</a>
      </section>
      <p className="experience-publications-link"><a className="text-link" href={localizedPath(locale,'/publications')}>{ko ? '논문과 발표 보기 →' : 'See publications and presentations →'}</a></p>
      <section className="experience-extra"><h2 className="always-visible-heading">{ko ? '기타 경력 · 장학금 · 자격' : 'Other experience, scholarships & qualifications'}</h2>
        <div className="extra-columns"><section><h3>{ko ? '기타 경력' : 'Other experience'}</h3><ul>
          <li><strong>{copy.churchRole}</strong><span>{copy.churchDescription}</span></li>
          <li><strong>{copy.listeningRole}</strong><span>{copy.listeningDescription} <a className="text-link" href="https://doi.org/10.1038/s44384-026-00059-4" target="_blank" rel="noopener noreferrer">{ko ? '관련 논문 ↗' : 'Related paper ↗'}</a></span></li>
          <li><strong>{copy.tutorRole}</strong><span>{copy.tutorDescription}</span></li>
          <li><strong>{copy.militaryRole}</strong><span>{copy.militaryDescription}</span></li>
        </ul></section><section><h3>{ko ? '장학금' : 'Scholarships'}</h3><ul>{exp.scholarships.map(([name,org,year]) => <li key={name}><strong>{name}</strong><span>{org} · {year}</span></li>)}</ul></section><section><h3>{ko ? '자격과 교육' : 'Certifications & training'}</h3><ul>{exp.licenses.map(([name,org,year]) => <li key={name}><strong>{name}</strong><span>{org} · {year}</span></li>)}</ul></section></div>
      </section>
    </div>
  </PageShell>;
}
