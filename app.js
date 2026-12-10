/* AI 캐릭터 메신저 — GitHub Pages + Contents API + Actions */
'use strict';

const DATA_BRANCH = 'data';
const CONFIG_PATH = 'data/config.json';
const CHAT_PATH = 'data/chat.json';
const HOMPY_PATH = 'data/hompy.json';
const WORKFLOW = 'reply.yml';
const LS = { repo: 'msg.repo', token: 'msg.token', key: 'msg.key' };

// 같이 쓰는 미니홈피 (Supabase). 키는 공개용(publishable) 키라 코드에 둬도 된다.
// 공유 암호는 코드에 두지 않고 설정(암호화된 config.json)에 넣는다.
const SB_URL = 'https://yhvigzldqvtvrodzzlut.supabase.co';
const SB_KEY = 'sb_publishable_EP9sLwdQilOYFyFy5hAs1Q_ssqNMW3z';
const CHERRY_HOME = 'cherrytalk:me';

const DEFAULT_HOMPY = {
  enabled: false, space: '', app: '', addr: 'bomin', intro: '', nick: '', mood: '',
  birth: '', theme: '', skin: '', point: '', cover: '',
  posts_per_day: 2, active_start: 10, active_end: 24, reply_enabled: true, avatar_url: '',
  auto_accept: true, feed_comment: true,
};
const EMPTY_HOMPY = { posts: {}, requests: {}, replied_comments: [], replied_guest: [], post_log: [], commented_posts: [] };

const DEFAULT_CONFIG = {
  nai_enabled: false,
  nai_style: 'masterpiece, best quality',
  nai_char: '',
  nai_negative: '',
  hompy: DEFAULT_HOMPY,
  character_name: '류보민',
  user_name: '차나희',
  prompt: '',
  style_examples: '',
  timezone: 'Asia/Seoul',
  avatar: '',
  model: 'claude-sonnet-5-5',
  max_bubbles: 4,
  batch_delay_sec: 3,
  recent_count: 40,
  summarize_after: 80,
  max_tokens: 1024,
};
const EMPTY_CHAT = { messages: [], summary: '', summary_until: null };

const state = {
  repo: '', token: '', keyB64: '', cryptoKey: null,
  config: { ...DEFAULT_CONFIG },
  chat: { ...EMPTY_CHAT, messages: [] },
  pending: [],          // 아직 커밋 안 된 내 메시지
  flushTimer: null,
  flushing: false,
  waiting: false,       // 답장 작업 진행 중
  replyError: '',
  draftAvatar: null,
  redrawing: new Set(), // 다시 그리는 중인 채팅 그림 id
  hompy: null,          // 미니홈피 화면 데이터
  hompyBusy: new Set(), // 'post' | 'reply' | 글 id
};

// 앱 이름: 처음 켜질 때 영문 소문자+숫자 8자로 자동으로 만들고 절대 안 바꾼다
function makeAppName() {
  const a = 'abcdefghijklmnopqrstuvwxyz', an = a + '0123456789';
  const r = crypto.getRandomValues(new Uint8Array(8));
  let s = a[r[0] % 26];
  for (let i = 1; i < 8; i++) s += an[r[i] % 36];
  return s;
}
async function ensureAppName() {
  if (state.config.hompy.app) return;
  const name = makeAppName();
  state.config = await updateFile(CONFIG_PATH, DEFAULT_CONFIG, (c) => {
    const m = mergeConfig(c);
    if (!m.hompy.app) m.hompy.app = name;   // 다른 기기가 먼저 만들었으면 그걸 쓴다
    return m;
  }, 'config: app name');
}

function mergeConfig(data) {
  const d = data || {};
  return { ...DEFAULT_CONFIG, ...d, hompy: { ...DEFAULT_HOMPY, ...(d.hompy || {}) } };
}

const $ = (id) => document.getElementById(id);

/* ========== 유틸 ========== */
function bytesToB64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < arr.length; i += 0x8000) s += String.fromCharCode.apply(null, arr.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64ToBytes(b64) {
  const s = atob(b64.replace(/\s/g, ''));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);

let toastTimer;
function toast(text, ms = 2600) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('복사했어요'); }
  catch { prompt('아래 내용을 길게 눌러 복사하세요', text); }
}

/* ========== 암호화 (AES-256-GCM) ========== */
async function importKey(b64) {
  let raw;
  try { raw = b64ToBytes(b64.trim()); } catch { throw new Error('암호 열쇠 형식이 이상해요 (base64가 아니에요).'); }
  if (raw.length !== 32) throw new Error('암호 열쇠는 32바이트여야 해요. 지금은 ' + raw.length + '바이트예요.');
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
function generateKey() {
  return bytesToB64(crypto.getRandomValues(new Uint8Array(32)));
}
async function encryptJSON(obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify(obj));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, state.cryptoKey, plain);
  return JSON.stringify({ v: 1, alg: 'AES-256-GCM', iv: bytesToB64(iv), ct: bytesToB64(ct) });
}
async function decryptJSON(text) {
  const box = JSON.parse(text);
  if (!box || !box.iv || !box.ct) throw new Error('암호화된 파일 형식이 아니에요.');
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(box.iv) }, state.cryptoKey, b64ToBytes(box.ct));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new Error('암호를 풀 수 없어요. 열쇠가 저장소에 쓴 것과 같은지 확인하세요.');
  }
}

/* ========== GitHub API ========== */
async function gh(path, opts = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: 'Bearer ' + state.token,
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (opts.body) headers['Content-Type'] = 'application/json';
  const res = await fetch('https://api.github.com' + path, { ...opts, headers, cache: 'no-store' });
  if (res.status === 204) return null;
  let data = null;
  const text = await res.text();
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }
  if (!res.ok) {
    const err = new Error(ghMessage(res.status, data));
    err.status = res.status;
    throw err;
  }
  return data;
}
function ghMessage(status, data) {
  const m = (data && data.message) || '';
  if (status === 401) return 'GitHub 토큰이 틀렸거나 만료됐어요.';
  if (status === 403) return '토큰 권한이 부족해요 (Contents, Actions 읽기/쓰기). ' + m;
  if (status === 404) return '찾을 수 없어요. 저장소 이름과 토큰의 저장소 선택을 확인하세요.';
  return 'GitHub 오류 ' + status + (m ? ': ' + m : '');
}
const repoPath = (p) => '/repos/' + state.repo + p;

async function ensureDataBranch() {
  try {
    await gh(repoPath('/git/ref/heads/' + DATA_BRANCH));
    return;
  } catch (e) {
    if (e.status !== 404) throw e;
  }
  const repo = await gh(repoPath(''));
  const base = await gh(repoPath('/git/ref/heads/' + repo.default_branch));
  await gh(repoPath('/git/refs'), {
    method: 'POST',
    body: JSON.stringify({ ref: 'refs/heads/' + DATA_BRANCH, sha: base.object.sha }),
  });
}

// 파일 원본(base64) 받기 → { b64, sha } (없으면 null)
async function readMeta(path) {
  let meta;
  try {
    meta = await gh(repoPath('/contents/' + path + '?ref=' + DATA_BRANCH + '&t=' + Date.now()));
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
  let b64 = meta.content;
  if (!b64 && meta.sha) {
    // 1MB가 넘으면 content가 비어 있으니 blob으로 받는다
    const blob = await gh(repoPath('/git/blobs/' + meta.sha));
    b64 = blob.content;
  }
  return { b64: b64 || '', sha: meta.sha };
}

// 파일 읽기 → { data, sha }  (없으면 data=null)
async function readFile(path) {
  const meta = await readMeta(path);
  if (!meta) return { data: null, sha: null };
  const text = atob(meta.b64.replace(/\s/g, ''));
  return { data: await decryptJSON(text), sha: meta.sha };
}

// 암호화된 그림 파일: [iv 12바이트][암호문]
async function decryptBytes(bytes) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, state.cryptoKey, bytes.slice(12));
  return new Uint8Array(plain);
}
const imgCache = new Map();
function imageURL(path) {
  if (!imgCache.has(path)) {
    const p = readMeta(path)
      .then((meta) => { if (!meta) throw new Error('그림 파일이 없어요.'); return decryptBytes(b64ToBytes(meta.b64)); })
      .then((b) => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })))
      .catch((e) => { imgCache.delete(path); throw e; });
    imgCache.set(path, p);
  }
  return imgCache.get(path);
}

async function writeFile(path, data, sha, message) {
  const body = { message, content: btoa(await encryptJSON(data)), branch: DATA_BRANCH };
  if (sha) body.sha = sha;
  const res = await gh(repoPath('/contents/' + path), { method: 'PUT', body: JSON.stringify(body) });
  return res.content.sha;
}

// 받아오기 → 다시 적용 → 올리기, 부딪히면 재시도
async function updateFile(path, fallback, mutate, message) {
  let lastErr;
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, sha } = await readFile(path);
    const next = mutate(structuredClone(data ?? fallback));
    try {
      await writeFile(path, next, sha, message);
      return next;
    } catch (e) {
      lastErr = e;
      if (e.status === 409 || e.status === 422) { await sleep(400 + attempt * 600); continue; }
      throw e;
    }
  }
  throw lastErr;
}

/* ========== 시간 표시 ========== */
function tz() {
  const z = state.config.timezone || 'Asia/Seoul';
  try { new Intl.DateTimeFormat('ko-KR', { timeZone: z }); return z; } catch { return 'Asia/Seoul'; }
}
function dayKey(iso) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz(), year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
}
function dayLabel(iso) {
  return new Intl.DateTimeFormat('ko-KR', { timeZone: tz(), year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(iso));
}
function timeLabel(iso) {
  return new Intl.DateTimeFormat('ko-KR', { timeZone: tz(), hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
}
const minuteKey = (iso) => dayKey(iso) + ' ' + timeLabel(iso);

/* ========== 프사 ========== */
function defaultAvatar(name) {
  const ch = (name || '?').trim().slice(-2, -1) || (name || '?').slice(0, 1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f0c2"/><stop offset="1" stop-color="#fff6e4"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#g)"/>
    <text x="50" y="50" dy=".35em" text-anchor="middle" font-size="42" font-family="sans-serif" font-weight="700" fill="#5f8a2c">${ch.replace(/[<&>]/g, '')}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const avatarSrc = () => state.config.avatar || defaultAvatar(state.config.character_name);

function resizeImage(file, size = 256) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const s = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('이미지를 열 수 없어요.')); };
    img.src = url;
  });
}

/* ========== 화면 그리기 ========== */
function show(screen) {
  for (const id of ['setup', 'chat', 'settings', 'hompy']) {
    $(id).hidden = id !== screen && !(id === 'chat' && (screen === 'settings' || screen === 'hompy'));
  }
}

function renderHeader() {
  $('top-name').textContent = state.config.character_name || '캐릭터';
  $('top-avatar').src = avatarSrc();
  document.title = state.config.character_name || '메신저';
}

function renderMessages() {
  const box = $('messages');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  const list = [
    ...state.chat.messages,
    ...state.pending.map((m) => ({ ...m, _pending: true })),
  ];
  box.textContent = '';

  if (!list.length && !state.waiting) {
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = `${state.config.character_name}에게 첫 메시지를 보내 보세요 💬`;
    box.appendChild(e);
  }

  let prevDay = null;
  list.forEach((m, i) => {
    const day = dayKey(m.ts);
    if (day !== prevDay) {
      const d = document.createElement('div');
      d.className = 'divider';
      d.innerHTML = '<span></span>';
      d.firstChild.textContent = dayLabel(m.ts);
      box.appendChild(d);
    }
    const prev = list[i - 1];
    const next = list[i + 1];
    const groupStart = !prev || prev.role !== m.role || day !== prevDay || minuteKey(prev.ts) !== minuteKey(m.ts);
    const showTime = !next || next.role !== m.role || minuteKey(next.ts) !== minuteKey(m.ts) || !!next._pending !== !!m._pending;
    prevDay = day;
    box.appendChild(m.role === 'user' ? mineRow(m, groupStart, showTime) : theirsRow(m, groupStart, showTime));
  });

  if (state.waiting) box.appendChild(typingRow(!list.length || list[list.length - 1].role !== 'assistant'));

  renderReplyBar();
  if (nearBottom || state.forceScroll) { box.scrollTop = box.scrollHeight; state.forceScroll = false; }
}

function bubble(text) {
  const b = document.createElement('div');
  b.className = 'bubble';
  b.textContent = text;
  return b;
}
function meta(m, showTime) {
  const t = document.createElement('div');
  t.className = 'meta';
  if (m._pending) {
    const p = document.createElement('span');
    p.className = 'pending-label';
    p.textContent = '보내는 중';
    t.appendChild(p);
  }
  if (showTime) t.appendChild(document.createTextNode(timeLabel(m.ts)));
  return t;
}
function mineRow(m, groupStart, showTime) {
  const row = document.createElement('div');
  row.className = 'msg-row mine' + (groupStart ? ' group-start' : '') + (m._pending ? ' pending' : '');
  const line = document.createElement('div');
  line.className = 'line';
  line.append(bubble(m.text), meta(m, showTime || m._pending));
  row.appendChild(line);
  return row;
}
function theirsRow(m, groupStart, showTime) {
  const row = document.createElement('div');
  row.className = 'msg-row theirs' + (groupStart ? ' group-start' : '');
  const wrap = document.createElement('div');
  wrap.className = 'theirs-wrap';
  const slot = document.createElement('div');
  slot.className = 'avatar-slot';
  const col = document.createElement('div');
  col.className = 'theirs-col';
  if (groupStart) {
    const img = document.createElement('img');
    img.className = 'avatar msg';
    img.src = avatarSrc();
    img.alt = '';
    slot.appendChild(img);
    const name = document.createElement('div');
    name.className = 'sender';
    name.textContent = state.config.character_name;
    col.appendChild(name);
  }
  const line = document.createElement('div');
  line.className = 'line';
  line.append(isPhoto(m) ? photoBubble(m) : bubble(m.text), meta(m, showTime));
  col.appendChild(line);
  wrap.append(slot, col);
  row.appendChild(wrap);
  return row;
}
const isPhoto = (m) => m.role === 'assistant' && m.caption != null && !m.text;

function photoBubble(m) {
  const box = document.createElement('div');
  box.className = 'photo';
  box.style.aspectRatio = (m.w && m.h) ? `${m.w} / ${m.h}` : '1 / 1';
  if (m.img) {
    const img = document.createElement('img');
    img.alt = m.caption || '사진';
    imageURL(m.img).then((u) => { img.src = u; }).catch(() => box.classList.add('broken'));
    img.onclick = () => img.src && openViewer(img.src);
    box.appendChild(img);
  }
  if (!m.img || m.img_error) {
    const ph = document.createElement('div');
    ph.className = 'photo-ph';
    ph.textContent = (m.img_error && !m.img) ? '사진을 못 그렸어요\n' + (m.caption || '') : '📷 ' + (m.caption || '');
    box.appendChild(ph);
  }
  if (state.redrawing.has(m.id)) {
    const busy = document.createElement('div');
    busy.className = 'photo-busy';
    busy.textContent = '다시 그리는 중…';
    box.appendChild(busy);
  }
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'photo-more';
  more.setAttribute('aria-label', '그림 메뉴');
  more.textContent = '⋯';
  more.onclick = (e) => { e.stopPropagation(); photoMenu(m); };
  box.appendChild(more);
  return box;
}

function typingRow(withHead) {
  const row = theirsRow({ text: '', ts: new Date().toISOString() }, withHead, false);
  const b = row.querySelector('.bubble');
  b.className = 'bubble typing';
  b.innerHTML = '<i></i><i></i><i></i>';
  row.querySelector('.meta').remove();
  return row;
}

function lastIsUnanswered() {
  const msgs = state.chat.messages;
  return msgs.length > 0 && msgs[msgs.length - 1].role === 'user';
}
function renderReplyBar() {
  const show = !state.waiting && !state.flushing && !state.pending.length && (state.replyError || lastIsUnanswered());
  $('reply-bar').hidden = !show;
  $('reply-error').textContent = state.replyError || '아직 답장이 없어요.';
}

/* ========== 데이터 불러오기 ========== */
async function loadConfig() {
  const { data } = await readFile(CONFIG_PATH);
  state.config = mergeConfig(data);
  return data;
}
async function loadChat() {
  const { data } = await readFile(CHAT_PATH);
  state.chat = { ...EMPTY_CHAT, ...(data || {}) };
  state.chat.messages = state.chat.messages || [];
}

let refreshing = false;
async function refresh() {
  if (refreshing || !state.cryptoKey) return;
  refreshing = true;
  try {
    await Promise.all([loadConfig(), loadChat()]);
    await ensureAppName();
    renderHeader();
    renderMessages();
    if (!state.waiting) resumeRunningJob();
  } catch (e) {
    toast(e.message, 4000);
  } finally {
    refreshing = false;
  }
}

/* ========== 보내기 ========== */
function send() {
  const input = $('input');
  const text = input.value.replace(/\s+$/, '');
  if (!text.trim()) return;
  state.pending.push({ id: uid(), role: 'user', text, ts: new Date().toISOString() });
  state.replyError = '';
  input.value = '';
  autoGrow();
  updateSendBtn();
  state.forceScroll = true;
  renderMessages();
  clearTimeout(state.flushTimer);
  const delay = Math.max(0, Number(state.config.batch_delay_sec) || 0) * 1000;
  state.flushTimer = setTimeout(flush, delay);
}

async function flush() {
  if (state.flushing || !state.pending.length) return;
  state.flushing = true;
  const batch = state.pending.slice();
  try {
    state.chat = await updateFile(CHAT_PATH, EMPTY_CHAT, (chat) => {
      chat.messages = chat.messages || [];
      const have = new Set(chat.messages.map((m) => m.id));
      for (const m of batch) if (!have.has(m.id)) chat.messages.push(m);
      return chat;
    }, 'chat: user message');
    state.pending = state.pending.filter((m) => !batch.includes(m));
  } catch (e) {
    state.flushing = false;
    state.replyError = '메시지를 저장하지 못했어요. ' + e.message;
    renderMessages();
    return;
  }
  state.flushing = false;
  renderMessages();
  if (state.pending.length) { flush(); return; }
  if (!state.waiting) requestReply();
}

/* ========== 답장 요청과 확인 ========== */
async function requestReply() {
  if (state.waiting) return;
  state.waiting = true;
  state.replyError = '';
  state.forceScroll = true;
  renderMessages();
  let ok = false;
  try {
    const run = await runTask('reply');
    await loadChat();
    if (run.conclusion === 'success' || run.conclusion === 'cancelled') ok = !lastIsUnanswered();
    if (!ok) state.replyError = run.conclusion === 'success' ? '답장이 비어 있어요.' : '답장 작업이 실패했어요 (Actions 탭 확인).';
  } catch (e) {
    state.replyError = e.message;
  }
  state.waiting = false;
  state.forceScroll = true;
  renderMessages();
  // 기다리는 동안 새로 보낸 메시지가 있으면 이어서 요청
  if (ok && lastIsUnanswered()) requestReply();
}

// 답장 작업 실행 → 끝날 때까지 기다림. task: reply / redraw / post / hompy
async function runTask(task, target = '') {
  const requestId = uid();
  if (!state.defaultBranch) state.defaultBranch = (await gh(repoPath(''))).default_branch;
  await gh(repoPath('/actions/workflows/' + WORKFLOW + '/dispatches'), {
    method: 'POST',
    body: JSON.stringify({ ref: state.defaultBranch, inputs: { request_id: requestId, task, target } }),
  });
  const runId = await findRun(requestId);
  return waitForRun(runId);
}

async function findRun(requestId) {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    await sleep(2500);
    const res = await gh(repoPath('/actions/workflows/' + WORKFLOW + '/runs?event=workflow_dispatch&per_page=20'));
    const run = (res.workflow_runs || []).find((r) => (r.display_title || r.name || '').includes(requestId));
    if (run) return run.id;
  }
  throw new Error('답장 작업이 시작되지 않았어요. 저장소에 reply.yml이 있는지 확인하세요.');
}

async function waitForRun(runId) {
  const deadline = Date.now() + 5 * 60_000;
  while (Date.now() < deadline) {
    const run = await gh(repoPath('/actions/runs/' + runId));
    if (run.status === 'completed') return run;
    await sleep(3000);
  }
  throw new Error('답장이 너무 오래 걸려요. 잠시 뒤 다시 열어 보세요.');
}

// 앱을 다시 열었을 때 돌고 있는 작업이 있으면 이어서 기다린다
async function resumeRunningJob() {
  try {
    const res = await gh(repoPath('/actions/workflows/' + WORKFLOW + '/runs?event=workflow_dispatch&per_page=10'));
    const running = (res.workflow_runs || []).find((r) => r.status !== 'completed' && /^reply\b/.test(r.display_title || ''));
    if (!running || state.waiting) return;
    state.waiting = true;
    renderMessages();
    let ok = false;
    try { const run = await waitForRun(running.id); await loadChat(); ok = run.conclusion === 'success'; } catch {}
    state.waiting = false;
    state.forceScroll = true;
    renderMessages();
    // 그 사이 보낸 메시지가 답장 없이 남아 있으면 이어서 요청
    if (ok && !state.pending.length && lastIsUnanswered()) requestReply();
  } catch { /* 조용히 무시 */ }
}

/* ========== 입력창 ========== */
function autoGrow() {
  const t = $('input');
  t.style.height = 'auto';
  t.style.height = Math.min(t.scrollHeight, 120) + 'px';
}
function updateSendBtn() { $('send-btn').disabled = !$('input').value.trim(); }
const isTouch = matchMedia('(pointer: coarse)').matches;

/* ========== 설정 화면 ========== */
function openSettings() {
  const c = state.config;
  $('set-char-name').value = c.character_name;
  $('set-user-name').value = c.user_name;
  $('set-prompt').value = c.prompt;
  $('set-examples').value = c.style_examples;
  $('set-timezone').value = c.timezone;
  $('set-max-bubbles').value = c.max_bubbles;
  $('set-batch-delay').value = c.batch_delay_sec;
  $('set-recent').value = c.recent_count;
  $('set-summarize').value = c.summarize_after;
  $('set-model').value = c.model;
  $('set-nai-enabled').checked = !!c.nai_enabled;
  $('set-nai-style').value = c.nai_style;
  $('set-nai-char').value = c.nai_char;
  $('set-nai-negative').value = c.nai_negative;
  const h = c.hompy;
  $('set-hompy-enabled').checked = !!h.enabled;
  $('set-hompy-space').value = h.space;
  $('set-hompy-addr').value = h.addr;
  $('set-hompy-intro').value = h.intro;
  $('set-hompy-mood').value = h.mood;
  $('set-hompy-nick').value = h.nick;
  $('set-hompy-ppd').value = h.posts_per_day;
  $('set-hompy-start').value = h.active_start;
  $('set-hompy-end').value = h.active_end;
  $('set-hompy-reply').checked = !!h.reply_enabled;
  $('set-hompy-accept').checked = !!h.auto_accept;
  $('set-hompy-feedc').checked = !!h.feed_comment;
  $('set-hompy-birth').value = h.birth;
  $('set-hompy-theme').value = h.theme === 'goth' ? 'goth' : '';
  for (const k of ['skin', 'point', 'cover']) {
    $('set-hompy-' + k).value = h[k];
    document.querySelector(`input[type=color][data-for="set-hompy-${k}"]`).value = /^#[0-9a-f]{6}$/i.test(h[k]) ? h[k] : '#ffffff';
  }
  state.draftAvatar = c.avatar;
  $('set-avatar-preview').src = c.avatar || defaultAvatar(c.character_name);
  $('memory-view').textContent = state.chat.summary || '아직 요약된 기억이 없어요.';
  $('dev-repo').textContent = state.repo;
  setStatus('settings-status', '');
  show('settings');
}

function num(id, min, max, fallback) {
  const n = parseInt($(id).value, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

async function saveSettings() {
  const tzValue = $('set-timezone').value.trim() || 'Asia/Seoul';
  try { new Intl.DateTimeFormat('ko-KR', { timeZone: tzValue }); }
  catch { setStatus('settings-status', '시간대 이름이 올바르지 않아요 (예: Asia/Seoul).', true); return; }
  const patch = {
    character_name: $('set-char-name').value.trim() || DEFAULT_CONFIG.character_name,
    user_name: $('set-user-name').value.trim() || DEFAULT_CONFIG.user_name,
    prompt: $('set-prompt').value,
    style_examples: $('set-examples').value,
    timezone: tzValue,
    avatar: state.draftAvatar || '',
    max_bubbles: num('set-max-bubbles', 1, 10, DEFAULT_CONFIG.max_bubbles),
    batch_delay_sec: num('set-batch-delay', 0, 30, DEFAULT_CONFIG.batch_delay_sec),
    recent_count: num('set-recent', 10, 200, DEFAULT_CONFIG.recent_count),
    summarize_after: num('set-summarize', 20, 400, DEFAULT_CONFIG.summarize_after),
    model: $('set-model').value.trim() || DEFAULT_CONFIG.model,
    nai_enabled: $('set-nai-enabled').checked,
    nai_style: $('set-nai-style').value.trim(),
    nai_char: $('set-nai-char').value.trim(),
    nai_negative: $('set-nai-negative').value.trim(),
  };
  if (patch.summarize_after <= patch.recent_count) patch.summarize_after = patch.recent_count + 20;
  const addr = $('set-hompy-addr').value.trim().toLowerCase();
  if (!/^[a-z0-9]+$/.test(addr)) { setStatus('settings-status', '홈피 주소는 영문 소문자와 숫자로만 써 주세요.', true); return; }
  const start = num('set-hompy-start', 0, 23, DEFAULT_HOMPY.active_start);
  const old = state.config.hompy;
  patch.hompy = {
    ...old,
    enabled: $('set-hompy-enabled').checked,
    space: $('set-hompy-space').value.trim(),
    addr,
    intro: $('set-hompy-intro').value.trim(),
    mood: $('set-hompy-mood').value.trim(),
    nick: $('set-hompy-nick').value.trim(),
    posts_per_day: num('set-hompy-ppd', 0, 12, DEFAULT_HOMPY.posts_per_day),
    active_start: start,
    active_end: Math.max(start + 1, num('set-hompy-end', 1, 24, DEFAULT_HOMPY.active_end)),
    reply_enabled: $('set-hompy-reply').checked,
    auto_accept: $('set-hompy-accept').checked,
    feed_comment: $('set-hompy-feedc').checked,
    birth: $('set-hompy-birth').value.trim(),
    theme: $('set-hompy-theme').value,
  };
  for (const k of ['skin', 'point', 'cover']) {
    const v = $('set-hompy-' + k).value.trim();
    if (v && !/^#[0-9a-fA-F]{6}$/.test(v)) { setStatus('settings-status', '색은 #f0e6f7 같은 모양으로 써 주세요 (비우면 기본).', true); return; }
    patch.hompy[k] = v.toLowerCase();
  }
  if (patch.hompy.enabled && !patch.hompy.space) { setStatus('settings-status', '미니홈피를 쓰려면 공유 암호를 넣어 주세요.', true); return; }
  if (patch.hompy.space && !spaceOk(patch.hompy.space)) { setStatus('settings-status', SPACE_MSG, true); return; }

  $('save-settings').disabled = true;
  setStatus('settings-status', '저장하는 중…');
  let homeError = '';
  try {
    // 미니홈피를 쓰면 홈 정보(이름·소개·기분·프사)를 같이 올린다
    if (patch.hompy.enabled) {
      try {
        if (!patch.hompy.app) { await ensureAppName(); patch.hompy.app = state.config.hompy.app; }
        const avatarChanged = patch.avatar !== state.config.avatar || patch.hompy.space !== old.space;
        patch.hompy.avatar_url = await pushHome({ ...state.config, ...patch }, avatarChanged, patch.hompy.mood !== old.mood);
      } catch (e) {
        homeError = e.message;
        if (e.avatarUrl !== undefined) { patch.hompy.avatar_url = e.avatarUrl; homeError = '홈 정보는 올렸지만 ' + e.message; }
      }
    }
    state.config = await updateFile(CONFIG_PATH, DEFAULT_CONFIG, (c) => mergeConfig({ ...c, ...patch }), 'config: update');
    renderHeader();
    renderMessages();
    if (homeError) { setStatus('settings-status', '설정은 저장했어요. ' + homeError, true); return; }
    show('chat');
    toast('저장했어요');
  } catch (e) {
    setStatus('settings-status', e.message, true);
  } finally {
    $('save-settings').disabled = false;
  }
}

async function clearChat() {
  if (!confirm('대화 기록과 기억(요약)을 모두 지울까요? 되돌릴 수 없어요.')) return;
  setStatus('settings-status', '지우는 중…');
  try {
    state.chat = await updateFile(CHAT_PATH, EMPTY_CHAT, () => ({ ...EMPTY_CHAT, messages: [] }), 'chat: clear');
    state.pending = [];
    state.replyError = '';
    $('memory-view').textContent = '아직 요약된 기억이 없어요.';
    renderMessages();
    setStatus('settings-status', '대화 기록을 지웠어요.');
  } catch (e) {
    setStatus('settings-status', e.message, true);
  }
}

function setStatus(id, text, isError = false) {
  const el = $(id);
  el.textContent = text;
  el.classList.toggle('error', isError);
}

/* ========== 메뉴 시트 · 입력창 · 사진 보기 ========== */
let overlayClose = null;
function openOverlay(panel, onClose) {
  const o = $('overlay');
  o.textContent = '';
  o.appendChild(panel);
  o.hidden = false;
  overlayClose = onClose || null;
  o.onclick = (e) => { if (e.target === o) closeOverlay(); };
}
function closeOverlay() {
  const o = $('overlay');
  o.hidden = true;
  o.textContent = '';
  const fn = overlayClose;
  overlayClose = null;
  if (fn) fn();
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// actions: [{ label, fn, danger }]
function sheet(title, actions) {
  const panel = el('div', 'sheet-panel');
  if (title) panel.appendChild(el('div', 'sheet-title', title));
  for (const a of actions) {
    const b = el('button', 'sheet-btn' + (a.danger ? ' danger' : ''), a.label);
    b.type = 'button';
    b.onclick = () => { closeOverlay(); a.fn(); };
    panel.appendChild(b);
  }
  const cancel = el('button', 'sheet-btn cancel', '취소');
  cancel.type = 'button';
  cancel.onclick = closeOverlay;
  panel.appendChild(cancel);
  openOverlay(panel);
}

// 여러 줄 입력창. 저장하면 글자, 취소하면 null
function promptModal(title, value = '', { hint = '', okLabel = '저장', rows = 6 } = {}) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (done) return; done = true; resolve(v); };
    const panel = el('div', 'modal-panel');
    panel.appendChild(el('div', 'sheet-title', title));
    if (hint) panel.appendChild(el('p', 'hint small', hint));
    const ta = document.createElement('textarea');
    ta.rows = rows;
    ta.value = value;
    ta.setAttribute('autocapitalize', 'off');
    ta.spellcheck = false;
    panel.appendChild(ta);
    const row = el('div', 'row end');
    const cancel = el('button', 'btn ghost small', '취소');
    const ok = el('button', 'btn primary small', okLabel);
    cancel.type = ok.type = 'button';
    cancel.onclick = () => { finish(null); closeOverlay(); };
    ok.onclick = () => { finish(ta.value); closeOverlay(); };
    row.append(cancel, ok);
    panel.appendChild(row);
    openOverlay(panel, () => finish(null));
    setTimeout(() => ta.focus(), 50);
  });
}

function openViewer(src) {
  $('viewer-img').src = src;
  $('viewer').hidden = false;
}

/* ========== 채팅 그림: 다시 뽑기 · 프롬 고쳐서 그리기 ========== */
function photoMenu(m) {
  if (state.redrawing.has(m.id)) { toast('지금 다시 그리는 중이에요'); return; }
  sheet(m.caption ? '📷 ' + m.caption : '사진', [
    { label: '그림 다시 뽑기', fn: () => redrawChat(m, '') },
    {
      label: '프롬 고쳐서 그리기',
      fn: async () => {
        const p = await promptModal('프롬 고쳐서 그리기', m.nai || '', {
          okLabel: '이걸로 그리기',
          hint: m.nai ? '' : '저장된 프롬프트가 없어요. 직접 써 주세요.',
        });
        if (p && p.trim()) redrawChat(m, p.trim());
      },
    },
  ]);
}

async function redrawChat(m, prompt) {
  state.redrawing.add(m.id);
  renderMessages();
  toast('다시 그리는 중이에요');
  try {
    // 프롬프트는 실행 입력값 대신 데이터 파일(naiReq)로 넘긴다 — 로그에 안 남게
    state.chat = await updateFile(CHAT_PATH, EMPTY_CHAT, (chat) => {
      const x = (chat.messages || []).find((y) => y.id === m.id);
      if (x) x.naiReq = { prompt: prompt || '', at: new Date().toISOString() };
      return chat;
    }, 'chat: redraw request');
    const run = await runTask('redraw', 'chat:' + m.id);
    await loadChat();
    const x = state.chat.messages.find((y) => y.id === m.id);
    if (run.conclusion === 'success') toast('새 그림이 왔어요');
    else toast((x && x.img_error) || '다시 그리지 못했어요 (Actions 탭 확인)', 4500);
  } catch (e) {
    toast(e.message, 4500);
  }
  state.redrawing.delete(m.id);
  renderMessages();
}

/* ========== 미니홈피 (Supabase) ========== */
const homeId = () => state.config.hompy.app + ':bomin';
const enc = encodeURIComponent;

// 공유 암호는 요청 헤더와 사진 주소에 들어가서 영문·숫자·일부 기호만 쓸 수 있다
const SPACE_MSG = '공유 암호에 한글이나 띄어쓰기가 있으면 보낼 수 없어요. 영문·숫자(기호는 ! @ - _ . 정도)로 된 암호로 체리톡 주인과 맞춰 주세요.';
const spaceOk = (v) => /^[A-Za-z0-9!@$&'()*+,;=:._-]+$/.test(v);

async function sb(path, { method = 'GET', body, prefer } = {}) {
  const h = state.config.hompy;
  if (!spaceOk(h.space)) throw new Error(SPACE_MSG);
  const headers = { apikey: SB_KEY, 'x-space': h.space, 'x-app': h.app, 'Content-Type': 'application/json' };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(SB_URL + '/rest/v1/' + path, {
    method, headers, cache: 'no-store', body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error('미니홈피 서버 오류 ' + res.status + (text ? ': ' + text.slice(0, 160) : ''));
  return text ? JSON.parse(text) : null;
}

// 사진 올리기. 설명서의 헤더로 먼저 해 보고, 막히면 공유 암호·앱 이름 헤더와 인증 헤더를 더해 다시 해 본다.
async function sbUpload(cfgHompy, name, blob) {
  if (!spaceOk(cfgHompy.space)) throw new Error(SPACE_MSG);
  const sp = enc(cfgHompy.space);
  const url = `${SB_URL}/storage/v1/object/ig/${sp}/${name}`;
  const base = { apikey: SB_KEY, 'Content-Type': 'image/jpeg', 'x-upsert': 'true' };
  const plain = { apikey: SB_KEY, 'Content-Type': 'image/jpeg' };   // 덮어쓰기 없이 (올리기 권한만 있어도 됨)
  const ids = { 'x-space': cfgHompy.space, 'x-app': cfgHompy.app };
  const tries = [
    base,
    plain,
    { ...plain, ...ids },
    { ...base, ...ids },
    { ...plain, ...ids, Authorization: 'Bearer ' + SB_KEY },
  ];
  let last = '';
  for (const headers of tries) {
    try {
      const res = await fetch(url, { method: 'POST', headers, body: blob });
      if (res.ok) return `${SB_URL}/storage/v1/object/public/ig/${sp}/${name}`;
      last = res.status + ' ' + uploadReason(await res.text());
    } catch (e) {
      last = '연결 실패 (' + e.message + ')';
    }
  }
  throw new Error('프사 올리기 실패 ' + last);
}

function uploadReason(text) {
  let msg = text;
  try { const j = JSON.parse(text); msg = [j.statusCode, j.error, j.message].filter(Boolean).join(' / '); } catch {}
  if (/invalid key/i.test(msg)) msg += ' → 공유 암호에 한글·띄어쓰기·특수문자가 있으면 사진 주소로 못 써요.';
  else if (/row-level security|unauthorized|403/i.test(msg)) msg += ' → 체리톡 서버의 사진 저장소(ig)가 올리기를 막고 있어요. 체리톡 주인에게 ig 저장소 올리기 권한을 확인해 달라고 해 주세요.';
  return msg.slice(0, 220);
}

function dataURLToBlob(url) {
  const [head, b64] = url.split(',');
  const type = (head.match(/data:([^;]+)/) || [])[1] || 'image/jpeg';
  return new Blob([b64ToBytes(b64)], { type });
}

// 홈 정보 올리기. 프사 공개 주소를 돌려준다.
async function pushHome(cfg, avatarChanged, moodChanged) {
  const h = cfg.hompy;
  let avatarUrl = h.avatar_url || '';
  let avatarError = null;
  if (avatarChanged || (!avatarUrl && cfg.avatar)) {
    try {
      avatarUrl = cfg.avatar ? await sbUpload(h, `${h.app}_bomin_avatar_${Date.now()}.jpg`, dataURLToBlob(cfg.avatar)) : '';
    } catch (e) {
      avatarError = e;   // 프사가 실패해도 홈 정보는 올린다 (예전 프사 그대로)
    }
  }
  const prevApp = state.config.hompy.app, prevSpace = state.config.hompy.space;
  state.config.hompy.app = h.app; state.config.hompy.space = h.space;   // 새 값으로 요청
  try {
    const row = {
      id: h.app + ':bomin', space: h.space, app: h.app, name: cfg.character_name, title: '',
      intro: h.intro, nick: h.nick, sex: 'm', birth: h.birth || '', mood: h.mood, avatar_url: avatarUrl,
      addr: h.addr, theme: h.theme || '', skin: h.skin || '', point: h.point || '', cover: h.cover || '',
    };
    if (moodChanged) row.mood_at = new Date().toISOString();
    await sb('ig_homes?on_conflict=id', { method: 'POST', body: row, prefer: 'resolution=merge-duplicates,return=minimal' });
  } finally {
    state.config.hompy.app = prevApp; state.config.hompy.space = prevSpace;
  }
  if (avatarError) { avatarError.avatarUrl = avatarUrl; throw avatarError; }
  return avatarUrl;
}

function hompyReady() {
  const h = state.config.hompy;
  return h.enabled && h.space;
}

async function openHompy() {
  show('hompy');
  $('hompy-title').textContent = (state.config.character_name || '보민') + '의 미니홈피';
  renderHompy();
  await loadHompy();
}

async function loadHompy() {
  if (!hompyReady()) { renderHompy(); return; }
  state.hompyLoading = true;
  renderHompy();
  try {
    const home = enc(homeId());
    // 표 하나가 없거나 실패해도 나머지는 보여 준다
    const errs = {};
    const safe = (key, p) => p.catch((e) => { errs[key] = sbReason(e.message); return []; });
    const [posts, guest, fin, fout, local] = await Promise.all([
      safe('posts', sb(`ig_posts?select=*&author=eq.${home}&order=at.desc&limit=30`)),
      safe('guest', sb(`ig_guest_list?select=*&host=eq.${home}&order=at.desc&limit=50`)),
      safe('friends', sb(`ig_friends?select=*&to_home=eq.${home}`)),
      safe('friends', sb(`ig_friends?select=*&from_home=eq.${home}`)),
      readFile(HOMPY_PATH).then((r) => r.data || {}).catch(() => ({})),
    ]);
    const app = enc(state.config.hompy.app);
    const [homes, others, ilchon] = await Promise.all([
      safe('homes', sb(`ig_homes?select=id,app,name,addr,nick,avatar_url&app=neq.${app}`)),
      safe('feed', sb(`ig_posts?select=*&app=neq.${app}&order=at.desc&limit=50`)),
      safe('ilchon', sb(`ig_ilchon?select=*&host=eq.${home}&order=at.desc`)),
    ]);
    // 보민에게 온 일촌 신청은 알아서 받기
    if (state.config.hompy.auto_accept) {
      for (const f of (fin || []).filter((x) => x.status === 'wait')) {
        try {
          const upd = { status: 'ok', to_nick: state.config.hompy.nick || '', to_name: state.config.character_name };
          await sb(`ig_friends?id=eq.${enc(f.id)}`, { method: 'PATCH', body: upd, prefer: 'return=minimal' });
          Object.assign(f, upd);
          toast(`${f.from_name || f.from_home}님과 일촌이 됐어요`);
        } catch (e) { errs.accept = '일촌 신청 자동 수락 실패: ' + sbReason(e.message); }
      }
    }
    // 일촌인 홈피 글만
    const friendHomes = new Set([
      ...(fin || []).filter((f) => f.status === 'ok').map((f) => f.from_home),
      ...(fout || []).filter((f) => f.status === 'ok').map((f) => f.to_home),
    ]);
    const feed = (others || []).filter((p) => friendHomes.has(p.author)).slice(0, 20);
    const allPosts = [...(posts || []), ...feed];
    const ids = allPosts.map((p) => enc(p.id)).join(',');
    const [likes, comments] = ids ? await Promise.all([
      safe('posts', sb(`ig_likes?select=*&post_id=in.(${ids})`)),
      safe('posts', sb(`ig_comments?select=*&post_id=in.(${ids})&order=at.asc`)),
    ]) : [[], []];
    state.hompy = {
      posts: posts || [], guest: guest || [], fin: fin || [], fout: fout || [],
      likes: likes || [], comments: comments || [], homes: homes || [], feed, ilchon: ilchon || [],
      local, errs, error: '',
    };
  } catch (e) {
    state.hompy = { ...(state.hompy || {}), error: e.message };
  }
  state.hompyLoading = false;
  renderHompy();
}

// 서버 오류를 읽기 쉽게
function sbReason(msg) {
  const m = msg.match(/table '(?:public\.)?([\w]+)'/);
  if (/PGRST205/.test(msg) && m) return `체리톡 서버에 '${m[1]}' 표가 아직 없어요. 체리톡 주인에게 만들어 달라고 해 주세요.`;
  return msg;
}

const shortDate = (iso) => {
  if (!iso) return '';
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz(), year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(new Date(iso)).reduce((o, x) => (o[x.type] = x.value, o), {});
  return `2004.${p.month}.${p.day} ${p.hour}:${p.minute}`;   // 체리톡 미니홈피는 2004년 기준
};
const shortDay = (iso) => shortDate(iso).split(' ')[0];

function renderHompy() {
  const body = $('hompy-body');
  body.textContent = '';
  const c = state.config, h = c.hompy;

  if (!hompyReady()) {
    const g = el('div', 'group');
    g.appendChild(el('p', 'hint', '설정에서 \'미니홈피 쓰기\'를 켜고 공유 암호를 넣어 주세요.'));
    const b = el('button', 'btn primary small', '설정 열기');
    b.onclick = openSettings;
    g.appendChild(b);
    g.appendChild(el('div', 'spacer'));
    body.appendChild(g);
    return;
  }
  const d = state.hompy || {};

  // 프로필
  const prof = el('div', 'group profile');
  const top = el('div', 'profile-top');
  const av = el('img', 'avatar large');
  av.src = avatarSrc();
  av.alt = '';
  const info = el('div', 'col');
  info.appendChild(el('b', '', c.character_name));
  if (h.mood) info.appendChild(el('span', 'hint small', '오늘의 기분: ' + h.mood));
  info.appendChild(el('span', 'hint small', '홈피 주소: ' + (h.addr || '-')));
  top.append(av, info);
  prof.appendChild(top);
  if (h.intro) prof.appendChild(el('p', 'intro', h.intro));
  const acts = el('div', 'row');
  const postBtn = el('button', 'btn primary small', state.hompyBusy.has('post') ? '올리는 중…' : '지금 글 올리게 하기');
  postBtn.disabled = state.hompyBusy.has('post');
  postBtn.onclick = () => hompyTask('post', '보민이 글을 쓰는 중이에요');
  const replyBtn = el('button', 'btn ghost small', state.hompyBusy.has('reply') ? '확인하는 중…' : '답글 지금 달기');
  replyBtn.disabled = state.hompyBusy.has('reply') || !h.reply_enabled;
  replyBtn.onclick = () => hompyTask('hompy', '새 댓글·방명록을 확인하는 중이에요', 'reply');
  acts.append(postBtn, replyBtn);
  prof.appendChild(acts);
  prof.appendChild(el('p', 'hint small', h.posts_per_day > 0
    ? `하루 ${h.posts_per_day}번, ${h.active_start}시~${h.active_end}시 사이에 자동으로 올려요.`
    : '자동 글 올리기가 꺼져 있어요 (하루 글 수 0).'));
  body.appendChild(prof);

  if (state.hompyLoading && !state.hompy) { body.appendChild(el('p', 'hint center', '불러오는 중…')); return; }
  if (d.error) body.appendChild(el('p', 'status error', sbReason(d.error)));

  // 일촌
  body.appendChild(renderFriends(d));

  // 사진첩
  const album = el('div', 'group');
  album.appendChild(el('h2', '', '사진첩'));
  if ((d.errs || {}).posts) album.appendChild(el('p', 'status error left', d.errs.posts));
  else if (!(d.posts || []).length) album.appendChild(el('p', 'hint small', '아직 올린 글이 없어요.'));
  for (const p of d.posts || []) album.appendChild(renderPost(p, d));
  body.appendChild(album);

  // 일촌 새 글
  const fd = el('div', 'group');
  fd.appendChild(el('h2', '', '일촌 새 글'));
  if ((d.errs || {}).feed) fd.appendChild(el('p', 'status error left', d.errs.feed));
  else if (!(d.feed || []).length) fd.appendChild(el('p', 'hint small', '아직 일촌 새 글이 없어요.'));
  for (const p of d.feed || []) fd.appendChild(renderPost(p, d, true));
  body.appendChild(fd);

  // 일촌평
  const ic = el('div', 'group');
  ic.appendChild(el('h2', '', '일촌평'));
  if ((d.errs || {}).ilchon) ic.appendChild(el('p', 'status error left', d.errs.ilchon));
  else if (!(d.ilchon || []).length) ic.appendChild(el('p', 'hint small', '아직 일촌평이 없어요.'));
  for (const x of d.ilchon || []) {
    ic.appendChild(el('div', 'ilchon', `· ${x.body || ''} (${[x.nick, x.author_name].filter(Boolean).join(' ')}) ${shortDay(x.at)}`));
  }
  body.appendChild(ic);

  // 방명록
  const gb = el('div', 'group');
  gb.appendChild(el('h2', '', '방명록'));
  const guest = d.guest || [];
  if ((d.errs || {}).guest) gb.appendChild(el('p', 'status error left', d.errs.guest));
  else if (!guest.length) gb.appendChild(el('p', 'hint small', '아직 방명록이 없어요.'));
  guest.forEach((g, i) => {
    const item = el('div', 'guest');
    item.appendChild(el('div', 'guest-head', `No.${guest.length - i}  ${g.author_name || ''}  ·  ${shortDate(g.at)}${g.secret ? '  🔒' : ''}`));
    item.appendChild(el('div', 'guest-body', (g.body || '').trim() ? g.body : '비밀글입니다'));
    if (g.reply) item.appendChild(el('div', 'guest-reply', `└ ${c.character_name}: ${g.reply}`));
    gb.appendChild(item);
  });
  body.appendChild(gb);
}

function renderFriends(d) {
  const g = el('div', 'group');
  g.appendChild(el('h2', '', '일촌'));
  if ((d.errs || {}).friends) {
    g.appendChild(el('p', 'status error left', d.errs.friends));
    return g;
  }
  if ((d.errs || {}).accept) g.appendChild(el('p', 'status error left', d.errs.accept));
  const all = [...(d.fin || []), ...(d.fout || [])];
  const me = homeId();
  const other = (f) => f.from_home === me
    ? { name: f.to_name || f.to_home, nick: f.to_nick }
    : { name: f.from_name || f.from_home, nick: f.from_nick };

  for (const f of all.filter((x) => x.status === 'ok')) {
    const o = other(f);
    const row = el('div', 'friend');
    row.appendChild(el('span', '', `· ${o.name}${o.nick ? ` (${o.nick})` : ''}`));
    row.appendChild(smallBtn('끊기', () => dropFriend(f, '일촌을 끊을까요?')));
    g.appendChild(row);
  }
  for (const f of (d.fin || []).filter((x) => x.status === 'wait')) {
    const row = el('div', 'friend');
    row.appendChild(el('span', '', `${f.from_name || f.from_home}님의 일촌 신청${f.from_nick ? ` (${f.from_nick})` : ''}${f.msg ? ` "${f.msg}"` : ''}`));
    const btns = el('div', 'row tight');
    btns.append(smallBtn('수락', () => acceptFriend(f), true), smallBtn('거절', () => dropFriend(f, '신청을 거절할까요?')));
    row.appendChild(btns);
    g.appendChild(row);
  }
  for (const f of (d.fout || []).filter((x) => x.status === 'wait')) {
    const row = el('div', 'friend');
    row.appendChild(el('span', 'hint small', `${f.to_name || f.to_home}에게 신청하고 기다리는 중`));
    row.appendChild(smallBtn('취소', () => dropFriend(f, '신청을 취소할까요?')));
    g.appendChild(row);
  }
  // 홈피 주소로 일촌 신청
  const box = el('div', 'addr-box');
  const inp = el('input');
  inp.type = 'text';
  inp.placeholder = '홈피 주소로 일촌 신청';
  inp.setAttribute('autocapitalize', 'off');
  inp.spellcheck = false;
  const go = smallBtn('신청', () => requestByAddr(inp.value), true);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) requestByAddr(inp.value); });
  box.append(inp, go);
  g.appendChild(box);

  // 같은 공간의 홈피 (일촌 아닌 곳)
  const related = new Set(all.flatMap((f) => [f.from_home, f.to_home]));
  const strangers = (d.homes || []).filter((x) => !related.has(x.id));
  if ((d.errs || {}).homes) g.appendChild(el('p', 'status error left', d.errs.homes));
  else if (strangers.length) {
    g.appendChild(el('div', 'sub-title', '같은 공간의 홈피'));
    for (const x of strangers) {
      const row = el('div', 'friend');
      row.appendChild(el('span', '', `${x.name || x.id}${x.addr ? '  @' + x.addr : ''}`));
      row.appendChild(smallBtn('일촌 신청', () => requestFriend(x)));
      g.appendChild(row);
    }
  }
  if (!all.some((f) => f.status === 'ok')) g.appendChild(el('p', 'hint small', '일촌이 맺어져야 서로 새 글 피드에 떠요.'));
  return g;
}

function smallBtn(label, fn, primary) {
  const b = el('button', 'btn small ' + (primary ? 'primary' : 'ghost'), label);
  b.type = 'button';
  b.onclick = fn;
  return b;
}

function renderPost(p, d, others = false) {
  const card = el('div', 'post');
  const head = el('div', 'post-head');
  if (others) {
    const who = el('div', 'post-author');
    if (p.avatar_url) { const a = el('img', 'avatar mini'); a.src = p.avatar_url; a.alt = ''; who.appendChild(a); }
    who.appendChild(el('b', '', p.author_name || p.author));
    who.appendChild(el('span', 'hint small', ' · ' + shortDate(p.at)));
    head.appendChild(who);
  } else {
    head.appendChild(el('span', 'hint small', shortDate(p.at)));
    const more = el('button', 'icon-btn small', '⋯');
    more.type = 'button';
    more.setAttribute('aria-label', '글 메뉴');
    more.onclick = () => postMenu(p, d);
    head.appendChild(more);
  }
  card.appendChild(head);

  const busy = state.hompyBusy.has(p.id);
  if (p.img_url) {
    const box = el('div', 'post-img');
    const img = el('img');
    img.src = p.img_url;
    img.alt = p.descr || '';
    img.loading = 'lazy';
    img.onclick = () => openViewer(p.img_url);
    box.appendChild(img);
    if (busy) box.appendChild(el('div', 'photo-busy', '다시 그리는 중…'));
    card.appendChild(box);
  } else if (p.descr) {
    const box = el('div', 'post-descr', '📷 ' + p.descr);
    if (busy) box.appendChild(el('div', 'photo-busy', '그리는 중…'));
    card.appendChild(box);
  }
  const [title, ...rest] = (p.caption || '').split('\n');
  card.appendChild(el('div', 'post-title', title));
  if (rest.join('\n').trim()) card.appendChild(el('div', 'post-text', rest.join('\n').trim()));

  const likes = (d.likes || []).filter((x) => x.post_id === p.id);
  const comments = (d.comments || []).filter((x) => x.post_id === p.id);
  const meta = el('div', 'post-meta', `♥ ${likes.length}  ·  댓글 ${comments.length}`);
  if (likes.length) meta.title = likes.map((x) => x.who_name).join(', ');
  if (others) {
    const liked = likes.some((x) => x.who === homeId());
    const lb = el('button', 'like-btn' + (liked ? ' on' : ''), liked ? '♥ 공감함' : '♡ 공감');
    lb.type = 'button';
    lb.onclick = () => toggleLike(p, liked);
    const row = el('div', 'post-meta-row');
    row.append(meta, lb);
    card.appendChild(row);
  } else {
    card.appendChild(meta);
  }
  if (comments.length) {
    const list = el('div', 'comments');
    for (const cm of comments) {
      const line = el('div', 'comment' + (cm.to_id ? ' reply' : ''));
      const who = el('b', '', (cm.to_id ? '└ ' : '') + (cm.who_name || ''));
      line.append(who, document.createTextNode(' ' + (cm.text || '')));
      list.appendChild(line);
    }
    card.appendChild(list);
  }
  return card;
}

function postMenu(p, d) {
  if (state.hompyBusy.has(p.id)) { toast('지금 그리는 중이에요'); return; }
  const local = ((d.local || {}).posts || {})[p.id] || {};
  const actions = [{ label: '글 고치기', fn: () => editPost(p) }];
  if (p.img_url || p.descr || local.photo) {
    actions.push({ label: '그림 다시 뽑기', fn: () => redrawPost(p, '') });
    actions.push({
      label: '프롬 고쳐서 그리기',
      fn: async () => {
        const v = await promptModal('프롬 고쳐서 그리기', local.nai || '', {
          okLabel: '이걸로 그리기',
          hint: local.nai ? '' : '저장된 프롬프트가 없어요. 직접 써 주세요.',
        });
        if (v && v.trim()) redrawPost(p, v.trim());
      },
    });
  }
  actions.push({ label: '글 지우기', danger: true, fn: () => deletePost(p) });
  sheet((p.caption || '').split('\n')[0], actions);
}

async function toggleLike(p, liked) {
  const h = state.config.hompy;
  try {
    if (liked) {
      await sb(`ig_likes?post_id=eq.${enc(p.id)}&who=eq.${enc(homeId())}`, { method: 'DELETE', prefer: 'return=minimal' });
    } else {
      await sb('ig_likes', {
        method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal',
        body: { post_id: p.id, space: h.space, who: homeId(), who_name: state.config.character_name },
      });
    }
    loadHompy();
  } catch (e) { toast(sbReason(e.message), 4500); }
}

async function editPost(p) {
  const v = await promptModal('글 고치기', p.caption || '', { hint: '첫 줄이 사진첩 제목이 돼요.' });
  if (v == null || !v.trim() || v === p.caption) return;
  try {
    await sb(`ig_posts?id=eq.${enc(p.id)}`, { method: 'PATCH', body: { caption: v.trim() }, prefer: 'return=minimal' });
    toast('고쳤어요');
    loadHompy();
  } catch (e) { toast(e.message, 4500); }
}

async function deletePost(p) {
  if (!confirm('이 글을 지울까요? 공감과 댓글도 같이 지워져요.')) return;
  try {
    await sb(`ig_posts?id=eq.${enc(p.id)}`, { method: 'DELETE', prefer: 'return=minimal' });
    toast('지웠어요');
    loadHompy();
  } catch (e) { toast(e.message, 4500); }
}

async function redrawPost(p, prompt) {
  state.hompyBusy.add(p.id);
  renderHompy();
  toast('다시 그리는 중이에요');
  try {
    await updateFile(HOMPY_PATH, EMPTY_HOMPY, (x) => {
      x.requests = x.requests || {};
      x.requests[p.id] = { prompt: prompt || '', at: new Date().toISOString() };
      return x;
    }, 'hompy: redraw request');
    const run = await runTask('redraw', 'post:' + p.id);
    toast(run.conclusion === 'success' ? '새 그림으로 바꿨어요' : '다시 그리지 못했어요 (Actions 탭 확인)', 4000);
  } catch (e) { toast(e.message, 4500); }
  state.hompyBusy.delete(p.id);
  await loadHompy();
}

async function hompyTask(task, message, key = task) {
  if (state.hompyBusy.has(key)) return;
  state.hompyBusy.add(key);
  renderHompy();
  toast(message, 3000);
  try {
    const run = await runTask(task);
    toast(run.conclusion === 'success' ? '끝났어요' : '작업이 실패했어요 (Actions 탭 확인)', 3500);
  } catch (e) { toast(e.message, 4500); }
  state.hompyBusy.delete(key);
  await loadHompy();
}

async function requestByAddr(raw) {
  const addr = (raw || '').trim().toLowerCase().replace(/^@/, '');
  if (!addr) return;
  if (addr === state.config.hompy.addr) { toast('보민 홈피 주소예요'); return; }
  try {
    const rows = await sb(`ig_homes?select=*&addr=eq.${enc(addr)}`);
    if (!rows || !rows.length) { toast('그 주소의 홈피를 찾을 수 없어요'); return; }
    requestFriend(rows[0]);
  } catch (e) { toast(sbReason(e.message), 4500); }
}

// 보민과 그 홈피 사이의 일촌 줄 (서버에서 바로 확인)
async function findRelation(targetId) {
  const me = enc(homeId()), you = enc(targetId);
  const [a, b] = await Promise.all([
    sb(`ig_friends?select=*&from_home=eq.${me}&to_home=eq.${you}`),
    sb(`ig_friends?select=*&from_home=eq.${you}&to_home=eq.${me}`),
  ]);
  const rows = [...(a || []), ...(b || [])];
  return rows.find((f) => f.status === 'ok') || rows.find((f) => f.from_home === targetId) || rows[0] || null;
}

// target: ig_homes 한 줄 (id, app, name)
async function requestFriend(target) {
  const h = state.config.hompy;
  if (target.id === homeId()) { toast('보민 홈피예요'); return; }
  let rel;
  try { rel = await findRelation(target.id); } catch (e) { toast(sbReason(e.message), 5000); return; }
  if (rel && rel.status === 'ok') { toast('이미 일촌이에요'); loadHompy(); return; }
  if (rel && rel.from_home === target.id) {   // 상대가 먼저 신청함 → 그걸 수락
    toast(`${target.name || target.id}님이 먼저 신청했어요. 수락할게요.`);
    acceptFriend(rel);
    return;
  }
  if (rel) { toast('이미 신청하고 기다리는 중이에요'); loadHompy(); return; }
  const nick = await promptModal(`${target.name || target.id}에게 일촌 신청`, h.nick || '', {
    rows: 1, okLabel: '신청', hint: '보민 쪽 일촌명을 적어 주세요. (상대가 보민을 부를 이름)',
  });
  if (nick == null) return;
  try {
    await sb('ig_friends', {
      method: 'POST', prefer: 'return=minimal',
      body: {
        id: `${h.app}_f${uid()}`, space: h.space,
        from_home: homeId(), from_app: h.app, from_name: state.config.character_name, from_nick: nick.trim(),
        to_home: target.id, to_app: target.app || target.id.split(':')[0], to_name: target.name || '',
        msg: '', status: 'wait', at: new Date().toISOString(),
      },
    });
    toast(target.app === 'cherrytalk' && target.id !== CHERRY_HOME ? '일촌 신청을 보냈어요. 체리톡이 곧 받아 줄 거예요.' : '일촌 신청을 보냈어요');
    loadHompy();
  } catch (e) { toast(sbReason(e.message), 5000); }
}

async function acceptFriend(f) {
  const nick = await promptModal('일촌 수락', state.config.hompy.nick || '', {
    rows: 1, okLabel: '수락', hint: `${f.from_name || f.from_home}님에게 보일 보민 쪽 일촌명을 적어 주세요.`,
  });
  if (nick == null) return;
  try {
    await sb(`ig_friends?id=eq.${enc(f.id)}`, {
      method: 'PATCH', prefer: 'return=minimal',
      body: { status: 'ok', to_nick: nick.trim(), to_name: state.config.character_name },
    });
    toast('일촌이 됐어요');
    loadHompy();
  } catch (e) { toast(sbReason(e.message), 5000); }
}

async function dropFriend(f, question) {
  if (!confirm(question)) return;
  try {
    await sb(`ig_friends?id=eq.${enc(f.id)}`, { method: 'DELETE', prefer: 'return=minimal' });
    loadHompy();
  } catch (e) { toast(sbReason(e.message), 5000); }
}

/* ========== 처음 설정 ========== */
async function startSetup() {
  const repo = $('setup-repo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
  const token = $('setup-token').value.trim();
  const keyB64 = $('setup-key').value.trim();
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return setStatus('setup-status', '저장소 이름은 아이디/저장소 형식이에요.', true);
  if (!token) return setStatus('setup-status', 'GitHub 토큰을 넣어 주세요.', true);
  if (!keyB64) return setStatus('setup-status', '암호 열쇠를 넣거나 새로 만들어 주세요.', true);

  $('setup-start').disabled = true;
  setStatus('setup-status', '연결하는 중…');
  try {
    state.cryptoKey = await importKey(keyB64);
    state.repo = repo; state.token = token; state.keyB64 = keyB64;
    await gh(repoPath(''));
    await ensureDataBranch();
    const existing = await loadConfig();
    if (!existing) await writeFile(CONFIG_PATH, state.config, null, 'config: init');
    localStorage.setItem(LS.repo, repo);
    localStorage.setItem(LS.token, token);
    localStorage.setItem(LS.key, keyB64);
    await enterChat();
  } catch (e) {
    state.cryptoKey = null;
    setStatus('setup-status', e.message, true);
  } finally {
    $('setup-start').disabled = false;
  }
}

async function enterChat() {
  show('chat');
  renderHeader();
  renderMessages();
  state.forceScroll = true;
  await refresh();
}

/* ========== 이벤트 연결 ========== */
function bind() {
  $('setup-genkey').onclick = () => {
    if ($('setup-key').value.trim() && !confirm('이미 열쇠가 들어 있어요. 새로 만들면 기존 데이터는 못 열어요. 계속할까요?')) return;
    $('setup-key').value = generateKey();
    toast('새 열쇠를 만들었어요. 복사해서 VAULT_KEY에 넣어 주세요.', 3500);
  };
  $('setup-copykey').onclick = () => { const k = $('setup-key').value.trim(); if (k) copyText(k); };
  $('setup-start').onclick = startSetup;

  const input = $('input');
  input.addEventListener('input', () => { autoGrow(); updateSendBtn(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && !isTouch) {
      e.preventDefault();
      send();
    }
  });
  $('send-btn').addEventListener('click', () => { send(); input.focus(); });
  $('retry-btn').onclick = () => {
    state.replyError = '';
    if (state.pending.length) flush(); else requestReply();
  };

  $('open-settings').onclick = openSettings;
  $('open-hompy').onclick = openHompy;
  $('close-hompy').onclick = () => show('chat');
  $('reload-hompy').onclick = loadHompy;
  $('viewer').onclick = () => { $('viewer').hidden = true; $('viewer-img').src = ''; };
  document.querySelectorAll('input[type=color][data-for]').forEach((c) => {
    c.addEventListener('input', () => { $(c.dataset.for).value = c.value; });
  });
  $('close-settings').onclick = () => show('chat');
  $('save-settings').onclick = saveSettings;
  $('set-avatar-file').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      state.draftAvatar = await resizeImage(f);
      $('set-avatar-preview').src = state.draftAvatar;
    } catch (err) { toast(err.message); }
    e.target.value = '';
  };
  $('set-avatar-clear').onclick = () => {
    state.draftAvatar = '';
    $('set-avatar-preview').src = defaultAvatar($('set-char-name').value);
  };
  $('dev-copykey').onclick = () => copyText(state.keyB64);
  $('dev-logout').onclick = () => {
    if (!confirm('이 기기에 저장된 저장소, 토큰, 열쇠를 지울까요? (저장소의 대화는 그대로예요)')) return;
    Object.values(LS).forEach((k) => localStorage.removeItem(k));
    location.reload();
  };
  $('clear-chat').onclick = clearChat;

  // 앱으로 돌아오면 새로고침
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refresh();
    else if (state.pending.length) { clearTimeout(state.flushTimer); flush(); }
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) refresh(); });
}

/* ========== 시작 ========== */
(async function init() {
  bind();
  state.repo = localStorage.getItem(LS.repo) || '';
  state.token = localStorage.getItem(LS.token) || '';
  state.keyB64 = localStorage.getItem(LS.key) || '';
  if (state.repo && state.token && state.keyB64) {
    try {
      state.cryptoKey = await importKey(state.keyB64);
      await enterChat();
      return;
    } catch (e) {
      setStatus('setup-status', e.message, true);
    }
  }
  $('setup-repo').value = state.repo;
  $('setup-token').value = state.token;
  $('setup-key').value = state.keyB64;
  show('setup');
})();
