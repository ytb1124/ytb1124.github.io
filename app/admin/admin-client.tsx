'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { PORTFOLIO_API as API } from '../../lib/portfolio-visits';
import { PortfolioVisits } from './portfolio-visits';

const paths = {
  site: 'content/site.json',
  projects: 'content/projects.json',
  korean: 'content/korean.json',
  summaries: 'content/project-summaries.json',
  activities: 'content/activities.json',
  musicProduction: 'content/music-production.json',
} as const;

type Documents = Record<string, any>;
type Asset = { path: string; base64: string };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-|-$/g, '') || `item-${Date.now()}`;
}

function move<T>(items: T[], index: number, direction: -1 | 1) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

// Uploaded photos have no address until they are deployed, so show the local copy.
const AssetPreviews = createContext<Record<string, string>>({});

const tabs = [
  ['pages', '페이지·사진'], ['projects', '프로젝트'], ['experience', '경력'], ['production', '음악 제작'], ['visits', '방문 기록'],
] as const;
type Tab = (typeof tabs)[number][0];

function Icon({ name }: { name: 'up' | 'down' }) {
  return <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={name === 'up' ? 'M8 13V3M3.5 7.5 8 3l4.5 4.5' : 'M8 3v10M3.5 8.5 8 13l4.5-4.5'} />
  </svg>;
}

function Field({ label, value, onChange, compact = false }: { label: string; value: string; onChange: (value: string) => void; compact?: boolean }) {
  // Decided once. Swapping the element while typing would drop the focus.
  const [multiline] = useState(!compact && (value.length > 70 || value.includes('\n')));
  return <label className="admin-field"><span>{label}</span>{multiline
    ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={Math.min(10, Math.max(3, value.split('\n').length + 2))} />
    : <input value={value} onChange={(event) => onChange(event.target.value)} />}</label>;
}

/** Edits the page address. Renaming on every key would rebuild the open card. */
function SlugField({ value, taken, onChange }: { value: string; taken: string[]; onChange: (value: string) => void }) {
  const [draft, setDraft] = useState(value);
  return <label className="admin-field"><span>페이지 주소</span><input value={draft} spellCheck={false}
    onChange={(event) => setDraft(event.target.value)}
    onBlur={() => {
      const next = slugify(draft);
      if (next !== value && taken.includes(next)) { alert(`/projects/${next} 주소는 다른 프로젝트가 쓰고 있습니다.`); setDraft(value); return; }
      setDraft(next);
      if (next !== value) onChange(next);
    }} /></label>;
}

function ButtonRow({ index, length, onMove, onDelete, question = '이 항목을 삭제할까요?' }: { question?: string; index: number; length: number; onMove: (direction: -1 | 1) => void; onDelete: () => void }) {
  return <div className="admin-row-actions">
    <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label="위로 이동"><Icon name="up" /></button>
    <button type="button" disabled={index === length - 1} onClick={() => onMove(1)} aria-label="아래로 이동"><Icon name="down" /></button>
    <button type="button" className="danger" onClick={() => { if (!question || confirm(question)) onDelete(); }}>삭제</button>
  </div>;
}

function StringList({ label, values, onChange }: { label: string; values: string[]; onChange: (values: string[]) => void }) {
  return <section className="admin-subsection"><h3>{label}</h3>{values.map((value, index) => <div className="admin-list-item" key={index}>
    <textarea aria-label={`${label} ${index + 1}`} value={value} onChange={(event) => { const next = [...values]; next[index] = event.target.value; onChange(next); }} rows={4} />
    <ButtonRow index={index} length={values.length} onMove={(direction) => onChange(move(values, index, direction))} onDelete={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))} question={value.trim() ? '이 문단을 삭제할까요?' : ''} />
  </div>)}<button type="button" className="secondary" onClick={() => onChange([...values, ''])}>문단 추가</button></section>;
}

function ImageEditor({ label, value, onChange, queueAsset, removeAsset }: { label: string; value: string; onChange: (value: string) => void; queueAsset: (file: File, onReady: (path: string) => void) => void; removeAsset: (path: string) => void }) {
  const previews = useContext(AssetPreviews);
  return <div className="admin-image-field"><span>{label}</span>{value && <img src={previews[value] ?? value} alt="" loading="lazy" />}
    <div><label className="upload-button">사진 선택<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) queueAsset(file, onChange); event.target.value = ''; }} /></label>
    {value && <button type="button" className="danger" onClick={() => { if (!confirm('이 사진을 제거할까요?')) return; removeAsset(value); onChange(''); }}>사진 제거</button>}</div>
  </div>;
}

function GalleryEditor({ values, onChange, queueAsset, removeAsset }: { values: string[]; onChange: (values: string[]) => void; queueAsset: (file: File, onReady: (path: string) => void) => void; removeAsset: (path: string) => void }) {
  const previews = useContext(AssetPreviews);
  return <section className="admin-subsection"><h3>사진 갤러리</h3><div className="admin-gallery-list">{values.map((value, index) => <div className="admin-gallery-item" key={`${value}-${index}`}><img src={previews[value] ?? value} alt="" loading="lazy" /><ButtonRow question="이 사진을 갤러리에서 뺄까요?" index={index} length={values.length} onMove={(direction) => onChange(move(values, index, direction))} onDelete={() => { removeAsset(value); onChange(values.filter((_, itemIndex) => itemIndex !== index)); }} /></div>)}</div>
    <label className="upload-button">사진 추가<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) queueAsset(file, (path) => onChange([...values, path])); event.target.value = ''; }} /></label>
  </section>;
}

function TripleList({ label, values, onChange }: { label: string; values: string[][]; onChange: (values: string[][]) => void }) {
  return <section className="admin-subsection"><h3>{label}</h3>{values.map((row, index) => <div className="admin-triple" key={index}>
    {row.map((value, column) => <input key={column} aria-label={`${label} ${index + 1}번째 줄 ${column + 1}번째 칸`} value={value} onChange={(event) => { const next = clone(values); next[index][column] = event.target.value; onChange(next); }} />)}
    <ButtonRow index={index} length={values.length} onMove={(direction) => onChange(move(values, index, direction))} onDelete={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))} question={row.some(value => value.trim()) ? '이 항목을 삭제할까요?' : ''} />
  </div>)}<button type="button" className="secondary" onClick={() => onChange([...values, ['', '', '']])}>항목 추가</button></section>;
}

const contentLabels: Record<string, string> = {
  en: 'English', ko: '한국어', profile: '소개', projects: '프로젝트 상단', experience: '경력 요약', contact: '연락처', music: '음악 제작 소개',
  intro: '소개 문장', originTitle: '연구 계기 제목', origin: '연구 계기', futureTitle: '앞으로의 연구 제목', future: '앞으로의 연구',
  storyTitle: 'My story 제목', storySections: '이야기 소제목', eyebrow: '상단 작은 문구', title: '제목', progressionTitle: '질문 흐름 제목', stages: '질문별 라벨',
  school: '학교', degree: '학위·전공', period: '기간', gpa: '학점', highlights: '주요 경력 — 기간 / 역할 / 소속 / 설명',
  writingAuthor: '논문·매거진 저자', writingAward: '논문 수상',
  paperTitle: '논문 제목', paperYear: '발표 연도', paperVenue: '학술대회명', paperCitation: '학회 정보',
  magazineTitle: '매거진 글 제목', magazineYear: '기고 연도', magazineVenue: '매거진명', magazineCitation: '권호·쪽수·발행처',
  churchRole: '교회 음향 경력', churchDescription: '교회 음향 경력 설명', tutorRole: '교육 경력', tutorDescription: '교육 경력 설명',
  militaryRole: '군 복무 경력', militaryDescription: '군 복무 설명', location: '활동 지역',
  problem: '출발한 질문', design: '설계·제작한 것', analysis: '분석한 것', tools: '외부 도구와 AI',
  label: '링크 문구', href: '링크 주소',
  pastLabel: '과거 제목', past: '과거', nowLabel: '현재 제목', now: '현재', nextLabel: '미래 제목', next: '미래',
};

// Keys shown on their own, where the same key can mean something else in contentLabels.
const homeLabels: Record<string, string> = {
  hero: '첫 화면 문구', intro: '소개 문장', credentials: '이력 요약', role: '역할', disciplines: '분야', quote: '인용문', quoteEnd: '인용문 끝부분',
};
const contactLabels: Record<string, string> = {
  phone: '전화번호', phoneHref: '전화 링크', address: '주소', email: '이메일', emailHref: '이메일 링크', kakao: '카카오톡',
};
const summaryLabels: Record<string, string> = {
  question: '질문', situation: '상황', situationLink: '상황에 붙는 링크', task: '과제', action: '실행', result: '결과',
  system: '시스템', methods: '방법', next: '다음 단계', limitation: '한계', lesson: '배운 점',
};
const experienceLabels: Record<string, string> = { education: '학력', licenses: '자격증', scholarships: '장학금' };

function EditableContent({ label, value, onChange }: { label: string; value: any; onChange: (value: any) => void }) {
  if (typeof value === 'string') return <Field label={label} value={value} onChange={onChange}/>;
  if (Array.isArray(value)) return <section className="admin-subsection"><h3>{label}</h3>{value.map((item, index) =>
    <EditableContent key={index} label={String(index + 1)} value={item} onChange={(next) => { const items = [...value]; items[index] = next; onChange(items); }}/>
  )}</section>;
  return <section className="admin-subsection"><h3>{label}</h3>{Object.entries(value ?? {}).map(([key, item]) =>
    <EditableContent key={key} label={contentLabels[key] ?? key} value={item} onChange={(next) => onChange({ ...value, [key]: next })}/>
  )}</section>;
}

export function AdminClient() {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('ytb1124');
  const [password, setPassword] = useState('');
  const [csrf, setCsrf] = useState('');
  const [documents, setDocuments] = useState<Documents | null>(null);
  const [revision, setRevision] = useState('');
  const [tab, setTab] = useState<Tab>('pages');
  const [saved, setSaved] = useState('');
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const tabList = useRef<HTMLElement>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [deletions, setDeletions] = useState<string[]>([]);
  const [message, setNotice] = useState('');
  const [failed, setFailed] = useState(false);
  const [previewKey, setPreviewKey] = useState('');
  const [busy, setBusy] = useState(true);
  const [editorKey, setEditorKey] = useState(0);
  // A renamed project keeps its first key, so its card stays open.
  const [projectKeys, setProjectKeys] = useState<Record<string, string>>({});
  const [activitySearch, setActivitySearch] = useState('');

  const setMessage = (text: string, isError = false) => { setNotice(text); setFailed(isError); };

  const current = useMemo(() => documents ? JSON.stringify(documents) : '', [documents]);
  const dirty = Boolean(documents) && (current !== saved || assets.length > 0 || deletions.length > 0);

  // The tab is part of the address, so reloading or going back keeps the place.
  useEffect(() => {
    const read = () => {
      const name = location.hash.slice(1);
      setTab(tabs.find(([key]) => key === name)?.[0] ?? 'pages');
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  useEffect(() => {
    tabList.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [tab, authenticated, documents === null]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const openTab = (next: Tab) => {
    if (next === tab) return;
    if (!busy && !failed) setMessage('');
    location.hash = next;
    window.scrollTo({ top: 0 });
  };

  const discard = () => {
    if (!confirm('저장하지 않은 변경을 모두 되돌릴까요?')) return;
    setDocuments(JSON.parse(saved)); setAssets([]); setDeletions([]); setMessage('');
    // Text boxes keep their own drafts, so build them again from the saved text.
    setEditorKey((key) => key + 1);
  };

  const updateDocument = (path: string, updater: (document: any) => void) => setDocuments((current) => {
    if (!current) return current;
    const next = clone(current);
    updater(next[path]);
    return next;
  });

  const loadContent = async (sessionCsrf = csrf) => {
    setBusy(true);
    try {
      const response = await fetch(`${API}/content`, { credentials: 'include' });
      if (response.status === 401) { setAuthenticated(false); return; }
      if (!response.ok) throw new Error('Content request failed');
      const data = await response.json() as any;
      setDocuments(data.documents); setSaved(JSON.stringify(data.documents)); setRevision(data.revision);
      setAssets([]); setDeletions([]); setCsrf(sessionCsrf); setMessage('');
    } catch {
      setMessage('사이트 내용을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 시도해주세요.', true);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    fetch(`${API}/session`, { credentials: 'include' }).then(async (response) => {
      if (!response.ok) { setBusy(false); return; }
      const session = await response.json() as any; setAuthenticated(true); setCsrf(session.csrf); await loadContent(session.csrf);
    }).catch(() => setBusy(false));
  }, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage(''); setPreviewKey('');
    try {
      const response = await fetch(`${API}/login`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const data = await response.json() as any;
      if (!response.ok) { setMessage(data.error || '로그인할 수 없습니다.', true); return; }
      setAuthenticated(true); setPassword(''); setCsrf(data.csrf);
      // After an expired login, the unsaved edits are still here.
      if (!documents) await loadContent(data.csrf);
    } catch {
      setMessage('서버에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.', true);
    } finally {
      setBusy(false);
    }
  };

  const waitForDeployment = async (sha: string) => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      try {
        const response = await fetch(`https://api.github.com/repos/ytb1124/ytb1124.github.io/actions/runs?head_sha=${sha}&per_page=5`, { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json() as { workflow_runs?: { status: string; conclusion: string | null }[] };
          const run = data.workflow_runs?.[0];
          if (run?.status === 'completed' && run.conclusion === 'success') {
            setMessage('배포가 완료되었습니다.');
            setPreviewKey(`${sha.slice(0, 7)}-${Date.now()}`);
            setBusy(false);
            return;
          }
          if (run?.status === 'completed' && run.conclusion && run.conclusion !== 'success') {
            setMessage(run.conclusion === 'cancelled' ? '더 최근 저장이 감지되어 이 배포가 교체되었습니다. 페이지를 새로고침해 최신 상태를 확인하세요.' : 'GitHub Pages 배포가 실패했습니다. 잠시 후 다시 저장해주세요.', true);
            setBusy(false);
            return;
          }
          setMessage(run ? 'GitHub Pages에 배포 중입니다. 보통 2~3분 걸립니다.' : 'GitHub Pages 배포를 기다리는 중입니다…');
        }
      } catch { /* GitHub 상태 확인이 잠시 실패해도 저장된 커밋은 유지됩니다. */ }
      await new Promise((resolve) => setTimeout(resolve, 7500));
    }
    setMessage('내용은 저장됐지만 배포 확인이 오래 걸리고 있습니다. 약 5분 후 사이트를 다시 확인해주세요.');
    setBusy(false);
  };

  const save = async () => {
    if (!documents) return;
    setBusy(true); setMessage('저장하고 배포를 시작하는 중입니다…'); setPreviewKey('');
    let data: any;
    try {
      const response = await fetch(`${API}/content`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-Admin-CSRF': csrf }, body: JSON.stringify({ revision, documents, assets, deletions }) });
      data = await response.json();
      if (response.status === 401) {
        setAuthenticated(false); setMessage('로그인이 만료됐습니다. 다시 로그인하면 편집하던 내용이 그대로 있습니다.', true); setBusy(false);
        return;
      }
      if (!response.ok) { setMessage(data.error || '저장할 수 없습니다.', true); setBusy(false); return; }
    } catch {
      setMessage('저장하지 못했습니다. 편집한 내용은 그대로 있으니 인터넷 연결을 확인하고 다시 눌러주세요.', true); setBusy(false);
      return;
    }
    // Photos added while the request was running stay queued for the next save.
    setSaved(JSON.stringify(documents)); setRevision(data.revision);
    setAssets((queued) => queued.filter((asset) => !assets.includes(asset)));
    setDeletions((queued) => queued.filter((path) => !deletions.includes(path)));
    setMessage('저장했습니다. 사이트에 반영되기를 기다리는 중입니다…');
    await waitForDeployment(data.revision);
  };

  const queueAsset = (file: File, onReady: (path: string) => void) => {
    if (file.size > 8_000_000) { setMessage('사진 한 장은 8MB 이하로 올려주세요.', true); return; }
    const extension = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `/uploads/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ''))}.${extension}`;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result); const base64 = dataUrl.split(',')[1];
      setAssets((current) => [...current, { path: `public${path}`, base64 }]);
      setPreviews((current) => ({ ...current, [path]: dataUrl }));
      onReady(path);
    };
    reader.readAsDataURL(file);
  };

  const removeAsset = (path: string) => {
    if (assets.some((asset) => asset.path === `public${path}`)) {
      setAssets((current) => current.filter((asset) => asset.path !== `public${path}`));
    } else if (path.startsWith('/uploads/')) setDeletions((current) => [...new Set([...current, `public${path}`])]);
  };

  const addProject = () => setDocuments((current) => {
    if (!current) return current;
    const next = clone(current);
    const slug = `new-project-${Date.now()}`;
    next[paths.projects].push({ slug, year: new Date().getFullYear().toString(), category: 'Project', title: 'New Project', description: '', question: '', image: '', gallery: [], body: [] });
    next[paths.korean].projectBodies[slug] = [];
    next[paths.summaries][slug] = {
      en: { question: '', situation: '', task: '', action: '', result: '', next: '' },
      ko: { question: '', situation: '', task: '', action: '', result: '', next: '' },
    };
    next[paths.site].sections[0].projectSlugs.push(slug);
    return next;
  });

  const renameProject = (index: number, requestedSlug: string) => {
    const previous = documents?.[paths.projects][index].slug;
    setProjectKeys((keys) => ({ ...keys, [slugify(requestedSlug)]: keys[previous] ?? previous }));
    setDocuments((current) => {
    if (!current) return current;
    const next = clone(current);
    const oldSlug = next[paths.projects][index].slug;
    const newSlug = slugify(requestedSlug);
    next[paths.projects][index].slug = newSlug;
    for (const section of next[paths.site].sections) section.projectSlugs = section.projectSlugs.map((slug: string) => slug === oldSlug ? newSlug : slug);
    if (next[paths.korean].projectBodies[oldSlug] !== undefined) {
      next[paths.korean].projectBodies[newSlug] = next[paths.korean].projectBodies[oldSlug];
      delete next[paths.korean].projectBodies[oldSlug];
    }
    if (next[paths.summaries][oldSlug] !== undefined) {
      next[paths.summaries][newSlug] = next[paths.summaries][oldSlug];
      delete next[paths.summaries][oldSlug];
    }
    return next;
    });
  };

  const deleteProject = (index: number) => setDocuments((current) => {
    if (!current) return current;
    const next = clone(current);
    const [project] = next[paths.projects].splice(index, 1);
    for (const section of next[paths.site].sections) section.projectSlugs = section.projectSlugs.filter((slug: string) => slug !== project.slug);
    delete next[paths.korean].projectBodies[project.slug];
    delete next[paths.summaries][project.slug];
    return next;
  });

  const logout = async () => {
    if (dirty && !confirm('저장하지 않은 변경이 사라집니다. 로그아웃할까요?')) return;
    try {
      const response = await fetch(`${API}/logout`, { method: 'POST', credentials: 'include' });
      if (!response.ok) throw new Error('Logout failed');
    } catch {
      setMessage('로그아웃하지 못했습니다. 다시 시도해주세요.', true);
      return;
    }
    setAuthenticated(false); setDocuments(null); setAssets([]); setDeletions([]); setCsrf(''); setMessage('');
  };

  const activityMatches = useMemo(() => activitySearch.trim().toLowerCase(), [activitySearch]);

  if (!authenticated) return <main className="admin-login"><form onSubmit={login}><p>TAEBIN.LINK</p><h1>관리자 로그인</h1><label className="admin-field"><span>아이디</span><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label><label className="admin-field"><span>비밀번호</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label>{message && <div className="admin-message" data-error={failed} role="alert">{message}</div>}<button className="primary" disabled={busy}>{busy ? '확인 중…' : '로그인'}</button></form></main>;
  if (!documents) return <main className="admin-loading">{busy ? '사이트 내용을 불러오는 중입니다…' : <div role="alert">
    <p>{message}</p><button type="button" className="primary" onClick={() => loadContent()}>다시 불러오기</button>
  </div>}</main>;

  const site = documents[paths.site];
  const projects = documents[paths.projects] as any[];
  const korean = documents[paths.korean];
  const summaries = documents[paths.summaries];
  const activities = documents[paths.activities] as any[];
  const production = documents[paths.musicProduction];

  return <main className="admin-shell">
    <header className="admin-header"><h1>Portfolio Admin</h1><div><a href="/" target="_blank" rel="noopener">사이트 보기</a><button type="button" onClick={logout}>로그아웃</button></div></header>
    <nav className="admin-tabs" aria-label="관리 메뉴" ref={tabList}>{tabs.map(([key, label]) =>
      <button key={key} type="button" aria-current={tab === key ? 'page' : undefined} onClick={() => openTab(key)}>{label}</button>)}</nav>
    <PortfolioVisits active={tab === 'visits'} open={() => openTab('visits')} />

    <AssetPreviews.Provider value={previews}><div key={editorKey}>
    {tab === 'pages' && <div className="admin-panel">
      <h2>페이지·사진</h2>
      <details className="admin-card" open><summary><span>홈</span></summary><div className="admin-card-body"><div className="admin-columns"><section><h3>English</h3>{Object.keys(site.home).map((key)=><Field key={key} label={homeLabels[key] ?? key} value={site.home[key]} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.home[key]=value;})}/>)}</section><section><h3>한국어</h3>{Object.keys(site.koreanHome).map((key)=><Field key={key} label={homeLabels[key] ?? key} value={site.koreanHome[key]} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.koreanHome[key]=value;})}/>)}</section></div>
      <ImageEditor label="홈 프로필 사진" value={site.assets.homePortrait} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.assets.homePortrait=value;})} queueAsset={queueAsset} removeAsset={removeAsset}/>
      <EditableContent label="홈 · 과거 / 현재 / 미래" value={Object.fromEntries(Object.entries(site.overview).map(([locale, value]: [string, any]) => [locale, Object.fromEntries(['pastLabel','past','nowLabel','now','nextLabel','next'].map(key => [key, value[key]]))]))} onChange={(value)=>updateDocument(paths.site,(doc)=>{for(const locale of ['en','ko']) Object.assign(doc.overview[locale],value[locale]);})}/>
      <EditableContent label="페이지 소개와 연구 관심" value={Object.fromEntries(['en','ko'].map(locale => [locale,{profile:site.pageContent[locale].profile,contact:site.pageContent[locale].contact,music:site.pageContent[locale].music}]))} onChange={(value)=>updateDocument(paths.site,(doc)=>{for(const locale of ['en','ko']) Object.assign(doc.pageContent[locale],value[locale]);})}/>
      </div></details>
      <details className="admin-card"><summary><span>프로필</span></summary><div className="admin-card-body"><div className="admin-columns"><section><h3>English</h3><Field label="제목" value={site.profile.title} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.profile.title=value;})}/><StringList label="본문" values={site.profile.paragraphs} onChange={(values)=>updateDocument(paths.site,(doc)=>{doc.profile.paragraphs=values;})}/><StringList label="Education 본문" values={site.profile.educationParagraphs} onChange={(values)=>updateDocument(paths.site,(doc)=>{doc.profile.educationParagraphs=values;})}/></section><section><h3>한국어</h3><Field label="제목" value={korean.profile.title} onChange={(value)=>updateDocument(paths.korean,(doc)=>{doc.profile.title=value;})}/><StringList label="본문" values={korean.profile.paragraphs} onChange={(values)=>updateDocument(paths.korean,(doc)=>{doc.profile.paragraphs=values;})}/><StringList label="배움과 경험" values={korean.profile.educationParagraphs} onChange={(values)=>updateDocument(paths.korean,(doc)=>{doc.profile.educationParagraphs=values;})}/></section></div>
      <ImageEditor label="프로필 대표 사진" value={site.assets.homePortrait} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.assets.homePortrait=value;doc.assets.profileHero=value;})} queueAsset={queueAsset} removeAsset={removeAsset}/>
      <GalleryEditor values={site.assets.profileGallery} onChange={(values)=>updateDocument(paths.site,(doc)=>{doc.assets.profileGallery=values;})} queueAsset={queueAsset} removeAsset={removeAsset}/>
      </div></details>
      <details className="admin-card"><summary><span>연락처</span></summary><div className="admin-card-body"><div className="admin-columns">{Object.keys(site.contact).map((key)=><Field key={key} label={contactLabels[key] ?? key} value={site.contact[key]} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.contact[key]=value;})}/>)}</div></div></details>
    </div>}

    {tab === 'projects' && <div className="admin-panel">
      <div className="admin-title-row"><h2>프로젝트</h2><button type="button" className="secondary" onClick={addProject}>프로젝트 추가</button></div>
      <EditableContent label="프로젝트 소개 · 질문의 흐름" value={{en:site.pageContent.en.projects,ko:site.pageContent.ko.projects}} onChange={(value)=>updateDocument(paths.site,(doc)=>{for(const locale of ['en','ko']) doc.pageContent[locale].projects=value[locale];})}/>
      <section className="admin-subsection"><h3>상단 연구 구조와 순서</h3>{site.sections.map((section:any,sectionIndex:number)=><details key={section.title}><summary>{section.title}</summary><Field label="English title" value={section.title} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.sections[sectionIndex].title=value;})}/><Field label="한국어 제목" value={section.koreanTitle} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.sections[sectionIndex].koreanTitle=value;})}/><Field label="English question" value={section.question} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.sections[sectionIndex].question=value;})}/><Field label="한국어 질문" value={section.koreanQuestion} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.sections[sectionIndex].koreanQuestion=value;})}/>{section.projectSlugs.map((slug:string,index:number)=><div className="admin-slug-row" key={slug}><span>{projects.find((project)=>project.slug===slug)?.title || slug}</span><ButtonRow index={index} length={section.projectSlugs.length} onMove={(direction)=>updateDocument(paths.site,(doc)=>{doc.sections[sectionIndex].projectSlugs=move(doc.sections[sectionIndex].projectSlugs,index,direction);})} onDelete={()=>updateDocument(paths.site,(doc)=>{doc.sections[sectionIndex].projectSlugs=doc.sections[sectionIndex].projectSlugs.filter((item:string)=>item!==slug);})} question="이 묶음에서 프로젝트를 뺄까요?"/></div>)}</details>)}</section>
      {projects.map((project,index)=><details className="admin-card" key={projectKeys[project.slug] ?? project.slug}><summary><span>{project.title}</span><span>{project.year}</span></summary><div className="admin-card-body"><ButtonRow index={index} length={projects.length} onMove={(direction)=>updateDocument(paths.projects,(doc)=>{const next=move(doc,index,direction);doc.splice(0,doc.length,...next);})} onDelete={()=>deleteProject(index)} question="이 프로젝트를 삭제할까요?"/><div className="admin-columns"><SlugField value={project.slug} taken={projects.map(({slug})=>slug)} onChange={(value)=>renameProject(index,value)}/><Field label="연도" value={project.year} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].year=value;})}/><Field label="분류" value={project.category} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].category=value;})}/><Field label="제목" value={project.title} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].title=value;})}/></div><Field label="한국어 제목" value={project.titleKo ?? ''} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].titleKo=value;})}/><label className="admin-field"><span>프로젝트 상태</span><select value={project.status ?? ''} onChange={(event)=>updateDocument(paths.projects,(doc)=>{doc[index].status=event.target.value;})}><option value="">미지정</option>{['Listening study','Measured study','Working prototype','Research concept','Field experiment','Technical experiment'].map(status=><option key={status}>{status}</option>)}</select></label>{project.contribution && <EditableContent label="기술 기록과 사용 도구" value={project.contribution} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].contribution=value;})}/>}<Field label="설명" value={project.description} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].description=value;})}/><Field label="연구 질문" value={project.question} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].question=value;})}/><ImageEditor label="대표 사진" value={project.image} onChange={(value)=>updateDocument(paths.projects,(doc)=>{doc[index].image=value;})} queueAsset={queueAsset} removeAsset={removeAsset}/><GalleryEditor values={project.gallery} onChange={(values)=>updateDocument(paths.projects,(doc)=>{doc[index].gallery=values;})} queueAsset={queueAsset} removeAsset={removeAsset}/><StringList label="English 상세 본문" values={project.body} onChange={(values)=>updateDocument(paths.projects,(doc)=>{doc[index].body=values;})}/><StringList label="한국어 상세 본문" values={korean.projectBodies[project.slug] || []} onChange={(values)=>updateDocument(paths.korean,(doc)=>{doc.projectBodies[project.slug]=values;})}/>{summaries[project.slug] && <div className="admin-columns">{(['en','ko'] as const).map((locale)=><section key={locale}><h3>{locale==='en'?'STAR · English':'STAR · 한국어'}</h3>{Object.keys(summaries[project.slug][locale]).map((key)=><EditableContent key={key} label={summaryLabels[key] ?? key} value={summaries[project.slug][locale][key]} onChange={(value)=>updateDocument(paths.summaries,(doc)=>{doc[project.slug][locale][key]=value;})}/>)}</section>)}</div>}</div></details>)}
    </div>}

    {tab === 'experience' && <div className="admin-panel"><h2>경력</h2><EditableContent label="학력 · 주요 경력 · 발표와 기고" value={{en:site.pageContent.en.experience,ko:site.pageContent.ko.experience}} onChange={(value)=>updateDocument(paths.site,(doc)=>{for(const locale of ['en','ko']) doc.pageContent[locale].experience=value[locale];})}/><div className="admin-columns"><section><h3>English</h3><Field label="제목" value={site.experience.title} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.experience.title=value;})}/><Field label="CV 설명" value={site.experience.cvDescription} onChange={(value)=>updateDocument(paths.site,(doc)=>{doc.experience.cvDescription=value;})}/>{['education','licenses','scholarships'].map((key)=><TripleList key={key} label={experienceLabels[key] ?? key} values={site.experience[key]} onChange={(values)=>updateDocument(paths.site,(doc)=>{doc.experience[key]=values;})}/>)}</section><section><h3>한국어</h3><Field label="제목" value={korean.experience.title} onChange={(value)=>updateDocument(paths.korean,(doc)=>{doc.experience.title=value;})}/><Field label="CV 설명" value={korean.experience.cvDescription} onChange={(value)=>updateDocument(paths.korean,(doc)=>{doc.experience.cvDescription=value;})}/>{['education','licenses','scholarships'].map((key)=><TripleList key={key} label={experienceLabels[key] ?? key} values={korean.experience[key]} onChange={(values)=>updateDocument(paths.korean,(doc)=>{doc.experience[key]=values;})}/>)}</section></div></div>}

    {tab === 'production' && <div className="admin-panel">
      <h2>음악 제작</h2>
      <details className="admin-card" open>
        <summary><span>Selected Projects</span><span>{production.selectedProjects.projects.length} projects</span></summary>
        <div className="admin-card-body">
          <div className="admin-columns"><Field label="English section label" value={production.selectedProjects.title.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.title.en=value;})}/><Field label="한국어 섹션 이름" value={production.selectedProjects.title.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.title.ko=value;})}/></div>
          {production.selectedProjects.projects.map((project:any,index:number)=><section className="admin-subsection" key={project.id}><h3>{project.title}</h3><div className="admin-columns"><Field label="프로젝트 제목" value={project.title} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].title=value;})}/><Field label="한국어 프로젝트 제목" value={project.titleKo ?? ''} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].titleKo=value;})}/><Field label="연도" value={project.year} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].year=value;})}/><Field label="사이트 URL" value={project.websiteUrl ?? ''} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].websiteUrl=value;})}/><Field label="YouTube URL" value={project.videoUrl ?? ''} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].videoUrl=value;})}/></div><div className="admin-columns"><section><h3>English</h3><Field label="Category" value={project.category.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].category.en=value;})}/><Field label="Question" value={project.question.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].question.en=value;})}/><StringList label="Body" values={project.body.en} onChange={(values)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].body.en=values;})}/></section><section><h3>한국어</h3><Field label="분류" value={project.category.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].category.ko=value;})}/><Field label="질문" value={project.question.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].question.ko=value;})}/><StringList label="본문" values={project.body.ko} onChange={(values)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].body.ko=values;})}/></section></div><ImageEditor label="대표 사진" value={project.image} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].image=value;})} queueAsset={queueAsset} removeAsset={removeAsset}/><GalleryEditor values={project.gallery} onChange={(values)=>updateDocument(paths.musicProduction,(doc)=>{doc.selectedProjects.projects[index].gallery=values;})} queueAsset={queueAsset} removeAsset={removeAsset}/></section>)}
        </div>
      </details>
      <details className="admin-card" open>
        <summary><span>01 · Studio Recording</span><span>{production.studio.albumTitle}</span></summary>
        <div className="admin-card-body">
          <div className="admin-columns">
            <section><h3>English</h3><Field label="Section label" value={production.studio.eyebrow.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.eyebrow.en=value;})}/><Field label="Credit" value={production.studio.credit.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.credit.en=value;})}/><Field label="Note" value={production.studio.note.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.note.en=value;})}/></section>
            <section><h3>한국어</h3><Field label="섹션 이름" value={production.studio.eyebrow.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.eyebrow.ko=value;})}/><Field label="크레딧" value={production.studio.credit.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.credit.ko=value;})}/><Field label="설명" value={production.studio.note.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.note.ko=value;})}/></section>
          </div>
          <div className="admin-columns"><Field label="섹션 제목" value={production.studio.title} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.title=value;})}/><Field label="앨범 제목" value={production.studio.albumTitle} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.albumTitle=value;})}/><Field label="앨범 정보" value={production.studio.meta} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.meta=value;})}/><Field label="YouTube 앨범 URL" value={production.studio.playlistUrl} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.playlistUrl=value;})}/><Field label="커버 대체 텍스트" value={production.studio.coverAlt} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.coverAlt=value;})}/></div>
          <ImageEditor label="앨범 커버" value={production.studio.cover} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.cover=value;})} queueAsset={queueAsset} removeAsset={removeAsset}/>
          <section className="admin-subsection"><div className="admin-title-row"><h3>트랙</h3><button type="button" className="secondary" onClick={()=>updateDocument(paths.musicProduction,(doc)=>doc.studio.tracks.push({title:'새 트랙',duration:''}))}>트랙 추가</button></div>{production.studio.tracks.map((track:any,index:number)=><div className="admin-track" key={index}><input value={track.title} aria-label="트랙 제목" onChange={(event)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.tracks[index].title=event.target.value;})}/><input value={track.duration} aria-label="재생 시간" onChange={(event)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.tracks[index].duration=event.target.value;})}/><ButtonRow index={index} length={production.studio.tracks.length} onMove={(direction)=>updateDocument(paths.musicProduction,(doc)=>{doc.studio.tracks=move(doc.studio.tracks,index,direction);})} onDelete={()=>updateDocument(paths.musicProduction,(doc)=>doc.studio.tracks.splice(index,1))}/></div>)}</section>
        </div>
      </details>
      <details className="admin-card">
        <summary><span>02 · Mixing Portfolio</span><span>{production.mixing.title.en}</span></summary>
        <div className="admin-card-body"><div className="admin-columns">
          <section><h3>English</h3><Field label="Section label" value={production.mixing.eyebrow.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.eyebrow.en=value;})}/><Field label="Title" value={production.mixing.title.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.title.en=value;})}/><Field label="Description" value={production.mixing.description.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.description.en=value;})}/><Field label="Link label" value={production.mixing.linkLabel.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.linkLabel.en=value;})}/></section>
          <section><h3>한국어</h3><Field label="섹션 이름" value={production.mixing.eyebrow.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.eyebrow.ko=value;})}/><Field label="제목" value={production.mixing.title.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.title.ko=value;})}/><Field label="설명" value={production.mixing.description.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.description.ko=value;})}/><Field label="링크 문구" value={production.mixing.linkLabel.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.linkLabel.ko=value;})}/></section>
        </div><Field label="YouTube 재생목록 URL" value={production.mixing.playlistUrl} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.mixing.playlistUrl=value;})}/></div>
      </details>
      <div className="admin-title-row"><h2>03 · Live Sound 활동</h2><button type="button" className="secondary" onClick={()=>updateDocument(paths.activities,(doc)=>doc.unshift({id:crypto.randomUUID(),title:'새 행사',englishTitle:'New Event',eventType:'Live Event Production',year:new Date().getFullYear().toString(),image:'',role:'Mixing Engineer'}))}>행사 추가</button></div>
      <div className="admin-columns"><Field label="English section label" value={production.credits.eyebrow.en} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.credits.eyebrow.en=value;})}/><Field label="한국어 섹션 이름" value={production.credits.eyebrow.ko} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.credits.eyebrow.ko=value;})}/><Field label="섹션 제목" value={production.credits.title} onChange={(value)=>updateDocument(paths.musicProduction,(doc)=>{doc.credits.title=value;})}/></div>
      <input className="admin-search" type="search" aria-label="행사명 검색" placeholder="행사명 검색" value={activitySearch} onChange={(event)=>setActivitySearch(event.target.value)}/>{activities.map((activity,index)=>({activity,index})).filter(({activity})=>!activityMatches || `${activity.title} ${activity.englishTitle}`.toLowerCase().includes(activityMatches)).map(({activity,index})=><details className="admin-card" key={activity.id}><summary><span>{activity.title}</span><span>{activity.eventType} · {activity.year}</span></summary><div className="admin-card-body"><ButtonRow index={index} length={activities.length} onMove={(direction)=>updateDocument(paths.activities,(doc)=>{const next=move(doc,index,direction);doc.splice(0,doc.length,...next);})} onDelete={()=>updateDocument(paths.activities,(doc)=>doc.splice(index,1))} question="이 행사를 삭제할까요?"/><div className="admin-columns"><Field label="한국어 행사명" value={activity.title} onChange={(value)=>updateDocument(paths.activities,(doc)=>{doc[index].title=value;})}/><Field label="영문 행사명" value={activity.englishTitle} onChange={(value)=>updateDocument(paths.activities,(doc)=>{doc[index].englishTitle=value;})}/><Field label="행사 분류" value={activity.eventType} onChange={(value)=>updateDocument(paths.activities,(doc)=>{doc[index].eventType=value;})}/><Field label="연도" value={activity.year} onChange={(value)=>updateDocument(paths.activities,(doc)=>{doc[index].year=value;})}/><label className="admin-field"><span>역할</span><select value={activity.role} onChange={(event)=>updateDocument(paths.activities,(doc)=>{doc[index].role=event.target.value;})}><option>Mixing Engineer</option><option>System Engineer</option><option>Technician</option></select></label></div><ImageEditor label="행사 사진" value={activity.image} onChange={(value)=>updateDocument(paths.activities,(doc)=>{doc[index].image=value;})} queueAsset={queueAsset} removeAsset={removeAsset}/></div></details>)}
    </div>}

    </div></AssetPreviews.Provider>

    {(tab !== 'visits' || dirty || busy || message) && <footer className="admin-savebar">
      <div className="admin-save-status" role="status" data-error={failed}>
        <span>{message || (dirty ? '저장하지 않은 변경이 있습니다.' : '모든 변경이 저장돼 있습니다.')}</span>
        {message && dirty && !busy && <small>저장하지 않은 변경이 있습니다.</small>}
        {assets.length > 0 && <small>새 사진 {assets.length}장이 함께 올라갑니다.</small>}
      </div>
      <div className="admin-save-actions">
        {previewKey && !dirty && <a className="secondary" href={`/?admin-preview=${previewKey}`} target="_blank" rel="noopener noreferrer">최신 사이트 열기</a>}
        {dirty && !busy && <button type="button" className="secondary" onClick={discard}>변경 취소</button>}
        <button type="button" className="primary" disabled={busy || !dirty} onClick={save}>{busy ? '배포 확인 중…' : '저장하고 배포'}</button>
      </div>
    </footer>}
  </main>;
}
