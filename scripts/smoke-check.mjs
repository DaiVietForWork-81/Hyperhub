import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { stripTypeScriptTypes } from 'node:module';
import { Readable } from 'node:stream';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const loadTs = async (path, transform = (s) => s) => {
  const source = stripTypeScriptTypes(transform(await read(path)));
  return import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
};

const envKeys = [
  'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN', 'BOT_API_URL',
  'BOT_RPC_SECRET', 'X_BOT_SECRET', 'DISCORD_TOKEN',
  'DISCORD_BOT_TOKEN', 'VERCEL',
];
const apiConfig = await loadTs('src/utils/apiConfig.ts');
for (const origin of ['http://192.168.1.213:8080', 'http://192.168.1.213:3000', 'http://localhost:3000', 'https://orbit-psi-black.vercel.app']) {
  globalThis.window = { location: new URL(origin), localStorage: { getItem: () => null } };
  assert.equal(apiConfig.getApiBaseUrl(), '', origin);
}
delete globalThis.window;

// Exercise the real gateway SRS validator; Discord and Turso are isolated network boundaries.
delete process.env.BOT_API_URL;
process.env.TURSO_DATABASE_URL = 'https://test-database.invalid';
process.env.TURSO_AUTH_TOKEN = 'test-only';
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url) => new Response(JSON.stringify(String(url).includes('discord.com')
  ? { id: '101', verified: true }
  : { results: [{ type: 'ok', response: { result: { cols: [], rows: [] } } }] }), { status: 200 });
try {
  const validator = await gateway('srs-validator');
  const headers = { authorization: 'Bearer local-test-learner' };
  const card = { id: 'course:course-one:quiz-one:q1', docId: 0, questionNum: 1, intervalIndex: 0, mistakeCount: 1,
    updatedAt: new Date().toISOString(), courseSource: { courseId: 'course-one', lessonId: 'quiz-one', questionId: 'q1' } };
  assert.equal((await request(validator, '/api/study/srs', 'POST', { cards: [card] }, headers)).code, 200);
  assert.equal((await request(validator, '/api/study/srs', 'POST', { cards: [{ ...card, id: '1_q1' }] }, headers)).code, 400);
  assert.equal((await request(validator, '/api/study/srs', 'POST', { cards: [{ ...card, courseSource: { ...card.courseSource, courseId: '../bad' } }] }, headers)).code, 400);
} finally {
  globalThis.fetch = originalFetch;
  delete process.env.TURSO_DATABASE_URL;
  delete process.env.TURSO_AUTH_TOKEN;
}
for (const key of envKeys) delete process.env[key];

async function gateway(tag) {
  return (await import(new URL(`api/index.js?smoke=${tag}`, root))).default;
}

async function request(handler, url, method = 'GET', body, headers = {}) {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    status(code) { this.code = code; return this; },
    json(value) { this.body = value; return this; },
    send(value) { this.body = value; return this; },
    end() { return this; },
  };
  await handler({ url, method, body, headers, socket: {} }, res);
  return res;
}

const bare = await gateway('bare');
let res = await request(bare, '/api/status');
assert.equal(res.code, 200);
assert.equal(res.body.status, 'backend_unconfigured');
assert.equal(res.body.bot_online, false);

res = await request(bare, '/api/health');
assert.equal(res.code, 200);
assert.equal(res.body.status, 'ok');

res = await request(bare, '/api/documents');
assert.equal(res.code, 503);
assert.equal(res.body.error, 'Backend not configured');
assert.equal((await request(bare, '/api/documents/%2e%2e/test')).code, 400);

for (const [path, method] of [
  ['/api/study/checkin', 'POST'],
  ['/api/study/exam_attempts', 'GET'],
  ['/api/study/srs', 'GET'],
  ['/api/courses/progress', 'GET'],
  ['/api/courses/enroll', 'GET'],
]) {
  const result = await request(bare, path, method);
  assert.ok([401, 503].includes(result.code), `${path}: ${result.code}`);
}

res = await request(bare, '/api/admin/check');
assert.equal(res.code, 200);
assert.equal(res.body.is_admin, false);
assert.equal((await request(bare, '/api/admin/bootstrap')).code, 403);

process.env.VERCEL = '1';
for (const path of ['/api/admin', '/api/admin/check', '/api/admin/bootstrap', '/api/system', '/api/system/reload']) {
  assert.equal((await request(bare, path)).code, 404, path);
}
delete process.env.VERCEL;

const secret = 'smoke-check-local-secret';
let received;
const server = createServer(async (req, response) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  received = { method: req.method, url: req.url, headers: req.headers, raw };
  response.writeHead(200, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ ok: true }));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

try {
  process.env.BOT_API_URL = `http://127.0.0.1:${server.address().port}`;
  process.env.BOT_RPC_SECRET = secret;
  const proxy = await gateway('proxy');

  // JSON GET proxy + HMAC verify
  res = await request(proxy, '/api/documents?limit=2');
  assert.equal(res.code, 200);
  assert.deepEqual(JSON.parse(res.body.toString()), { ok: true });
  assert.equal(received.method, 'GET');
  assert.equal(received.url, '/api/documents?limit=2');
  assert.ok(Math.abs(Date.now() / 1000 - Number(received.headers['x-rpc-timestamp'])) < 10);
  const expectedGet = createHmac('sha256', secret)
    .update(`${received.headers['x-rpc-timestamp']}:GET:${received.url}:0:`)
    .update(received.raw)
    .digest('hex');
  assert.equal(received.headers['x-rpc-signature'], expectedGet);

  // Multipart upload preserves raw bytes + content-type boundary + exact HMAC
  const boundary = '----OrbitSmokeBoundary';
  const multipartRaw = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="a.txt"\r\nContent-Type: text/plain\r\n\r\nhello\r\n--${boundary}--\r\n`,
  );
  const fakeReq = Readable.from([multipartRaw]);
  fakeReq.url = '/api/documents/upload';
  fakeReq.method = 'POST';
  fakeReq.headers = { 'content-type': `multipart/form-data; boundary=${boundary}` };
  fakeReq.socket = {};
  const mpRes = {
    headers: {},
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    status(code) { this.code = code; return this; },
    json(value) { this.body = value; return this; },
    send(value) { this.body = value; return this; },
    end() { return this; },
  };
  await proxy(fakeReq, mpRes);
  assert.equal(mpRes.code, 200);
  assert.equal(received.headers['content-type'], `multipart/form-data; boundary=${boundary}`);
  assert.deepEqual(received.raw, multipartRaw);
  const expectedMp = createHmac('sha256', secret)
    .update(`${received.headers['x-rpc-timestamp']}:POST:/api/documents/upload:0:`)
    .update(multipartRaw)
    .digest('hex');
  assert.equal(received.headers['x-rpc-signature'], expectedMp);

  await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  res = await request(proxy, '/api/documents');
  assert.equal(res.code, 503);
  assert.match(res.body.toString(), /offline/i);
} finally {
  if (server.listening) await new Promise((resolve) => server.close(resolve));
}

const routeSource = await read('src/utils/routeParser.ts');
async function routes(disabled) {
  const source = routeSource.replaceAll(
    'import.meta',
    `({ env: { VITE_DISABLE_ADMIN: '${disabled}' } })`,
  );
  return import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);
}
const normal = await routes(false);
assert.equal(normal.isAdminHubDisabled(), false);
assert.equal(normal.parseAppRoute('/admin').tab, 'admin');
const disabled = await routes(true);
assert.equal(disabled.isAdminHubDisabled(), true);
assert.equal(disabled.parseAppRoute('/admin').tab, 'overview');
globalThis.window = { location: { hostname: 'example.vercel.app' } };
try {
  assert.equal(normal.isAdminHubDisabled(), true);
  assert.equal(normal.parseAppRoute('/admin').tab, 'overview');
} finally {
  delete globalThis.window;
}

const scoring = await loadTs('src/utils/moetScoring.ts', (source) => {
  const original = "import { getStoredDiscordUser } from './discordAuth';";
  assert.ok(source.includes(original), 'discordAuth import changed');
  return source.replace(original, 'const getStoredDiscordUser = () => null;');
});
assert.equal(scoring.isShortAnswerMatch('1,01', '1'), true);
assert.equal(scoring.isShortAnswerMatch('1.011', '1'), false);
assert.equal(scoring.isShortAnswerMatch('', '0'), false);
const storedCards = new Map();
globalThis.window = { localStorage: {
  getItem: (key) => storedCards.get(key) ?? null,
  setItem: (key, value) => storedCards.set(key, value),
} };
const cardInput = { docId: 0, docTitle: 'Course', subject: 'TOAN', questionNum: 1, questionText: 'Derivative?', correctAnswer: 'A' };
const courseSource = { courseId: 'course-one', lessonId: 'quiz-one', questionId: 'q1' };
const firstCard = scoring.saveSrsMistakeCard({ ...cardInput, courseSource });
const otherCard = scoring.saveSrsMistakeCard({ ...cardInput, courseSource: { ...courseSource, courseId: 'course-two' } });
assert.notEqual(firstCard.id, otherCard.id);
assert.equal(scoring.saveSrsMistakeCard({ ...cardInput, courseSource }).mistakeCount, 2);
assert.equal(scoring.getSrsMistakeCards().length, 2);
assert.deepEqual(firstCard.courseSource, courseSource);
delete globalThis.window;

const base = {
  part1Count: 1,
  mcqAnswers: { 1: 'a' },
  tfAnswers: {},
  shortAnswers: {},
  answerKeys: { 1: 'A' },
};
let grade = scoring.gradeMoet2025Exam({
  ...base,
  tfAnswers: { '1_a': true, '1_b': false, '1_c': true, '1_d': false },
  shortAnswers: { 1: '1,01' },
  answerKeys: { 1: 'A', tf_1_a: 'T', tf_1_b: 'F', tf_1_c: 'Đ', tf_1_d: 'S', short_1: '1' },
});
assert.equal(grade.part2Earned, 1);
assert.equal(grade.part3Earned, 0.5);
assert.equal(grade.totalScore10, 10);
grade = scoring.gradeMoet2025Exam({
  ...base,
  part1Count: 2,
  answerKeys: { 1: 'A', tf_1_a: 'T' },
});
assert.equal(grade.isPartialKey, true);
assert.equal(grade.incompleteTfCount, 1);
assert.equal(grade.detailsByKey.p2_1, undefined);

console.log('Smoke checks passed');
