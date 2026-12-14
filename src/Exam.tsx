import { ArrowDownToLine, ArrowLeft, ArrowRight, Bookmark, Check, ChevronLeft, ChevronRight, ClipboardCheck, Clock3, Flag, Info, Play, RotateCcw, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AnswerNotes } from './AnswerNotes';
import { EmptyState, vehicleIcons } from './Dashboard';
import { api, period, questionBankFor, type Attempt, type BankSource, type Catalog, type Draft, type Edition, type Exam, type Grade, type License, type Question, type QuestionBank } from './model';

const letters = ['A', 'B', 'C', 'D'];
const time = (seconds: number) => [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');

export function Setup({ catalog, license, edition, setLicense, setEdition, bank, setBankSource, canStart, onStart, onBack }: {
  catalog: Catalog; license: License; edition: Edition; setLicense: (id: string) => void;
  bank: QuestionBank; setBankSource: (id: BankSource) => void;
  setEdition: (value: Edition) => void; canStart: () => boolean;
  onStart: (exam: Exam, localStartedAt: number) => void; onBack: () => void;
}) {
  const [paper, setPaper] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const rules = license[edition];
  const Icon = vehicleIcons[license.group];

  async function start() {
    if (!canStart()) return;
    const localStartedAt = Date.now();
    setBusy(true);
    setError('');
    try {
      onStart(await api<Exam>('/exams', { license: license.id, edition, paper, bankSource: bank.id }), localStartedAt);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button className="text-button back-link" onClick={onBack}><ArrowLeft size={17} /> Tất cả hạng bằng</button>
    <div className="page-heading"><h1>Thi thử lý thuyết</h1><p>Chọn hạng, cấu trúc và mã đề để bắt đầu.</p></div>
    <div className="setup-grid">
      <section className="panel setup-panel">
        <h2>Thiết lập đề thi</h2>
        <label>Hạng giấy phép<select value={license.id} onChange={event => setLicense(event.target.value)} disabled={busy}>
          {catalog.licenses.map(item => <option key={item.id} value={item.id}>Hạng {item.id} — {item.name}</option>)}
        </select></label>
        <label><span id="exam-bank-label">Bộ câu hỏi</span><select aria-labelledby="exam-bank-label" value={bank.id} onChange={event => setBankSource(event.target.value as BankSource)} disabled={busy}>
          {catalog.questionBanks.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Cấu trúc đề<select value={edition} onChange={event => setEdition(event.target.value as Edition)} disabled={busy}>
          <option value="current">Đến hết 28/02/2027</option><option value="future">Từ 01/03/2027 · luyện theo cấu trúc mới</option>
        </select></label>
        <label>Mã đề luyện<select value={paper} onChange={event => setPaper(Number(event.target.value))} disabled={busy}>
          <option value={0}>Ngẫu nhiên</option>
          {Array.from({ length: catalog.fixedPapers }, (_, index) => index + 1).map(id => <option key={id} value={id}>{edition === 'future' ? '27-' : ''}{bank.codePrefix}{license.id}-{String(id).padStart(2, '0')}</option>)}
        </select></label>
        {edition === 'future' && <div className="notice"><Info size={17} />Đề luyện áp dụng số câu, thời gian và điểm đạt mới, sử dụng bộ 600 câu hiện hành.</div>}
        {error && <p className="inline-error" role="alert">{error}</p>}
        <button className="button button-primary" disabled={busy} onClick={start}><Play size={16} fill="currentColor" />{busy ? 'Đang tạo đề…' : 'Bắt đầu làm bài'}</button>
      </section>
      <aside className="panel setup-panel exam-summary">
        <span className={`tile-icon ${license.group}`}><Icon size={25} /></span>
        <h2>Hạng {license.id} · {license.name}</h2><p>{license.description}</p>
        <dl><div><dt>Số câu hỏi</dt><dd>{rules.count} câu</dd></div><div><dt>Thời gian</dt><dd>{rules.minutes} phút</dd></div><div><dt>Điểm tối thiểu</dt><dd>{rules.pass}/{rules.count}</dd></div>
          {rules.critical && <div><dt>Câu điểm liệt</dt><dd>1 câu</dd></div>}
        </dl>
      </aside>
    </div>
  </>;
}

export function QuestionContent({ question, picked, showAnswer, onPick }: {
  question: Question; picked?: number | null; showAnswer?: boolean; onPick?: (index: number) => void;
}) {
  return <>
    <h2 className="question-text">{question.text}</h2>
    {question.images.length > 0 && <div className="question-images">{question.images.map((src, index) => <a key={src} href={src} target="_blank" rel="noreferrer" title="Mở hình ở kích thước đầy đủ"><img src={src} alt={`Minh họa câu ${question.id}${question.images.length > 1 ? `, hình ${index + 1}` : ''}`} /></a>)}</div>}
    <div className="option-list" aria-label="Các phương án trả lời">
      {question.options.map((option, index) => {
        let variant = picked === index ? ' picked' : '';
        if (showAnswer && question.correct === index) variant = ' correct';
        else if (showAnswer && picked === index) variant = ' incorrect';
        const label = <><span className="option-letter">{letters[index]}</span><span>{option}</span>{variant === ' correct' && <Check size={19} className="option-end" aria-label="Đáp án đúng" />}{variant === ' incorrect' && <X size={18} className="option-end" aria-label="Đáp án sai" />}</>;
        return onPick ? <button key={index} className={`option${variant}`} aria-pressed={picked === index} onClick={() => onPick(index)}>{label}</button>
          : <div key={index} className={`option${variant}`}>{label}</div>;
      })}
    </div>
  </>;
}

export function TestRoom({ draft, catalog, edit, onComplete, onLeave }: {
  draft: Draft; catalog: Catalog; edit: (update: (previous: Draft) => Draft) => void;
  onComplete: (grade: Grade) => void; onLeave: () => void;
}) {
  const { exam, answers, index, marked, submittedAt, showCorrect = false } = draft;
  const [now, setNow] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [preview, setPreview] = useState<{ id: number; correct?: number; error?: string }>();
  const [previewRetry, setPreviewRetry] = useState(0);
  const submitting = useRef(false);
  const startedAt = draft.localStartedAt ?? exam.startedAt;
  const limit = exam.expiresAt - exam.startedAt;
  const elapsedAt = (timestamp: number) => Math.min(limit, Math.max(0, timestamp - startedAt));
  const elapsed = elapsedAt(submittedAt ?? now);
  const remaining = Math.ceil((limit - elapsed) / 1000);
  const question = exam.questions[index];
  const bank = questionBankFor(catalog, exam.bankSource);
  const currentPreview = showCorrect && preview?.id === question.id ? preview : undefined;
  const correct = currentPreview?.correct;
  const answered = Object.keys(answers).length;
  const locked = submittedAt !== undefined || remaining === 0;

  useEffect(() => {
    if (locked) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [locked]);

  useEffect(() => {
    if (!showCorrect || locked) return;
    const controller = new AbortController();
    setPreview(undefined);
    const params = new URLSearchParams({ license: exam.license, bankSource: bank.id });
    api<Question>(`/questions/${question.id}?${params}`, undefined, controller.signal)
      .then(item => {
        if (!controller.signal.aborted) setPreview({ id: question.id, correct: item.correct });
      })
      .catch(failure => {
        if (!controller.signal.aborted) setPreview({ id: question.id, error: failure.message });
      });
    return () => controller.abort();
  }, [question.id, exam.license, bank.id, showCorrect, locked, previewRetry]);

  async function submit() {
    if (submitting.current) return;
    submitting.current = true;
    const finishedAt = submittedAt ?? Date.now();
    edit(previous => ({ ...previous, submittedAt: finishedAt }));
    setConfirm(false);
    setBusy(true);
    setError('');
    try {
      const duration = Math.floor(elapsedAt(finishedAt) / 1000);
      onComplete(await api<Grade>('/exams/grade', { token: exam.token, answers, duration }));
    } catch (failure) {
      setError((failure as Error).message);
      submitting.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    if (locked && !busy && !error) void submit();
  }, [locked, busy, error]);

  const move = (next: number) => edit(previous => ({ ...previous, index: next }));
  const mark = () => edit(previous => ({
    ...previous, marked: previous.marked.includes(question.id) ? previous.marked.filter(id => id !== question.id) : [...previous.marked, question.id]
  }));

  return <>
    <button className="text-button back-link" onClick={onLeave}><ArrowLeft size={17} /> Về trang tổng quan</button>
    <div className="test-heading page-heading">
      <div><h1>Đề thi thử {exam.code}</h1><p>Hạng {exam.license} · {bank.name} · {period(exam.edition)}{exam.edition === 'future' ? ' · Luyện với ngân hàng hiện hành' : ''}</p></div>
      <div className="timers">
        <div className="timer elapsed"><span>Đã làm</span><strong>{time(Math.floor(elapsed / 1000))}</strong></div>
        <div className={remaining < 60 ? 'timer urgent' : 'timer'}><Clock3 size={20} /><div><span>Còn lại</span><strong>{time(remaining)}</strong></div></div>
      </div>
    </div>
    <div className="test-grid">
      <section className="panel question-panel">
        <div className="question-meta"><span className="license-badge">Câu {index + 1}/{exam.questions.length}</span><span>{catalog.categories.find(item => item.id === question.category)?.name}</span>
          <button className={`text-button flag ${marked.includes(question.id) ? 'flagged' : ''}`} aria-pressed={marked.includes(question.id)} onClick={mark} disabled={locked}><Flag size={16} /> Đánh dấu</button>
        </div>
        <div className="answer-preview">
          <button type="button" className="answer-switch" role="switch" aria-checked={showCorrect} disabled={locked} onClick={() => {
            setPreview(undefined);
            edit(previous => ({ ...previous, showCorrect: !previous.showCorrect }));
          }}>
            <span className="switch-track" aria-hidden="true"></span>Hiện đáp án đúng
          </button>
          {currentPreview?.error && <div className="inline-error" role="alert">{currentPreview.error}<button className="text-button" onClick={() => setPreviewRetry(value => value + 1)}>Thử lại</button></div>}
        </div>
        <QuestionContent question={{ ...question, correct }} showAnswer={correct !== undefined} picked={answers[question.id]} onPick={locked ? undefined : value => {
          if (elapsedAt(Date.now()) >= limit) return;
          edit(previous => ({ ...previous, answers: { ...previous.answers, [question.id]: value } }));
        }} />
        <div className="question-actions"><button className="button button-light" disabled={index === 0} onClick={() => move(index - 1)}><ChevronLeft size={18} /> Câu trước</button><button className="button button-light" disabled={index + 1 === exam.questions.length} onClick={() => move(index + 1)}>Câu sau <ChevronRight size={18} /></button></div>
      </section>
      <aside className="panel question-nav">
        <h2>Danh sách câu hỏi</h2><p>{answered}/{exam.questions.length} câu đã trả lời</p>
        <progress value={answered} max={exam.questions.length} aria-label="Tiến độ trả lời" />
        <div className="question-number-grid">{exam.questions.map((item, number) => <button key={item.id} aria-label={`Câu ${number + 1}`} aria-current={index === number ? 'step' : undefined} className={`question-number ${answers[item.id] !== undefined ? 'answered' : ''} ${index === number ? 'here' : ''} ${marked.includes(item.id) ? 'marked' : ''}`} onClick={() => move(number)}>{number + 1}</button>)}</div>
        <div className="legend"><span><i></i> Chưa trả lời</span><span><i></i> Đã trả lời</span><span><i></i> Đánh dấu</span></div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <button className="button button-primary" disabled={busy} onClick={() => locked ? void submit() : setConfirm(true)}><ArrowDownToLine size={16} />{busy ? 'Đang nộp bài…' : 'Nộp bài'}</button>
      </aside>
    </div>
    {confirm && !locked && <div className="modal-overlay" onClick={() => setConfirm(false)}><div className="panel modal" role="dialog" aria-modal="true" aria-labelledby="submit-title" onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === 'Escape') setConfirm(false); }}>
      <h2 id="submit-title">Nộp bài thi?</h2><p>Bạn đã trả lời {answered}/{exam.questions.length} câu.</p>
      <div className="question-actions"><button className="button button-light" autoFocus onClick={() => setConfirm(false)}>Làm tiếp</button><button className="button button-primary" onClick={submit}>Nộp bài</button></div>
    </div></div>}
  </>;
}

export function Result({ attempt, catalog, onRetry, onBack, onSave, saved }: {
  attempt: Attempt; catalog: Catalog; onRetry: () => void; onBack: () => void; onSave: (id: number) => void; saved: number[];
}) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const bank = questionBankFor(catalog, attempt.bankSource);
  const details = attempt.details.map((question, index) => ({ question, index })).filter(({ question }) => !onlyWrong || question.picked !== question.correct);
  return <>
    <button className="text-button back-link" onClick={onBack}><ArrowLeft size={17} /> Lịch sử thi</button>
    <div className="page-heading"><h1>Kết quả thi thử</h1><p>Hạng {attempt.license} · Mã đề {attempt.code} · {bank.name} · {period(attempt.edition)}</p></div>
    <section className="panel result-summary">
      <div className={attempt.passed ? 'score-ring pass' : 'score-ring fail'}><strong>{attempt.score}</strong><span>/ {attempt.rules.count}</span></div>
      <div><span className={attempt.passed ? 'status pass' : 'status fail'}>{attempt.passed ? 'Đạt' : 'Chưa đạt'}</span><h2>{attempt.passed ? 'Bạn đã đạt bài thi thử' : 'Tiếp tục luyện tập'}</h2><p>Điểm đạt {attempt.rules.pass}/{attempt.rules.count} · Thời gian làm bài {time(attempt.duration)}</p>
        {attempt.failedCritical && <p className="inline-error"><TriangleAlert size={16} /> Trả lời sai hoặc bỏ trống câu điểm liệt.</p>}
        {attempt.edition === 'future' && <p className="muted">Đề luyện cấu trúc 2027 dùng ngân hàng hiện hành.</p>}
      </div>
      <button className="button button-primary" onClick={onRetry}><RotateCcw size={16} /> Thi lại</button>
    </section>
    <div className="section-heading review-heading"><div><h2>Xem lại bài làm</h2><p>Chọn câu hỏi để kiểm tra đáp án.</p></div><button className={`filter ${onlyWrong ? 'active' : ''}`} aria-pressed={onlyWrong} onClick={() => setOnlyWrong(!onlyWrong)}>Chỉ câu chưa đúng</button></div>
    <div className="review-list">
      {!details.length && <EmptyState icon={ClipboardCheck} title="Tất cả câu đều đúng" description="Bạn đã trả lời đúng toàn bộ đề thi." />}
      {details.map(({ question, index }) => <section className="panel review-item" key={question.id}>
        <button className="review-toggle" aria-expanded={open === question.id} onClick={() => setOpen(open === question.id ? null : question.id)}>
          <span className={question.picked === question.correct ? 'status pass' : 'status fail'}>Câu {index + 1}</span><span>{question.text}</span><ChevronRight size={17} />
        </button>
        {open === question.id && <div className="review-content">
          <QuestionContent question={question} picked={question.picked} showAnswer />
          <AnswerNotes id={question.id} sources={catalog.sources} />
          <div className="review-foot"><a href={`${bank.pdf}#page=${question.page}`} target="_blank" rel="noreferrer">Câu gốc {question.id} <ArrowRight size={15} /></a><button className="text-button" onClick={() => onSave(question.id)}><Bookmark size={16} fill={saved.includes(question.id) ? 'currentColor' : 'none'} /> {saved.includes(question.id) ? 'Đã lưu' : 'Lưu câu hỏi'}</button></div>
        </div>}
      </section>)}
    </div>
  </>;
}
