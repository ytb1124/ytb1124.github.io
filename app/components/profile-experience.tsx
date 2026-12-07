import { koreanExperience } from '../data/korean';
import { localizedPath, site, type Locale } from '../data/site';
import { ProfileChapters } from './profile-chapters';

export function ProfileExperience({ locale, expandAll, collapseAll }: {
  locale: Locale;
  expandAll: string;
  collapseAll: string;
}) {
  const ko = locale === 'ko';
  const copy = site.pageContent[locale].experience;
  const experience = ko ? { ...site.experience, ...koreanExperience } : site.experience;
  const chapters = [
    {
      id: 'experience-education',
      title: ko ? '학력' : 'Education',
      content: <>
        <p><strong>{copy.school}</strong></p>
        <ul className="profile-experience-items">
          {experience.education.map(([, degree, period]) => <li key={degree}>{degree} <span>· {period}</span></li>)}
        </ul>
        <p>{copy.admission}</p>
        <p className="profile-chapter-links">
          <a href={site.socials.cv} target="_blank" rel="noopener noreferrer">{ko ? 'CV 보기 (PDF)' : 'View CV (PDF)'} ↗</a>
        </p>
      </>,
    },
    {
      id: 'experience-work',
      title: ko ? '음향 실무와 연구' : 'Audio Work & Research',
      content: <>
        <ul className="profile-experience-items">
          {copy.highlights.map(([period, role, organization, description]) =>
            <li key={role}>
              <strong>{role}</strong>
              <span>{organization} · {period}</span>
              <p>{description}</p>
            </li>)}
        </ul>
        <p className="profile-chapter-links">
          <a href={localizedPath(locale, '/music-production')}>{ko ? '공연과 음악 제작 작업 보기 →' : 'See my sound and music work →'}</a>
        </p>
      </>,
    },
    {
      id: 'experience-other',
      title: ko ? '그 외 활동' : 'Additional Roles',
      content: <>
        <ul className="profile-experience-items">
          <li><strong>{copy.churchRole}</strong><p>{copy.churchDescription}</p></li>
          <li>
            <strong>{copy.listeningRole}</strong>
            <p>{copy.listeningDescription} <a className="text-link" href="https://doi.org/10.1038/s44384-026-00059-4"
              target="_blank" rel="noopener noreferrer">{ko ? '관련 논문 ↗' : 'Related paper ↗'}</a></p>
          </li>
          <li><strong>{copy.tutorRole}</strong><p>{copy.tutorDescription}</p></li>
          <li><strong>{copy.militaryRole}</strong><p>{copy.militaryDescription}</p></li>
        </ul>
        <p className="profile-chapter-links">
          <a href={localizedPath(locale, '/publications')}>{ko ? '논문과 발표 보기 →' : 'See publications and presentations →'}</a>
        </p>
      </>,
    },
    {
      id: 'experience-scholarships',
      title: ko ? '장학금' : 'Scholarships',
      content: <ul className="profile-experience-items">
        {experience.scholarships.map(([name, organization, year]) =>
          <li key={name}><strong>{name}</strong><span>{organization} · {year}</span></li>)}
      </ul>,
    },
    {
      id: 'experience-awards',
      title: ko ? '수상' : 'Awards',
      content: <ul className="profile-experience-items">
        {experience.awards.map(([name, organization, year]) =>
          <li key={name}><strong>{name}</strong><span>{organization} · {year}</span></li>)}
      </ul>,
    },
    {
      id: 'experience-certifications',
      title: ko ? '자격과 교육' : 'Certifications & Training',
      content: <ul className="profile-experience-items">
        {experience.licenses.map(([name, organization, year]) =>
          <li key={name}><strong>{name}</strong><span>{organization} · {year}</span></li>)}
      </ul>,
    },
  ];

  return <ProfileChapters id="experience" title={ko ? '경력' : 'Experience'} chapters={chapters}
    expandAll={expandAll} collapseAll={collapseAll}/>;
}
