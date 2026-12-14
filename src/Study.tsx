import { ArrowUpRight, Bookmark, BookOpen, Check, ChevronLeft, ChevronRight, History, Search, Trash2, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnswerNotes } from './AnswerNotes';
import { EmptyState } from './Dashboard';
import { QuestionContent } from './Exam';
import { api, period, questionBankFor, type Attempt, type BankSource, type Catalog, type Progress, type Question, type QuestionBank } from './model';

type StudyResponse = { questions: Question[]; total: number; pageSize: number };
type StudyFilter = 'all' | 'missed' | 'saved';

export function Study({ catalog, criticalOnly, license, setLicense, bank, setBankSource, progress, onAnswer, onSave }: {
  catalog: Catalog; criticalOnly: boolean; license: string; setLicense: (id: string) => void;
  bank: QuestionBank; setBankSource: (id: BankSource) => void; progress: Progress;
  onAnswer: (id: number, correct: boolean) => void; onSave: (id: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [filter, setFilter] = useState<StudyFilter>('all');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [response, setResponse] = useState<StudyResponse>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const subset = filter === 'all' ? null : progress[filter].join(',');
  const selected = catalog.licenses.find(item => item.id === license);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setResponse(undefined);
    if (subset === '') {
      setResponse({ questions: [], pageSize: 12, total: 0 });
      return;
    }
    const params = new URLSearchParams({ license, bankSource: bank.id, category: criticalOnly ? 'critical' : category, q: query, page: String(page) });
    if (subset) params.set('ids', subset);
    const timer = window.setTimeout(() => {
      api<StudyResponse>(`/questions?${params}`, undefined, controller.signal).then(result => {
        const last = Math.max(1, Math.ceil(result.total / result.pageSize));
        if (page > last) setPage(last);
        else setResponse(result);
      }).catch(failure => { if (!controller.signal.aborted) setError(failure.message); });
    }, 130);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query, category, criticalOnly, license, bank.id, page, subset, retry]);

  const last = Math.max(1, Math.ceil((response?.total || 0) / (response?.pageSize || 12)));

  return <>
    <div className="page-heading"><h1>{criticalOnly ? 'Câu điểm liệt' : 'Ôn tập câu hỏi'}</h1><p>{criticalOnly ? 'Luyện các tình huống mất an toàn giao thông nghiêm trọng theo từng hạng bằng.' : 'Tìm theo số câu hoặc nội dung, sau đó chọn câu để luyện và kiểm tra đáp án.'}</p></div>
    {criticalOnly && <div className="notice warning"><TriangleAlert size={18} />Quy tắc một câu điểm liệt mỗi đề áp dụng cho cấu trúc đến hết 28/02/2027.</div>}
    <div className="panel study-controls">
      <label className="search-field"><Search size={19} /><input placeholder="Tìm câu hỏi…" aria-label="Tìm câu hỏi" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /></label>
      <select aria-label="Hạng giấy phép" value={license} onChange={event => { setLicense(event.target.value); setPage(1); }}>
        {catalog.licenses.map(item => <option value={item.id} key={item.id}>Hạng {item.id}</option>)}
      </select>
      <select aria-label="Bộ câu hỏi" value={bank.id} onChange={event => {
        setBankSource(event.target.value as BankSource);
        setPage(1);
        setOpen(null);
      }}>
        {catalog.questionBanks.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
      </select>
      {!criticalOnly && <select aria-label="Chủ đề" value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}><option value="">Mọi chủ đề</option>{catalog.categories.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select>}
    </div>
    <div className="section-heading study-tabs"><div className="filter-row" aria-label="Lọc câu hỏi">
      {([['all', 'Tất cả'], ['missed', 'Câu làm sai'], ['saved', 'Đã lưu']] as const).map(([id, name]) => <button key={id} className={id === filter ? 'filter active' : 'filter'} aria-pressed={id === filter} onClick={() => { setFilter(id); setPage(1); }}>{name}</button>)}
    </div><span className="muted">{response ? `${response.total} câu` : ''}</span></div>
    {error && <div className="notice warning" role="alert">{error}<button className="button button-light" onClick={() => setRetry(retry + 1)}>Thử lại</button></div>}
    {!response && !error && <p role="status">Đang tải câu hỏi…</p>}
    {response?.total === 0 && <EmptyState icon={BookOpen} title="Chưa có câu hỏi phù hợp" description="Hãy thay đổi từ khóa, bộ lọc hoặc hạng bằng." />}
    <div className="review-list">
      {response?.questions.map(question => <section key={question.id} className="panel review-item">
        <button className="review-toggle" aria-expanded={open === question.id} onClick={() => setOpen(open === question.id ? null : question.id)}>
          <span className="license-badge">Câu {question.id}</span><span>{question.text}</span>{question.critical && <TriangleAlert className="critical-icon" size={17} aria-label="Câu điểm liệt" />}<ChevronRight size={17} />
        </button>
        {open === question.id && <div className="review-content">
          <QuestionContent question={question} picked={picked[question.id]} showAnswer={revealed[question.id]} onPick={index => {
            setPicked({ ...picked, [question.id]: index });
            setRevealed({ ...revealed, [question.id]: true });
            onAnswer(question.id, index === question.correct);
          }} />
          {revealed[question.id] && <AnswerNotes id={question.id} sources={catalog.sources} />}
          <div className="review-foot">
            <button className="text-button" onClick={() => setRevealed({ ...revealed, [question.id]: !revealed[question.id] })}><Check size={17} /> {revealed[question.id] ? 'Ẩn đáp án' : 'Xem đáp án'}</button>
            <button className="text-button" onClick={() => onSave(question.id)}><Bookmark size={16} fill={progress.saved.includes(question.id) ? 'currentColor' : 'none'} />{progress.saved.includes(question.id) ? 'Đã lưu' : 'Lưu câu hỏi'}</button>
            <a href={`${bank.pdf}#page=${question.page}`} target="_blank" rel="noreferrer">Câu gốc trong PDF <ArrowUpRight size={15} /></a>
          </div>
        </div>}
      </section>)}
    </div>
    {last > 1 && <div className="pager"><button className="button button-light" disabled={page <= 1} onClick={() => { setPage(page - 1); setOpen(null); }}><ChevronLeft size={17} /> Trang trước</button><span>Trang {page}/{last}</span><button className="button button-light" disabled={page >= last} onClick={() => { setPage(page + 1); setOpen(null); }}>Trang sau <ChevronRight size={17} /></button></div>}
    {!criticalOnly && selected && <p className="muted bank-caption">Hạng {selected.id} có {selected.bankCount} câu trong ngân hàng hiện hành.</p>}
  </>;
}

export function AttemptHistory({ catalog, attempts, onOpen, onStart, onClear }: {
  catalog: Catalog; attempts: Attempt[]; onOpen: (attempt: Attempt) => void; onStart: () => void; onClear: () => void;
}) {
  function confirmClear() {
    if (window.confirm(`Xóa toàn bộ ${attempts.length} kết quả thi trên trình duyệt này? Bạn sẽ không thể khôi phục lịch sử đã xóa.`)) {
      onClear();
    }
  }

  return <>
    <div className="page-heading history-heading">
      <div><h1>Lịch sử thi</h1><p>Xem lại điểm số và đáp án của các đề đã hoàn thành trên thiết bị này.</p></div>
      {attempts.length > 0 && <button type="button" className="button button-danger" onClick={confirmClear}><Trash2 size={16} /> Xóa toàn bộ lịch sử</button>}
    </div>
    {!attempts.length ? <>
      <EmptyState icon={History} title="Bạn chưa hoàn thành đề thi nào" description="Kết quả và bài làm sẽ xuất hiện tại đây sau khi nộp bài." />
      <button className="button button-primary history-start" onClick={onStart}>Chọn đề thi <ChevronRight size={17} /></button>
    </> : <div className="panel table-panel"><div className="table-scroll"><table>
      <thead><tr><th>Mã đề</th><th>Ngày làm bài</th><th>Điểm</th><th>Kết quả</th><th></th></tr></thead>
      <tbody>{attempts.map(attempt => <tr key={attempt.id}><th scope="row">{attempt.code}<small>Hạng {attempt.license} · {questionBankFor(catalog, attempt.bankSource).name} · {period(attempt.edition)}</small></th><td>{new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(attempt.date)}</td><td>{attempt.score}/{attempt.rules.count}</td><td><span className={attempt.passed ? 'status pass' : 'status fail'}>{attempt.passed ? 'Đạt' : 'Chưa đạt'}</span></td><td><button className="text-button" onClick={() => onOpen(attempt)}>Xem <ChevronRight size={16} /></button></td></tr>)}</tbody>
    </table></div></div>}
  </>;
}
