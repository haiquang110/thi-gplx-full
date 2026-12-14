import { ArrowUpRight, BookOpen } from 'lucide-react';
import explanations from '../data/critical-explanations.json';
import type { Catalog } from './model';

const notes: Readonly<Partial<Record<number, string>>> = explanations;

export function AnswerNotes({ id, sources }: { id: number; sources: Catalog['sources'] }) {
  const note = notes[id];

  return <aside className="answer-notes" aria-label="Giải thích đáp án">
    <BookOpen size={19} aria-hidden="true" />
    <div>
      <h3>{note ? 'Giải thích đáp án' : 'Giải thích tham khảo'}</h3>
      {note && <p>{note}</p>}
      <p>Mở phần ôn 600 câu của Đào Tạo Lái Xe HD và chọn câu số {id} để xem lời giải trên trang.</p>
      <a href={sources.studyReference} target="_blank" rel="noreferrer">Mở phần giải thích <ArrowUpRight size={14} /></a>
    </div>
  </aside>;
}
