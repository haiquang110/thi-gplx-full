export type Edition = 'current' | 'future';
export type BankSource = 'bocongan' | 'daotaolaixehd';
export type VehicleGroup = 'motorcycle' | 'car' | 'truck' | 'bus' | 'trailer';
export type Page = 'home' | 'exam' | 'study' | 'critical' | 'history' | 'rules';

export type ExamRules = { count: number; minutes: number; pass: number; critical: boolean };
export type QuestionBank = { id: BankSource; name: string; pdf: string; codePrefix: string };
export type License = {
  id: string;
  name: string;
  group: VehicleGroup;
  description: string;
  bankCount: number;
  current: ExamRules;
  future: ExamRules;
};

export type Catalog = {
  licenses: License[];
  categories: { id: string; name: string; last: number }[];
  legacy: { id: string; name: string; suggested: string; note: string }[];
  sources: Record<string, string>;
  questionBanks: QuestionBank[];
  bankCount: number;
  criticalCount: number;
  fixedPapers: number;
};

export type Question = {
  id: number;
  text: string;
  options: string[];
  category: string;
  images: string[];
  page: number;
  critical?: boolean;
  correct?: number;
  picked?: number | null;
};

export type Exam = {
  token: string;
  license: string;
  code: string;
  edition: Edition;
  bankSource?: BankSource;
  rules: ExamRules;
  startedAt: number;
  expiresAt: number;
  questions: Question[];
};

export type Draft = {
  exam: Exam;
  answers: Record<number, number>;
  marked: number[];
  index: number;
  localStartedAt?: number;
  submittedAt?: number;
  showCorrect?: boolean;
};

export type Grade = { score: number; failedCritical: boolean; passed: boolean; duration: number; details: Question[] };
export type Attempt = Omit<Exam, 'token' | 'questions' | 'startedAt' | 'expiresAt'> & Grade & { id: string; date: number };
export type Progress = { studied: number[]; missed: number[]; saved: number[]; attempts: Attempt[] };

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function storeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the current session usable when storage is blocked or full.
  }
}

export async function api<T>(path: string, payload?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api' + path, {
    signal,
    ...(payload !== undefined && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'Không kết nối được với máy chủ. Vui lòng thử lại.');
  return data;
}

export const period = (edition: Edition) => edition === 'current' ? 'Đến 28/02/2027' : 'Từ 01/03/2027';
export const questionBankFor = (catalog: Catalog, id?: BankSource) => (
  catalog.questionBanks.find(bank => bank.id === id) ?? catalog.questionBanks[0]
);
export const activeEdition = (): Edition => {
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format();
  return date < '2027-03-01' ? 'current' : 'future';
};
