import { ArrowRight, BookOpen, CalendarDays, ChevronDown, ChevronRight, ClipboardList, FileText, History, LayoutDashboard, Menu, Route, ShieldCheck, TriangleAlert, X } from 'lucide-react';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Dashboard, LicensePicker, RulesPage } from './Dashboard';
import { Result, Setup, TestRoom } from './Exam';
import { AttemptHistory, Study } from './Study';
import { activeEdition, api, period, questionBankFor, readStored, storeLocal, type Attempt, type BankSource, type Catalog, type Draft, type Edition, type Exam, type Grade, type Page, type Progress } from './model';
import './styles.css';

const navigation = [
  { id: 'home', title: 'Tổng quan', icon: LayoutDashboard },
  { id: 'exam', title: 'Thi thử', icon: ClipboardList },
  { id: 'study', title: 'Ôn tập câu hỏi', icon: BookOpen },
  { id: 'critical', title: 'Câu điểm liệt', icon: TriangleAlert },
  { id: 'history', title: 'Lịch sử thi', icon: History }
] as const;

const hashes: Record<Page, string> = { home: '', exam: 'thi-thu', study: 'on-tap', critical: 'diem-liet', history: 'lich-su', rules: 'quy-dinh' };
const progressKey = 'shv.progress.v1';
const draftKey = 'shv.draft.v1';
const preferenceKey = 'shv.edition.v1';
const licenseKey = 'shv.license.v1';
const bankSourceKey = 'shv.bankSource.v1';
const emptyProgress: Progress = { studied: [], missed: [], saved: [], attempts: [] };

function readPage() {
  return (Object.keys(hashes) as Page[]).find(page => hashes[page] === location.hash.slice(1)) || 'home';
}

function App() {
  const [page, setPage] = useState<Page>(readPage);
  const [catalog, setCatalog] = useState<Catalog>();
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [edition, setEdition] = useState<Edition>(() => readStored(preferenceKey, activeEdition()));
  const [licenseId, setLicenseId] = useState(() => readStored(licenseKey, 'B'));
  const [bankSource, setBankSource] = useState<BankSource>(() => readStored(bankSourceKey, 'bocongan'));
  const [progress, setProgress] = useState(() => readStored(progressKey, emptyProgress));
  const [draft, setDraft] = useState<Draft | null>(() => readStored(draftKey, null));
  const [setup, setSetup] = useState(false);
  const [taking, setTaking] = useState(() => readPage() === 'exam' && Boolean(readStored(draftKey, null)));
  const [result, setResult] = useState<Attempt>();

  useEffect(() => {
    const listener = () => {
      setPage(readPage());
      setTaking(false);
      setSetup(false);
      setResult(undefined);
    };
    window.addEventListener('hashchange', listener);
    return () => window.removeEventListener('hashchange', listener);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError('');
    api<Catalog>('/catalog', undefined, controller.signal).then(setCatalog).catch(failure => {
      if (!controller.signal.aborted) setLoadError(failure.message);
    });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const syncProgress = (event: StorageEvent) => {
      if (event.storageArea === localStorage && event.key === progressKey) {
        const updated = readStored(progressKey, emptyProgress);
        setProgress(updated);
        setResult(viewed => viewed && updated.attempts.some(attempt => attempt.id === viewed.id) ? viewed : undefined);
      }
    };
    window.addEventListener('storage', syncProgress);
    return () => window.removeEventListener('storage', syncProgress);
  }, []);
  useEffect(() => { storeLocal(draftKey, draft); }, [draft]);
  useEffect(() => { storeLocal(preferenceKey, edition); }, [edition]);
  useEffect(() => { storeLocal(licenseKey, licenseId); }, [licenseId]);
  useEffect(() => { storeLocal(bankSourceKey, bankSource); }, [bankSource]);

  function navigate(next: Page) {
    window.history.pushState(null, '', hashes[next] ? '#' + hashes[next] : location.pathname + location.search);
    setPage(next);
    setMobileMenu(false);
    setSetup(false);
    setTaking(false);
    setResult(undefined);
    window.scrollTo({ top: 0 });
  }

  function selectLicense(id: string) {
    navigate('exam');
    setLicenseId(id);
    setSetup(true);
  }

  function startExam(exam: Exam, localStartedAt: number) {
    setDraft({ exam, answers: {}, marked: [], index: 0, localStartedAt });
    setTaking(true);
    window.scrollTo({ top: 0 });
  }

  function resume() {
    navigate('exam');
    setTaking(true);
  }

  function updateProgress(update: (previous: Progress) => Progress) {
    const next = update(readStored(progressKey, progress));
    storeLocal(progressKey, next);
    setProgress(next);
  }

  function finish(grade: Grade) {
    if (!draft) return;
    const { token: id, license, edition: usedEdition, bankSource: usedBank, code, rules } = draft.exam;
    const attempt = { ...grade, id, license, edition: usedEdition, bankSource: usedBank, code, rules, date: Date.now() };
    updateProgress(previous => {
      const missed = new Set(previous.missed);
      for (const question of grade.details) {
        if (question.picked !== question.correct) missed.add(question.id);
        else missed.delete(question.id);
      }
      const studied = new Set([...previous.studied, ...grade.details.filter(question => question.picked !== null).map(question => question.id)]);
      return { ...previous, missed: [...missed], studied: [...studied], attempts: [attempt, ...previous.attempts.filter(item => item.id !== id)].slice(0, 30) };
    });
    setDraft(null);
    openResult(attempt);
  }

  function openResult(attempt: Attempt) {
    navigate('history');
    setResult(attempt);
  }

  function save(id: number) {
    updateProgress(previous => ({ ...previous, saved: previous.saved.includes(id) ? previous.saved.filter(item => item !== id) : [...previous.saved, id] }));
  }

  function answer(id: number, correct: boolean) {
    updateProgress(previous => {
      const missed = new Set(previous.missed);
      if (correct) missed.delete(id);
      else missed.add(id);
      return { ...previous, studied: [...new Set([...previous.studied, id])], missed: [...missed] };
    });
  }

  const license = catalog?.licenses.find(item => item.id === licenseId) || catalog?.licenses[0];
  const questionBank = catalog && questionBankFor(catalog, bankSource);
  const title = page === 'rules' ? 'Quy định thi' : navigation.find(item => item.id === page)?.title;

  return <div className="app-layout">
    <a className="skip-link" href="#main-content">Đến nội dung chính</a>
    {mobileMenu && <button className="menu-overlay" aria-label="Đóng trình đơn" onClick={() => setMobileMenu(false)} />}
    <aside className={`sidebar ${mobileMenu ? 'menu-open' : ''}`}>
      <button className="brand" onClick={() => navigate('home')} aria-label="Sát Hạch Việt, về tổng quan"><span className="brand-icon"><Route size={23} strokeWidth={2.3} /></span><span><strong>Sát Hạch Việt</strong><small>Ôn thi giấy phép lái xe</small></span></button>
      <button className="icon-button menu-close" onClick={() => setMobileMenu(false)} aria-label="Đóng trình đơn"><X size={21} /></button>
      <nav aria-label="Điều hướng chính">
        <div className="nav-label">ÔN THI</div>
        {navigation.map(({ id, title: label, icon: Icon }) => <button key={id} className={`nav-link ${page === id ? 'selected' : ''}`} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}><Icon size={19} strokeWidth={1.8} /><span>{label}</span>{page === id && <ChevronRight size={15} className="nav-arrow" />}</button>)}
        <div className="nav-label extra-label">THÔNG TIN</div>
        <button className={`nav-link ${page === 'rules' ? 'selected' : ''}`} aria-current={page === 'rules' ? 'page' : undefined} onClick={() => navigate('rules')}><FileText size={19} strokeWidth={1.8} /><span>Quy định thi</span>{page === 'rules' && <ChevronRight size={15} className="nav-arrow" />}</button>
      </nav>
      <div className="sidebar-bottom"><div className="update-card"><span className="tile-icon green"><ShieldCheck size={19} /></span><strong>Mốc sát hạch mới</strong><p>Cấu trúc đề mới áp dụng từ 01/03/2027.</p><button onClick={() => navigate('rules')} className="text-button">Xem quy định <ArrowRight size={15} /></button></div><div className="copyright">Sát Hạch Việt · 2026–2027</div></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumbs"><button className="icon-button menu-toggle" aria-label="Mở trình đơn" aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}><Menu size={22} /></button><span>Ôn thi GPLX</span><ChevronRight size={14} /><strong>{title}</strong></div>
        <label className="edition-control"><CalendarDays size={17} /><select aria-label="Giai đoạn sát hạch" value={edition} onChange={event => setEdition(event.target.value as Edition)}>
          <option value="current">{period('current')}</option><option value="future">{period('future')}</option>
        </select><ChevronDown size={15} /></label>
      </header>
      <main id="main-content" className="main">
        {loadError && <div className="notice warning" role="alert">{loadError}<button className="button button-light" onClick={() => setRetry(value => value + 1)}>Thử lại</button></div>}
        {!catalog && !loadError && <div className="panel waiting" role="status">Đang tải dữ liệu sát hạch…</div>}
        {catalog && license && questionBank && <>
          {draft && !taking && <div className="notice resume"><History size={18} /> <span>Đề {draft.exam.code} đang làm dở</span><button className="text-button" onClick={resume}>Tiếp tục <ArrowRight size={16} /></button><button className="icon-button" aria-label="Bỏ đề đang làm" onClick={() => { if (window.confirm('Bỏ bài đang làm? Các câu trả lời của đề này sẽ bị xóa.')) setDraft(null); }}><X size={17} /></button></div>}
          {page === 'home' && <Dashboard catalog={catalog} edition={edition} progress={progress} onSelect={selectLicense} navigate={navigate} />}
          {page === 'exam' && (taking && draft
            ? <TestRoom draft={draft} catalog={catalog} edit={update => setDraft(previous => previous && update(previous))} onComplete={finish} onLeave={() => navigate('home')} />
            : setup
              ? <Setup catalog={catalog} license={license} edition={edition} setLicense={setLicenseId} setEdition={setEdition}
                bank={questionBank} setBankSource={setBankSource}
                canStart={() => !draft || window.confirm('Bắt đầu đề mới và bỏ bài đang làm?')} onStart={startExam} onBack={() => navigate('exam')} />
              : <><div className="page-heading"><h1>Thi thử giấy phép lái xe</h1><p>Đề có tính giờ, chấm điểm và xem lại đáp án ngay sau khi nộp.</p></div><LicensePicker catalog={catalog} edition={edition} onSelect={selectLicense} /></>)}
          {(page === 'study' || page === 'critical') && <Study key={page} catalog={catalog} criticalOnly={page === 'critical'} license={license.id} setLicense={setLicenseId} bank={questionBank} setBankSource={setBankSource} progress={progress} onAnswer={answer} onSave={save} />}
          {page === 'history' && (result
            ? <Result attempt={result} catalog={catalog} onRetry={() => {
              setEdition(result.edition);
              setBankSource(questionBankFor(catalog, result.bankSource).id);
              selectLicense(result.license);
            }} onBack={() => navigate('history')} onSave={save} saved={progress.saved} />
            : <AttemptHistory catalog={catalog} attempts={progress.attempts} onOpen={openResult} onStart={() => navigate('exam')} onClear={() => updateProgress(previous => ({ ...previous, attempts: [] }))} />)}
          {page === 'rules' && <RulesPage catalog={catalog} onSelect={selectLicense} />}
        </>}
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
