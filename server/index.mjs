import { createServer } from 'node:http';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, defaultBankSource, legacy, licenses, questionBanks, sources } from './catalog.mjs';
import { bankFor, bankHashFor, categoryFor, examQuestions, getLicense, getQuestion, grade, isCritical, questionView, randomSeed } from './exams.mjs';

const root = fileURLToPath(new URL('../dist', import.meta.url));
const key = process.env.EXAM_TOKEN_KEY || randomBytes(32);
const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '127.0.0.1';
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.ttf': 'font/ttf' };

function json(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

function error(status, message) {
  return Object.assign(new Error(message), { status });
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 16_384) throw error(413, 'Yêu cầu quá lớn.');
  }
  try {
    const parsed = JSON.parse(body);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch {}
  throw error(400, 'Dữ liệu gửi lên không hợp lệ.');
}

const signature = payload => createHmac('sha256', key).update(payload).digest('base64url');

function sign(session) {
  const payload = Buffer.from(JSON.stringify(session)).toString('base64url');
  return `${payload}.${signature(payload)}`;
}

function readSession(token) {
  if (typeof token === 'string' && token.length <= 1500) {
    const parts = token.split('.');
    if (parts.length === 2) {
      const [payload, supplied] = parts;
      const expected = signature(payload);
      if (Buffer.byteLength(supplied) === expected.length && timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
        const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
        const bankSource = session.bankSource ?? defaultBankSource;
        if (session.bank === bankHashFor(bankSource)) return { ...session, bankSource };
      }
    }
  }
  throw error(409, 'Phiên thi đã hết hiệu lực. Hãy tạo một đề mới.');
}

function licenseRequired(id) {
  const license = getLicense(id);
  if (!license) throw error(400, 'Hạng giấy phép không hợp lệ.');
  return license;
}

function bankRequired(id) {
  const bank = questionBanks.find(item => item.id === (id ?? defaultBankSource));
  if (!bank) throw error(400, 'Nguồn câu hỏi không hợp lệ.');
  return bank;
}

const fold = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd');

async function api(request, response, url) {
  const { pathname, searchParams } = url;
  if (request.method === 'GET' && pathname === '/api/catalog') {
    const catalog = licenses.map(({ quotas, ...license }) => ({ ...license, bankCount: bankFor(license).length }));
    return json(response, 200, { licenses: catalog, categories, legacy, sources, questionBanks, bankCount: 600, criticalCount: 60, fixedPapers: 20 });
  }
  if (request.method === 'GET' && pathname === '/api/questions') {
    const license = licenseRequired(searchParams.get('license'));
    const { id: bankSource } = bankRequired(searchParams.get('bankSource'));
    const category = searchParams.get('category');
    const term = fold((searchParams.get('q') || '').trim().slice(0, 160));
    const ids = new Set((searchParams.get('ids') || '').split(',').map(Number).filter(Boolean));
    const page = Math.max(1, Number.parseInt(searchParams.get('page'), 10) || 1);
    const pageSize = 12;
    const matched = bankFor(license, bankSource).filter(question => (
      (!category || (category === 'critical' ? isCritical(license, question.id) : categoryFor(question.id) === category)) &&
      (!ids.size || ids.has(question.id)) &&
      (!term || String(question.id) === term || fold(question.text).includes(term))
    ));
    return json(response, 200, { total: matched.length, pageSize, questions: matched.slice((page - 1) * pageSize, page * pageSize).map(q => questionView(q, license, true)) });
  }
  if (request.method === 'GET' && /^\/api\/questions\/\d+$/.test(pathname)) {
    const { id: bankSource } = bankRequired(searchParams.get('bankSource'));
    const question = getQuestion(Number(pathname.split('/').at(-1)), bankSource);
    const license = licenseRequired(searchParams.get('license'));
    if (!question || !bankFor(license, bankSource).includes(question)) throw error(404, 'Không tìm thấy câu hỏi.');
    return json(response, 200, questionView(question, license, true));
  }
  if (request.method === 'POST' && pathname === '/api/exams') {
    const { license: id, edition, paper, bankSource: requestedBank } = await readBody(request);
    const license = licenseRequired(id);
    const { id: bankSource, codePrefix } = bankRequired(requestedBank);
    if (!['current', 'future'].includes(edition)) throw error(400, 'Cấu trúc đề không hợp lệ.');
    if (!Number.isInteger(paper) || paper < 0 || paper > 20) throw error(400, 'Mã đề không hợp lệ.');
    const nonce = randomSeed();
    const bankHash = bankHashFor(bankSource);
    const seed = paper ? `${bankHash}:${id}:${edition}:${paper}` : nonce;
    const startedAt = Date.now();
    const rules = license[edition];
    const session = { bank: bankHash, bankSource, id, edition, paper, nonce, seed, startedAt };
    const code = `${edition === 'future' ? '27-' : ''}${codePrefix}${id}-${paper ? String(paper).padStart(2, '0') : nonce.slice(0, 5).toUpperCase()}`;
    const questions = examQuestions(license, edition, seed, bankSource).map(q => {
      const { critical, ...view } = questionView(q, license, false, false);
      return view;
    });
    return json(response, 201, { token: sign(session), license: id, edition, bankSource, code, rules, startedAt, expiresAt: startedAt + rules.minutes * 60_000, questions });
  }
  if (request.method === 'POST' && pathname === '/api/exams/grade') {
    const { token, answers, duration: reportedDuration } = await readBody(request);
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) throw error(400, 'Danh sách đáp án không hợp lệ.');
    const session = readSession(token);
    const license = licenseRequired(session.id);
    const questions = examQuestions(license, session.edition, session.seed, session.bankSource);
    const saved = grade(questions, answers, license, session.edition);
    const measuredDuration = Math.floor((Date.now() - session.startedAt) / 1000);
    const duration = Math.min(license[session.edition].minutes * 60, Math.max(0, Number.isInteger(reportedDuration) ? reportedDuration : measuredDuration));
    return json(response, 200, { ...saved, duration });
  }
  throw error(404, 'Không tìm thấy đường dẫn.');
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await api(request, response, url);
    if (!['GET', 'HEAD'].includes(request.method)) throw error(405, 'Phương thức không được hỗ trợ.');
    const path = decodeURIComponent(url.pathname);
    const file = resolve(root, `.${path === '/' || !extname(path) ? '/index.html' : path}`);
    if (!file.startsWith(root + sep)) throw error(404, 'Không tìm thấy tệp.');
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) throw error(404, 'Không tìm thấy tệp. Chạy npm run build để tạo giao diện.');
    response.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Content-Length': info.size });
    if (request.method === 'HEAD') return response.end();
    createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch (failure) {
    if (!failure.status) console.error(failure);
    if (!response.headersSent) json(response, failure.status || 500, { error: failure.status ? failure.message : 'Có lỗi máy chủ. Vui lòng thử lại.' });
  }
});

server.listen(port, host, () => console.log(`Sát Hạch Việt · http://${host}:${port}`));
