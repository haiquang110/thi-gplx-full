import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, BusFront, CarFront, CheckCircle2, ChevronDown, CircleHelp, ClipboardList, Clock3, FileText, Info, LayoutGrid, Motorbike, Play, ShieldCheck, TrafficCone, Truck, TruckElectric } from 'lucide-react';
import { useState } from 'react';
import { period, type Catalog, type Edition, type License, type Page, type Progress, type VehicleGroup } from './model';

export const vehicleIcons = {
  motorcycle: Motorbike, car: CarFront, truck: Truck, bus: BusFront, trailer: TruckElectric
};

const filters: { id: 'all' | VehicleGroup; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'motorcycle', label: 'Xe máy' },
  { id: 'car', label: 'Ô tô' },
  { id: 'truck', label: 'Xe tải' },
  { id: 'bus', label: 'Xe khách' },
  { id: 'trailer', label: 'Rơ moóc' }
];

export function LicensePicker({ catalog, edition, onSelect, compact = false }: {
  catalog: Catalog; edition: Edition; onSelect: (id: string) => void; compact?: boolean;
}) {
  const [group, setGroup] = useState('all');
  const [expanded, setExpanded] = useState(!compact);
  const visible = catalog.licenses.filter(license => group === 'all' || license.group === group);
  const limited = compact && group === 'all' && !expanded;
  return <section id="hang-bang" className="license-section" aria-labelledby="licenses-title">
    <div className="section-heading">
      <div><h2 id="licenses-title">Chọn hạng giấy phép</h2><p>Chọn hạng bằng để xem đề thi phù hợp với bạn.</p></div>
      <div className="section-count"><LayoutGrid size={14} /> {catalog.licenses.length} hạng bằng</div>
    </div>
    <div className="filter-row" aria-label="Lọc theo phương tiện">
      {filters.map(filter => <button key={filter.id} className={group === filter.id ? 'filter active' : 'filter'} aria-pressed={group === filter.id} onClick={() => setGroup(filter.id)}>{filter.label}</button>)}
    </div>
    <div className="license-grid">
      {(limited ? visible.slice(0, 4) : visible).map(license => {
        const Icon = vehicleIcons[license.group];
        const rules = license[edition];
        return <button type="button" key={license.id} className="license-card" onClick={() => onSelect(license.id)}>
          <div className="license-top"><span className={`tile-icon ${license.group}`}><Icon size={23} strokeWidth={1.8} /></span><span className="license-badge">Hạng {license.id}</span></div>
          <h3>{license.name}</h3>
          <p>{license.description}</p>
          <div className="license-bottom">
            <span><FileText size={15} />{rules.count} câu</span><span><Clock3 size={15} />{rules.minutes} phút</span><ArrowUpRight className="license-arrow" size={18} />
          </div>
        </button>;
      })}
    </div>
    {compact && group === 'all' && <button className="button button-light show-all" onClick={() => setExpanded(!expanded)}>{expanded ? 'Thu gọn' : 'Xem tất cả hạng bằng'} <ChevronDown className={expanded ? 'rotated' : ''} size={16} /></button>}
  </section>;
}

export function Dashboard({ catalog, edition, progress, onSelect, navigate }: {
  catalog: Catalog; edition: Edition; progress: Progress; onSelect: (id: string) => void; navigate: (page: Page) => void;
}) {
  const completed = progress.attempts.length;
  const rate = completed ? Math.round(progress.attempts.filter(a => a.passed).length / completed * 100) : null;
  return <>
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-label"><span></span> ÔN THI GPLX 2026–2027</div>
        <h1>Ôn thi bằng lái xe</h1>
        <p>Luyện đề theo từng hạng bằng với bộ 600 câu hỏi của Cục Cảnh sát giao thông.</p>
        <div className="hero-actions">
          <button className="button button-primary" onClick={() => document.getElementById('hang-bang')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}><Play size={16} fill="currentColor" /> Bắt đầu thi thử</button>
          <button className="button button-glass" onClick={() => navigate('study')}><BookOpen size={17} /> Ôn tập câu hỏi</button>
        </div>
      </div>
    </section>
    <section className="metrics" aria-label="Ngân hàng và tiến độ">
      <Metric icon={BookOpen} color="green" value={String(catalog.bankCount)} title="Câu hỏi trong ngân hàng" />
      <Metric icon={TrafficCone} color="amber" value={String(catalog.criticalCount)} title="Câu điểm liệt" />
      <Metric icon={ClipboardList} color="blue" value={String(completed)} title="Đề đã hoàn thành" />
      <Metric icon={CheckCircle2} color="purple" value={rate === null ? '—' : `${rate}%`} title="Tỷ lệ đạt" />
    </section>
    <LicensePicker catalog={catalog} edition={edition} onSelect={onSelect} compact />
    <section className="dashboard-links" aria-label="Thông tin và tiến độ">
      <div className="panel mini-panel"><span className="tile-icon green"><ShieldCheck size={22} /></span><div><h3>Quy định và hạng bằng cũ</h3><p>Tra hạng A2, B1 ô tô và B2 theo quy định chuyển tiếp.</p></div><button className="icon-button" aria-label="Xem quy định thi và hạng bằng cũ" onClick={() => navigate('rules')}><ArrowRight size={19} /></button></div>
      <div className="panel mini-panel"><span className="tile-icon blue"><BookOpen size={22} /></span><div><h3>Tiến độ ôn tập</h3><p>Đã luyện {progress.studied.length}/{catalog.bankCount} câu trong ngân hàng.</p></div><button className="icon-button" aria-label="Mở ôn tập" onClick={() => navigate('study')}><ArrowRight size={19} /></button></div>
    </section>
  </>;
}

function Metric({ icon: Icon, color, value, title }: { icon: typeof BookOpen; color: string; value: string; title: string }) {
  return <div className="metric"><span className={`tile-icon ${color}`}><Icon size={21} strokeWidth={1.9} /></span><div><strong>{value}</strong><span>{title}</span></div></div>;
}

export function RulesPage({ catalog, onSelect }: { catalog: Catalog; onSelect: (id: string) => void }) {
  return <>
    <div className="page-heading"><h1>Quy định sát hạch</h1><p>Cấu trúc thi lý thuyết và các mốc áp dụng trong năm 2026–2027.</p></div>
    <div className="timeline">
      <div className="panel timeline-item"><span className="tile-icon green"><ShieldCheck size={21} /></span><div><h3>Đến hết 28/02/2027</h3><p>Mỗi đề có một câu điểm liệt. Đề thi thử lấy câu theo nhóm nội dung quy định tại Công văn 2262/CSGT-P5.</p></div></div>
      <div className="panel timeline-item"><span className="tile-icon blue"><ArrowDown size={21} /></span><div><h3>Từ 01/03/2027</h3><p>Thông tư 108/2026/TT-BCA tăng số câu và thời gian thi. Điểm đạt tối thiểu là 90%.</p></div></div>
    </div>
    <div className="notice"><Info size={18} /><div>Đề luyện theo cấu trúc 2027 sử dụng bộ 600 câu hiện hành. Ngân hàng và phân bổ câu hỏi chính thức dành riêng cho cấu trúc này chưa được xác minh.</div></div>
    <div className="panel table-panel">
      <h2>Cấu trúc theo hạng</h2>
      <div className="table-scroll"><table>
        <thead><tr><th>Hạng</th><th>{period('current')}</th><th>{period('future')}</th></tr></thead>
        <tbody>{catalog.licenses.map(license => <tr key={license.id}><th scope="row">{license.id}</th><td>{formatRules(license.current)}</td><td>{formatRules(license.future)}</td></tr>)}</tbody>
      </table></div>
    </div>
    <div className="panel info-panel">
      <h2>Hạng bằng trước năm 2025</h2>
      {catalog.legacy.map(item => <div className="legacy-row" key={item.id}><span className="license-badge">{item.id === 'B1-oto' ? 'B1 ô tô' : item.id}</span><div><strong>{item.name}</strong><p>{item.note}</p><button className="text-button" onClick={() => onSelect(item.suggested)}>Luyện đề hạng {item.suggested} <ArrowRight size={15} /></button></div></div>)}
      <p className="muted">Hạng B1 cấp mới áp dụng cho mô tô ba bánh và xe thuộc hạng A1.</p>
      <a href={catalog.sources.transition} target="_blank" rel="noreferrer">Xem Điều 89 và quy định chuyển tiếp <ArrowUpRight size={15} /></a>
    </div>
    <div className="panel info-panel">
      <h2>Trình tự và bài thi thực hành</h2>
      <p>Từ 01/07/2026, thí sinh thi tuần tự. Mô tô thi lý thuyết rồi thực hành trong hình. Ô tô thi lý thuyết, thực hành trong hình rồi trên đường. Bài mô phỏng trên máy tính đã được bỏ.</p>
      <p className="practice-note">Từ 01/03/2027, bài thi ô tô trên đường dài tối thiểu 5 km và bổ sung các nội dung như vượt xe, chuyển làn, nhường đường cho người đi bộ.</p>
    </div>
    <div className="panel info-panel">
      <h2>Nguồn chính thức</h2>
      <div className="source-list">
        {[
          ['bank', 'Bộ 600 câu hỏi của Cục Cảnh sát giao thông'],
          ['guide', 'Hướng dẫn sử dụng theo Công văn 2262/CSGT-P5'],
          ['current', 'Thông tư 12/2025/TT-BCA'],
          ['future', 'Thông tư 108/2026/TT-BCA'],
          ['license', 'Danh mục các hạng giấy phép lái xe'],
          ['trafficLaw', 'Luật Trật tự, an toàn giao thông đường bộ']
        ].map(([key, title]) => <a href={catalog.sources[key]} key={key} target="_blank" rel="noreferrer"><FileText size={16} />{title}<ArrowUpRight size={15} /></a>)}
      </div>
    </div>
    <div className="panel info-panel">
      <h2>Tài liệu ôn tập tham khảo</h2>
      <div className="source-list">
        <a href={catalog.sources.studyArticle} target="_blank" rel="noreferrer"><BookOpen size={16} /> Bộ 600 câu và giải thích trực tuyến của Đào Tạo Lái Xe HD <ArrowUpRight size={15} /></a>
        <a href={catalog.sources.studyPdf} target="_blank" rel="noreferrer"><FileText size={16} /> Bản PDF 600 câu trên Google Drive <ArrowUpRight size={15} /></a>
      </div>
    </div>
  </>;
}

const formatRules = (rules: License['current']) => `${rules.count} câu · ${rules.minutes} phút · đạt ${rules.pass}`;

export function EmptyState({ icon: Icon = CircleHelp, title, description }: { icon?: typeof CircleHelp; title: string; description: string }) {
  return <div className="panel empty"><span className="tile-icon green"><Icon size={23} /></span><h3>{title}</h3><p>{description}</p></div>;
}
