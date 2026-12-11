/* 미니홈피 — 체리톡 미니홈피(minihompy.js)를 이 앱에 맞게 옮긴 것.
   데이터는 체리톡과 같이 쓰는 Supabase. 우리 앱 홈피는 둘: 나희(APP:me) · 보민(APP:bomin).
   앱에서 하는 행동(공감 · 댓글 · 방명록 · 일촌평 · 글쓰기)은 나희 이름으로, 보민은 Actions가 알아서. */
'use strict';
(function () {

const MOODS = ['기쁨', '행복', '설렘', '신남', '평범', '심심', '멍', '피곤', '졸림', '귀찮음', '바쁨', '배고픔', '외로움', '우울', '슬픔', '짜증', '화남', '사랑'];
const CYPRE = [['앱 테마', '', '', '', 'app'], ['하늘', '#cfe0f5', '#2f5f9e'], ['물빛', '#dcebf5', '#2f6f99'], ['크림', '#fff3d6', '#930501'], ['민트', '#d6eee4', '#2e7d64'], ['풀잎', '#e6f2e8', '#3f8a55'], ['라일락', '#f0e6f7', '#7c6bb1'], ['겨자', '#f7f0d4', '#a07f1f'], ['모래', '#ece3d3', '#7a5a3a'], ['회색', '#e6e6e6', '#333333'], ['밤', '#23252b', '#c9a227'], ['핫핑크', '', '', '', 'goth', '#1c171b', '#ff3f9a']];
const CYD = /\[\s*(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})\s*\]/;
const DOTS = '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>';
const CAM = '<svg viewBox="0 0 24 24"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.2-2h5l1.2 2h1.8A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.3"/></svg>';

const cy = { homes: {}, friends: [], posts: [], likes: [], comments: [], guest: [], ilchon: [], local: {}, names: {}, avs: {}, errs: {}, loaded: false };
const S = { who: '', tab: 'home', hist: [], busy: new Set() };
const replyTo = {};
let loading = false;

/* ---------- 이름 · 아이디 ---------- */
const H = () => state.config.hompy;
const APP = () => H().app;
const SPACE = () => String(H().space || '').trim();
const ME = () => APP() + ':me';
const BOMIN = () => APP() + ':bomin';
const ours = (h) => h === ME() || h === BOMIN();
const myApps = () => [APP(), ...(H().old_apps || [])].filter(Boolean);
/* 예전 앱 이름으로 된 우리 홈 아이디 (앱 이름을 새로 만들기 전 주소) */
const oldOurs = (h) => { const [a, k] = String(h || '').split(':'); return a !== APP() && myApps().includes(a) && (k === 'me' || k === 'bomin'); };
const hkey = (h) => (h === ME() ? 'me' : h === BOMIN() ? 'bomin' : null);
const myCfg = (h) => ((H().homes || {})[hkey(h)] || {});
const isMob = (h) => /:mob:/.test(String(h || ''));
const appOf = (h) => String(h).split(':')[0];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = encodeURIComponent;
const now = () => new Date().toISOString();
const ready = () => !!(H().enabled && SPACE() && appNameOk(APP()));

function nm(h) {
  if (h === ME()) return myCfg(h).name || state.config.user_name || '나';
  if (h === BOMIN()) return myCfg(h).name || state.config.character_name || '보민';
  if (isMob(h)) return String(h).split(':mob:')[1] || '익명';
  return (cy.homes[h] || {}).name || cy.names[h] || '친구';
}
function info(h) {
  if (ours(h)) {
    const c = myCfg(h);
    return { sex: c.sex === '-' ? '' : c.sex != null ? c.sex : (h === BOMIN() ? 'm' : ''), birth: c.birth || '', nick: c.nick || '', intro: c.intro || '', title: c.title || '', addr: c.addr || '' };
  }
  const r = cy.homes[h] || {};
  return { sex: r.sex || '', birth: r.birth || '', nick: r.nick || '', intro: r.intro || '', title: r.title || '', addr: r.addr || '' };
}
function themeCfg(h) {
  const src = ours(h) ? myCfg(h) : (cy.homes[h] || {});
  const o = {}; ['theme', 'skin', 'point', 'cover'].forEach((k) => { if (src[k]) o[k] = src[k]; });
  return o;
}
const THEMES = ['app', 'goth', 'kitsch', 'navy'];
const themeOf = (h) => { const t = themeCfg(h).theme; if (h === BOMIN() && t === 'goth') return 'navy'; return THEMES.includes(t) ? t : (h === ME() ? 'kitsch' : h === BOMIN() ? 'navy' : 'app'); };
const NVICON = { home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/></svg>', user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>', cam: '<svg viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="4"/></svg>', down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>', star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>', mark: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-5-6 5z"/></svg>' };
function nvDeco(who) {
  const nmE = (info(who).addr || 'ryubomin').toUpperCase();
  return '<div class="nvDeco" aria-hidden="true"><div class="nvtop">'
    + `<div><a data-cytab="home">${NVICON.home}</a><a data-cytab="guest">${NVICON.user}</a><a data-cytab="photo">${NVICON.cam}</a></div>`
    + '<div><i class="sq"></i><i class="sq"></i><i class="sq"></i></div><div>CHANNEL ACTIVITY</div><div><i class="sq"></i><i class="sq"></i><i class="sq"></i></div>'
    + `<div>${NVICON.down}${NVICON.star}${NVICON.mark}</div></div>`
    + '<div class="lbl">WELCOME TO THIS <u>PROFILE</u></div><div class="lineT"></div><div class="barL"></div><div class="barR"></div>'
    + '<div class="vt">RYU<br>BO<br>MIN<br>·<br>19<br>80<br>·<br>09<br>01</div><div class="dots"><i></i><i></i></div>'
    + '<div class="nvbot"><div class="r1"><span>#092052</span><span>B&amp;G</span><span>#F5F4F0</span></div>'
    + `<div class="r2"><span>NEW VER</span><span class="f1">COLOR</span><span>${esc(nmE)}</span><span class="f2">PALETTE</span><span>2004</span></div></div></div>`;
}
const KWDECO = '<div class="kwDeco" aria-hidden="true"> <span class="jp xl" style="left:470px; top:0px">ミニホムピィ</span> <span class="jp m" style="left:722px; top:16px; transform:rotate(-4deg)">大特集!</span> <span class="jp kanji" style="left:792px; top:-6px">春</span> <span class="jp s" style="left:270px; top:4px">2004年 春号 <small>vol.52</small></span> <span class="jp xs" style="left:270px; top:22px">定価 本体480円＋税 ・ 永久保存版・スペシャル付録つき</span> <span class="jp tag" style="left:684px; top:16px; transform:rotate(-10deg)">限定</span> <span class="jp xs" style="left:706px; top:2px">★おともだちコンテスト★</span> <span class="jp xs" style="left:978px; top:396px">きょうも</span> <span class="jp l" style="left:1010px; top:384px; transform:rotate(-5deg)">ハッピー♪</span> <span class="jp slip" style="left:356px; bottom:3px; transform:rotate(-1.5deg)">税関告知書 <b>CUSTOMS DECLARATION</b> ｜ 品名 Description ｜ 重量 Weight (kg) ｜ 価格 Value ｜ 日本郵便 NIPPON</span> <img class="lo" src="cy/kw/kw-rainbow.png" style="left:-61px; top:13px; height:203px; transform:rotate(-62deg)" alt=""> <img class="hi wig w1" src="cy/kw/kw-clover-bud.png" style="left:98px; top:12px; height:54px" alt=""> <img class="hi" src="cy/kw/kw-clover4.png" style="left:196px; top:16px; height:54px; transform:rotate(-10deg)" alt=""> <img class="hi" src="cy/kw/kw-flower-pink.png" style="left:404px; top:-30px; height:48px" alt=""> <img class="hi" src="cy/kw/kw-flower-s1.png" style="left:701px; top:13px; height:32px" alt=""> <img class="hi" src="cy/kw/kw-star-yellow.png" style="left:253px; top:701px; height:25px" alt=""> <img class="hi" src="cy/kw/kw-clover4.png" style="left:285px; top:674px; height:51px" alt=""> <img class="hi" src="cy/kw/kw-clover-big.png" style="left:872px; top:-14px; height:52px" alt=""> <img class="hi" src="cy/kw/kw-heart-pink.png" style="left:944px; top:6px; height:26px" alt=""> <img class="hi" src="cy/kw/kw-chick.png" style="left:1030px; top:-22px; height:40px" alt=""> <img class="hi" src="cy/kw/kw-figure.png" style="left:984px; top:-14px; height:44px" alt=""> <img class="hi" src="cy/kw/kw-clover-bud.png" style="left:1186px; top:60px; height:32px" alt=""> <img class="hi" src="cy/kw/kw-stamp.png" style="left:1090px; top:-34px; height:74px; transform:rotate(8deg)" alt=""> <img class="hi" src="cy/kw/kw-checker.png" style="left:914px; top:425px; height:125px; transform:rotate(-6deg)" alt=""> <img class="hi wig w4" src="cy/kw/kw-whitecat.png" style="left:910px; top:419px; height:288px" alt=""> <img class="hi" src="cy/kw/kw-flower-big.png" style="left:892px; top:628px; height:76px" alt=""> <img class="hi" src="cy/kw/kw-clover-bud.png" style="left:1009px; top:673px; height:37px" alt=""> <img class="hi" src="cy/kw/kw-clover4.png" style="left:-44px; top:214px; height:92px; transform:rotate(24deg)" alt=""> <img class="hi" src="cy/kw/kw-flower-sakura.png" style="left:6px; top:338px; height:58px; transform:rotate(-18deg)" alt=""> <img class="hi" src="cy/kw/kw-heart-btn.png" style="left:-30px; top:418px; height:24px; transform:rotate(-20deg)" alt=""> <img class="hi" src="cy/kw/kw-cat-face1.png" style="left:-16px; top:466px; height:70px; transform:rotate(-14deg)" alt=""> <img class="hi" src="cy/kw/kw-star-yellow2.png" style="left:24px; top:560px; height:30px; transform:rotate(30deg)" alt=""> <img class="hi wig w3" src="cy/kw/kw-orange-slice.png" style="left:-40px; top:618px; height:80px; transform:rotate(8deg)" alt=""> <img class="hi wig w2" src="cy/kw/kw-banana.png" style="left:1166px; top:96px; height:92px; transform:rotate(22deg)" alt=""> <img class="hi" src="cy/kw/kw-mushroom.png" style="left:1150px; top:246px; height:66px; transform:rotate(-12deg)" alt=""> <img class="hi" src="cy/kw/kw-flower-s3.png" style="left:1196px; top:330px; height:24px" alt=""> <img class="hi" src="cy/kw/kw-cat-face2.png" style="left:1176px; top:402px; height:62px; transform:rotate(16deg)" alt=""> <img class="hi" src="cy/kw/kw-heart-red.png" style="left:1150px; top:520px; height:26px; transform:rotate(-16deg)" alt=""> <img class="hi" src="cy/kw/kw-clover4.png" style="left:1172px; top:612px; height:84px; transform:rotate(-26deg)" alt=""> </div>';
function kwFonts() {
  if (document.getElementById('kwfont')) return;
  const l = document.createElement('link'); l.id = 'kwfont'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;800&family=Dela+Gothic+One&family=Gaegu:wght@400;700&display=swap';
  document.head.appendChild(l);
}
function avatar(h) {
  if (h === BOMIN()) return state.config.avatar || H().avatar_url || (cy.homes[h] || {}).avatar_url || '';
  if (h === ME()) return myCfg(h).avatar_data || myCfg(h).avatar_url || (cy.homes[h] || {}).avatar_url || '';
  return (cy.homes[h] || {}).avatar_url || cy.avs[h] || '';
}
function avHTML(h, cls = '') {
  const u = avatar(h), n = nm(h);
  return `<span class="av ${cls}" data-who="${esc(h)}"${u ? ` style="background-image:url('${esc(u)}')"` : ''}>${u ? '' : esc(n.slice(-2, -1) || n.slice(0, 1))}</span>`;
}
const mood = (h) => (cy.homes[h] || {}).mood || '평범';

/* ---------- 날짜 (2004년 기준) ---------- */
function when(at, text) {
  const m = String(text || '').match(CYD), d = new Date(at || Date.now());
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], d.getHours(), d.getMinutes());
  return new Date(2004, d.getMonth(), d.getDate(), d.getHours(), d.getMinutes());
}
const p2 = (n) => ('0' + n).slice(-2);
const cyDate = (at, t) => { const d = when(at, t); return `${d.getFullYear()}.${p2(d.getMonth() + 1)}.${p2(d.getDate())}`; };
const cyDT = (at, t) => { const d = when(at, t); return `${cyDate(at, t)} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const cyKey = (at, t) => when(at, t).getTime();
/* 시간대가 붙은 시각(-08:00 등)도 실제 시각으로 비교 */
const tms = (at) => { const v = Date.parse(at || ''); return Number.isNaN(v) ? 0 : v; };
const strip = (t) => String(t || '').replace(CYD, '').replace(/^[ \t]+|[ \t]+$/g, '').replace(/^\n+|\n+$/g, '');
const dayOf = (at) => { const d = new Date(at); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
const today = () => dayOf(Date.now());
function hash(s) { let h = 7; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

/* ---------- 데이터 모양 ---------- */
/* 글 그림 주소: 칸 이름이 달라도, 저장소 경로(ig/…)만 적혀 있어도 보여 줄 수 있게 */
function picURL(r) {
  for (const v of [r.img_url, r.image_url, r.img, r.photo_url, r.image, r.photo]) {
    const t = typeof v === 'string' ? v.trim() : (v && typeof v === 'object' && typeof v.url === 'string' ? v.url.trim() : '');
    if (!t || /^blob:/.test(t)) continue;
    if (/^(https?:|data:image\/)/.test(t)) return t;
    if (/^\/\//.test(t)) return 'https:' + t;
    const path = t.replace(/^\/+/, '').replace(/^storage\/v1\/object\/(public\/)?/, '');
    if (/^ig\//.test(path)) return `${SB_URL}/storage/v1/object/public/${path}`;
    if (/\.(jpe?g|png|webp|gif)$/i.test(path)) return `${SB_URL}/storage/v1/object/public/ig/${enc(SPACE())}/${path.split('/').pop()}`;
  }
  return '';
}
function postOf(r) {
  const pic = picURL(r);
  return { id: r.id, app: r.app || String(r.author || '').split(':')[0], by: r.author, at: r.at, caption: r.caption || '', desc: r.descr || r.desc || '', imgUrl: pic, ext: !ours(r.author), name: r.author_name };
}
const likesOf = (id) => cy.likes.filter((l) => l.post_id === id);
function commentsOf(id) {
  const list = cy.comments.filter((c) => c.post_id === id).map((c) => ({ id: c.id, by: c.who, text: c.text || '', at: c.at, to: c.to_id || null }))
    .sort((a, b) => tms(a.at) - tms(b.at));
  const by = {}, kids = {}, top = [], out = [];
  list.forEach((c) => { by[c.id] = c; });
  const root = (c) => { let n = 0; while (c.to && by[c.to] && n++ < 20) c = by[c.to]; return c.id; };
  list.forEach((c) => { if (c.to && by[c.to]) (kids[root(c)] = kids[root(c)] || []).push(c); else top.push(c); });
  top.forEach((c) => { out.push(c); (kids[c.id] || []).forEach((k) => out.push(k)); });
  return out;
}
const postsBy = (h) => cy.posts.filter((p) => p.by === h).sort((a, b) => cyKey(b.at, b.caption) - cyKey(a.at, a.caption));
const findPost = (id) => cy.posts.find((p) => p.id === id);
const title = (x) => { const t = strip(x.caption).split('\n')[0] || x.desc || '사진'; return t.length > 30 ? t.slice(0, 30) + '…' : t; };
function friendOK(h) {
  if (ours(h)) return true;
  return cy.friends.some((f) => f.status === 'ok' && ((ours(f.from_home) && f.to_home === h) || (ours(f.to_home) && f.from_home === h)));
}
function people() {
  const out = [ME(), BOMIN()];
  cy.friends.forEach((f) => {
    if (f.status !== 'ok') return;
    const o = ours(f.from_home) ? f.to_home : ours(f.to_home) ? f.from_home : null;
    if (o && !ours(o) && out.indexOf(o) < 0) out.push(o);
  });
  return out;
}
const feed = () => cy.posts.filter((x) => x.by !== ME() && friendOK(x.by)).sort((a, b) => tms(b.at) - tms(a.at)).slice(0, 40);
const guestOf = (h) => cy.guest.filter((g) => g.host === h).sort((a, b) => cyKey(b.at, b.text) - cyKey(a.at, a.text));
const ilchonOf = (h) => cy.ilchon.filter((i) => i.host === h).sort((a, b) => cyKey(b.at, b.text) - cyKey(a.at, a.text));
function todayCount(h) {
  const d = today(), ps = postsBy(h);
  let t = hash(h + d) % 9 + (h === ME() ? 1 : 3);
  t += cy.guest.concat(cy.ilchon).filter((g) => g.host === h && g.by !== h && dayOf(g.at) === d).length;
  t += ps.reduce((n, x) => n + commentsOf(x.id).filter((c) => c.by !== h && dayOf(c.at) === d).length, 0);
  const first = ps.length ? ps[ps.length - 1].at : null, days = first ? Math.max(1, Math.round((Date.now() - Date.parse(first)) / 864e5)) : 1;
  const per = h === ME() ? 5 : 7 + hash(h) % 9;
  return { t, total: days * per + hash(h) % 400 + t };
}
function minimiLines() {
  const own = String(myCfg(BOMIN()).lines || '').split('\n').map((t) => t.trim()).filter(Boolean);
  if (own.length) return own;
  const out = [];
  const msgs = (state.chat.messages || []).filter((m) => m.role === 'assistant' && m.text && m.text.length <= 16 && !/^\(/.test(m.text));
  for (let i = msgs.length - 1; i >= 0 && out.length < 12; i--) if (out.indexOf(msgs[i].text) < 0) out.push(msgs[i].text);
  return out;
}
function mmImg(h) {
  if (!window.CYMM) return '';
  if (h === BOMIN()) return window.CYMM.img('bomin', 1);
  let k = null; try { k = localStorage.getItem('bomin_mm_me'); } catch (e) {}
  if (h === ME() && k != null && k !== '') return window.CYMM.mmPreset(+k);
  return window.CYMM.mmPreset(hash(nm(h)) % 8);
}

/* ---------- 서버 ---------- */
const SPACE_OK = /^[A-Za-z0-9!@$&'()*+,;=:._-]+$/;
async function sb(path, { method = 'GET', body, prefer, app } = {}) {
  if (!SPACE_OK.test(SPACE() || '')) throw new Error('공유 암호에 한글이나 띄어쓰기가 있으면 보낼 수 없어요. 영문·숫자로 된 암호로 체리톡 주인과 맞춰 주세요.');
  const headers = { apikey: SB_KEY, 'x-space': SPACE(), 'x-app': app || APP(), 'Content-Type': 'application/json' };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(SB_URL + '/rest/v1/' + path, { method, headers, cache: 'no-store', body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  if (!res.ok) throw new Error(reason(res.status, text));
  return text ? JSON.parse(text) : null;
}
function reason(status, text) {
  const m = text.match(/table '(?:public\.)?(\w+)'/);
  if (/PGRST205/.test(text) && m) return `체리톡 서버에 '${m[1]}' 표가 아직 없어요. 체리톡 주인에게 서버 SQL(hompy-all.sql)을 돌려 달라고 해 주세요.`;
  if (/row-level security/i.test(text)) return '서버가 막았어요 (권한). 공유 암호가 체리톡과 같은지 확인하세요.';
  if (status === 409 && /from_home|to_home/.test(text)) return '같은 일촌신청 줄이 서버에 이미 있어요. 예전 공유 암호로 보낸 신청이 남아 있으면 지금 공간에서는 안 보여요. 체리톡 쪽에서 우리 홈피로 신청해 달라고 해 주세요.';
  if (status === 409) return '서버에 같은 줄이 이미 있어요. 새로고침한 뒤 다시 해 주세요.';
  return '미니홈피 서버 오류 ' + status + (text ? ': ' + text.slice(0, 140) : '');
}
async function upload(name, blob) {
  const sp = enc(SPACE()), url = `${SB_URL}/storage/v1/object/ig/${sp}/${name}`;
  const base = { apikey: SB_KEY, 'Content-Type': 'image/jpeg' };
  const tries = [{ ...base, 'x-upsert': 'true' }, base, { ...base, 'x-space': SPACE(), 'x-app': APP() }, { ...base, 'x-space': SPACE(), 'x-app': APP(), Authorization: 'Bearer ' + SB_KEY }];
  let last = '';
  for (const headers of tries) {
    try {
      const r = await fetch(url, { method: 'POST', headers, body: blob });
      if (r.ok) return `${SB_URL}/storage/v1/object/public/ig/${sp}/${name}`;
      last = r.status + ' ' + (await r.text()).slice(0, 120);
    } catch (e) { last = e.message; }
  }
  throw new Error('사진 올리기 실패 ' + last + (/row-level|403/.test(last) ? ' → 체리톡 서버의 사진 저장소(ig)가 막고 있어요.' : ''));
}
function dataURLBlob(u) { const [h, b] = u.split(','); return new Blob([b64ToBytes(b)], { type: (h.match(/data:([^;]+)/) || [])[1] || 'image/jpeg' }); }
function fileToJpeg(file, max = 1280) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? res(b) : rej(new Error('사진을 못 읽었어요'))), 'image/jpeg', 0.88);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('사진을 못 읽었어요')); };
    img.src = url;
  });
}

async function load() {
  if (!ready() || loading) return;
  loading = true;
  cy.errs = {};
  const safe = (k, p) => p.catch((e) => { cy.errs[k] = e.message; return []; });
  try {
    const [homes, friends, posts, guest, ilchon, local] = await Promise.all([
      safe('homes', sb('ig_homes?select=*')),
      safe('friends', sb('ig_friends?select=*')),
      safe('posts', sb('ig_posts?select=*&order=at.desc&limit=150')),
      safe('guest', sb('ig_guest_list?select=*&order=at.desc&limit=300')),
      safe('ilchon', sb('ig_ilchon?select=*&order=at.desc&limit=400')),
      readFile(HOMPY_PATH).then((r) => r.data || {}).catch(() => ({})),
    ]);
    cy.homes = {}; (homes || []).forEach((h) => { cy.homes[h.id] = h; });
    cy.friends = friends || [];
    cy.posts = (posts || []).filter((p) => !p.story).map(postOf);
    cy.guest = (guest || []).map((r) => ({ id: r.id, host: r.host, by: r.author, text: r.body || '', at: r.at, secret: !!r.secret, hidden: !!r.secret && !r.body, reply: r.reply ? { text: r.reply, at: r.reply_at || r.at } : null, name: r.author_name, av: r.avatar_url }));
    cy.ilchon = (ilchon || []).map((r) => ({ id: r.id, host: r.host, by: r.author, text: r.body || '', nick: r.nick || '', at: r.at, name: r.author_name }));
    cy.local = local;
    const ids = cy.posts.map((p) => enc(p.id));
    const chunks = []; for (let i = 0; i < ids.length; i += 60) chunks.push(ids.slice(i, i + 60).join(','));
    const lk = await Promise.all(chunks.map((c) => safe('posts', sb(`ig_likes?select=*&post_id=in.(${c})`))));
    const cm = await Promise.all(chunks.map((c) => safe('posts', sb(`ig_comments?select=*&post_id=in.(${c})&order=at.asc`))));
    cy.likes = lk.flat(); cy.comments = cm.flat();
    cy.names = {}; cy.avs = {};
    const nameIt = (who, n, a) => { if (!who) return; if (n && !cy.names[who]) cy.names[who] = n; if (a && !cy.avs[who]) cy.avs[who] = a; };
    cy.posts.forEach((p) => nameIt(p.by, p.name));
    cy.comments.forEach((c) => nameIt(c.who, c.who_name, c.avatar_url));
    cy.guest.forEach((g) => nameIt(g.by, g.name, g.av));
    cy.ilchon.forEach((i) => nameIt(i.by, i.name));
    cy.likes.forEach((l) => nameIt(l.who, l.who_name));
    cy.loaded = true;
    await housekeeping();
  } finally {
  }
}

/* 우리 홈피 줄이 없으면 올리고, 나희 ↔ 보민은 일촌으로, 보민에게 온 신청은 (설정대로) 받기 */
async function housekeeping() {
  try {
    for (const h of [ME(), BOMIN()]) if (!cy.homes[h] && !cy.errs.homes) await syncHome(h);
    const pair = cy.friends.find((f) => (f.from_home === ME() && f.to_home === BOMIN()) || (f.from_home === BOMIN() && f.to_home === ME()));
    if (!cy.errs.friends && (!pair || pair.status !== 'ok')) {
      const id = pair ? pair.id : `${APP()}_f${uid()}`;
      if (!pair) await sb('ig_friends', { method: 'POST', prefer: 'return=minimal', body: { id, space: SPACE(), from_home: ME(), from_app: APP(), from_name: nm(ME()), from_nick: info(ME()).nick, to_home: BOMIN(), to_app: APP(), to_name: nm(BOMIN()), status: 'wait', at: now() } });
      const upd = { status: 'ok', to_nick: info(pair ? pair.to_home : BOMIN()).nick, to_name: nm(pair ? pair.to_home : BOMIN()) };
      await sb(`ig_friends?id=eq.${enc(id)}`, { method: 'PATCH', prefer: 'return=minimal', body: upd });
      if (pair) Object.assign(pair, upd); else cy.friends.push({ id, from_home: ME(), from_app: APP(), to_home: BOMIN(), to_app: APP(), status: 'ok' });
    }
    {
    const n = cy.friends.filter((x) => x.status === 'wait' && x.to_home === ME() && !ours(x.from_home)).length;
    if (n && !housekeeping.told) { housekeeping.told = true; toast(`나희 홈피에 일촌 신청이 ${n}개 왔어요. 일촌 → 일촌 관리에서 받을 수 있어요.`, 4500); }
  }
  if (H().auto_accept) {
      for (const f of cy.friends.filter((x) => x.status === 'wait' && x.to_home === BOMIN())) {
        const upd = { status: 'ok', to_nick: info(BOMIN()).nick, to_name: nm(BOMIN()) };
        await acceptFriend(f, upd);
        toast(`${f.from_name || nm(f.from_home)}님과 보민이 일촌이 됐어요`);
      }
    }
  } catch (e) { console.warn(e); }
}

/* 우리 홈 정보 올리기 (기분은 건드리지 않음) */
async function syncHome(h, extra = {}) {
  const i = info(h), t = themeCfg(h), app = APP();
  if (!appNameOk(app) || appOf(h) !== app) throw new Error(`홈피 아이디(${h})가 앱 이름(${app})과 맞지 않아요. 설정을 한 번 저장해 주세요.`);
  const row = {
    id: h, space: SPACE(), app, name: nm(h), title: i.title, intro: i.intro, nick: i.nick, sex: i.sex, birth: i.birth,
    avatar_url: h === BOMIN() ? (H().avatar_url || '') : (myCfg(h).avatar_url || ''),
    addr: i.addr, theme: t.theme || '', skin: t.skin || '', point: t.point || '', cover: t.cover || '', ...extra,
  };
  // 앱에 프사·주소가 비어 있으면 서버에 있는 걸 지우지 않는다 (예전 아이디로 고정할 때 프사가 날아가지 않게)
  if (!row.avatar_url) delete row.avatar_url;
  if (!row.addr) delete row.addr;
  try {
    await sb('ig_homes?on_conflict=id', { method: 'POST', body: row, prefer: 'resolution=merge-duplicates,return=minimal' });
  } catch (e) {
    if (!/권한/.test(e.message)) throw e;
    // 왜 막혔는지: 같은 아이디 줄이 우리 공간에 있나?
    let seen = null;
    try { seen = (await sb(`ig_homes?id=eq.${enc(h)}&select=id,app`))[0] || null; } catch { /* 읽기도 막히면 아래 메시지 */ }
    const er = new Error(seen
      ? (seen.app !== app
        ? `서버에 같은 아이디(${h}) 줄이 다른 앱 이름(${seen.app})으로 있어서 막혔어요.`
        : `서버가 막았어요 (권한). 앱 이름 ${app}, 아이디 ${h}는 맞게 보냈어요. 체리톡 주인에게 ig_homes 정책을 확인해 달라고 해 주세요.`)
      : '서버가 막았어요 (권한). 공유 암호가 체리톡과 똑같은지(대소문자까지) 확인해 주세요.');
    er.rls = seen ? (seen.app !== app ? 'app' : 'policy') : 'space';
    throw er;
  }
  cy.homes[h] = Object.assign({}, cy.homes[h] || {}, row);
}
async function syncAll() {
  if (!ready()) {
    if (H().enabled && SPACE() && !appNameOk(APP())) await ensureAppName();
    if (!ready()) return;
  }
  // 앱 이름(홈피 아이디 앞부분)은 나희 데이터(config)에 한 번 저장된 걸 계속 쓴다. 막혀도 저절로 바꾸지 않는다.
  for (const h of [ME(), BOMIN()]) await syncHome(h);
}
/* 받은 일촌신청 받기: x-app 은 그 줄의 to_app. 서버가 조용히 0줄만 고치는 경우(권한)까지 확인한다 */
async function acceptFriend(f, body) {
  const tries = [...new Set([f.to_app, appOf(f.to_home), APP()].filter(Boolean))];
  for (const app of tries) {
    const got = await sb(`ig_friends?id=eq.${enc(f.id)}`, { method: 'PATCH', prefer: 'return=representation', body, app });
    if (Array.isArray(got) && got.length) { Object.assign(f, body); return; }
  }
  // 줄이 아직 있나? (상대가 지웠을 수도)
  const still = (await sb(`ig_friends?id=eq.${enc(f.id)}&select=id,to_app,to_home,status`))[0];
  if (!still) throw new Error('그 신청이 서버에 없어요. 상대가 지웠거나 다시 보낸 것 같아요. 새로고침해 주세요.');
  if (still.status === 'ok') { Object.assign(f, body); return; }
  throw new Error(`서버가 받기를 허락하지 않았어요. 신청서의 받는 앱(to_app)은 ${still.to_app}, 우리 앱 이름은 ${APP()}예요. 체리톡 주인에게 이 줄을 확인해 달라고 해 주세요.`);
}
/* 주소를 바꾼 뒤, 예전 앱 이름으로 남은 우리 홈피 줄 지우기 (같은 공간에 '차나희'가 둘 보이지 않게) */
async function dropOldHomes(oldApp) {
  if (!oldApp || oldApp === APP()) return;
  for (const k of ['me', 'bomin']) {
    try { await sb(`ig_homes?id=eq.${enc(oldApp + ':' + k)}`, { method: 'DELETE', prefer: 'return=minimal', app: oldApp }); } catch (e) { console.warn(e); }
  }
}

/* 설정에서 보민 프사를 바꾸면 홈피 프사도 */
async function setBominAvatar(dataUrl) {
  if (!ready()) return;
  let url = '';
  if (dataUrl) {
    try { url = await upload(`${APP()}_bomin_avatar_${Date.now()}.jpg`, dataURLBlob(dataUrl)); } catch (e) { toast('홈피 프사는 앱에만 바뀌어요. ' + e.message, 5000); return; }
  }
  state.config = await updateFile(CONFIG_PATH, DEFAULT_CONFIG, (c) => { const m = mergeConfig(c); m.hompy.avatar_url = url; return m; }, '홈피 프사');
}
async function saveHomeCfg(h, patch) {
  const k = hkey(h);
  state.config = await updateFile(CONFIG_PATH, DEFAULT_CONFIG, (c) => {
    const m = mergeConfig(c);
    m.hompy.homes = m.hompy.homes || {};
    m.hompy.homes[k] = Object.assign({}, m.hompy.homes[k] || {}, patch);
    Object.keys(m.hompy.homes[k]).forEach((x) => { if (m.hompy.homes[k][x] === '' || m.hompy.homes[k][x] == null) delete m.hompy.homes[k][x]; });
    return m;
  }, '홈피 관리');
}

/* ---------- 화면 ---------- */
const host = () => $('hompy-body');
const skinOn = () => innerWidth >= 760;

function go(h, tab, keep) {
  if (!keep && (S.who !== h || S.tab !== (tab || 'home'))) S.hist.push({ who: S.who, tab: S.tab });
  S.who = h; S.tab = tab || 'home';
  render();
  const b = host(); if (b) b.scrollTop = 0;
}
function back() {
  const p = S.hist.pop();
  if (!p) { show('chat'); return; }
  S.who = p.who; S.tab = p.tab; render();
}

function tabsFor(h) {
  return [['home', '홈']].concat(h === ME() ? [['feed', '새 글']] : []).concat([['photo', '사진첩'], ['guest', '방명록']]);
}

function render() {
  renderInner();
  hydrateLoc(host());
  if (cySR) hydrateLoc(cySR);
}
function renderInner() {
  const L = host(); if (!L) return;
  $('hompy-title').textContent = '미니홈피';
  if (!ready()) {
    L.className = 'settings-body';
    L.innerHTML = '<div class="group"><p class="hint">설정에서 \'미니홈피 쓰기\'를 켜고 공유 암호를 넣어 주세요.</p><button class="btn primary small" data-cyset>설정 열기</button><div class="spacer"></div></div>';
    return;
  }
  const ppl = people();
  if (!S.who || (ppl.indexOf(S.who) < 0 && !cy.homes[S.who])) S.who = ME();
  if (!tabsFor(S.who).some((t) => t[0] === S.tab)) S.tab = 'home';
  if (skinOn()) { renderSkin(L, ppl); return; }
  L.className = 'cyfeed';
  renderMobile(L, ppl);
}

function errLine(k) { return cy.errs[k] ? `<p class="cyerr">${esc(cy.errs[k])}</p>` : ''; }

const locImg = (x) => (((cy.local || {}).posts || {})[x.id] || {}).img || '';
function photoHTML(x) {
  if (x.imgUrl) return `<div class="igph" data-cydesc="${esc(x.desc || '')}"><img alt="" src="${esc(x.imgUrl)}" data-cyview="${esc(x.imgUrl)}" loading="lazy"></div>`;
  const li = locImg(x);
  if (li) return `<div class="igph"><img alt="" data-cyloc="${esc(li)}"></div>`;
  const gu = guessImg(x);
  if (gu) return `<div class="igph igdesc" data-cyguess="${esc(gu)}">${CAM}<span>${esc(x.desc || '')}</span></div>`;
  // 친구가 아직 그림 없이 설명만 공유한 사진 (그림이 공유되면 저절로 바뀜)
  return `<div class="igph igdesc">${CAM}<span>${esc(x.desc || '')}</span>${x.ext ? '<small class="cynopic">체리톡에서 아직 그림이 안 왔어요</small>' : ''}</div>`;
}
/* 체리톡은 글 그림을 저장소 ig/<공유암호>/<글아이디>.jpg 에 올린다 (줄 아이디 = 앱이름_글아이디) */
const guessMiss = new Set();
function guessImg(x) {
  if (!x.ext || x.imgUrl) return '';
  const pre = (x.app || '') + '_';
  if (!x.app || !String(x.id).startsWith(pre)) return '';
  const u = `${SB_URL}/storage/v1/object/public/ig/${enc(SPACE())}/${enc(String(x.id).slice(pre.length))}.jpg`;
  return guessMiss.has(u) ? '' : u;
}
/* 우리 data 브랜치에 저장된(암호화된) 그림을 풀어서 보여 주기 */
function hydrateLoc(root) {
  if (!root) return;
  // 그림 주소는 왔는데 안 열리면, 깨진 그림 대신 설명 카드로
  root.querySelectorAll('.igph[data-cydesc] img').forEach((img) => {
    const box = img.parentNode, d = box.dataset.cydesc; box.removeAttribute('data-cydesc');
    const bad = () => { box.className = 'igph igdesc'; box.innerHTML = `${CAM}<span>${esc(d)}</span><small class="cynopic">그림 주소는 왔는데 열리지 않아요</small>`; };
    img.addEventListener('error', bad, { once: true });
  });
  root.querySelectorAll('[data-cyguess]').forEach((box) => {
    const u = box.dataset.cyguess; box.removeAttribute('data-cyguess');
    const im = new Image();
    im.onload = () => { box.className = box.classList.contains('pic') ? 'picimg-wrap' : 'igph'; box.innerHTML = `<img alt="" class="${box.className === 'picimg-wrap' ? 'picimg' : ''}" src="${esc(u)}" data-cyview="${esc(u)}">`; };
    im.onerror = () => { guessMiss.add(u); clearTimeout(hydrateLoc.t); hydrateLoc.t = setTimeout(render, 50); };   // 없으면 '그려 보기' 버튼이 보이게 다시 그림
    im.src = u;
  });
  root.querySelectorAll('img[data-cyloc]').forEach((img) => {
    const p = img.dataset.cyloc; img.removeAttribute('data-cyloc');
    imageURL(p).then((u) => { img.src = u; img.dataset.cyview = u; }).catch(() => { img.alt = '그림을 못 불러왔어요'; });
  });
}
function commentsHTML(x) {
  const cs = commentsOf(x.id);
  if (!cs.length) return '';
  return '<div class="cycs">' + cs.map((c) => `<button type="button" class="cycm${c.to ? ' rep' : ''}" data-cyc="${esc(x.id)}|${esc(c.id)}"><b>${esc(nm(c.by))}</b><span>${esc(strip(c.text).replace(/^\s*@\S+\s*/, ''))}</span><em>(${cyDT(c.at, c.text).slice(2)})</em></button>`).join('') + '</div>';
}
function commentForm(x) {
  const to = replyTo[x.id], c = to && commentsOf(x.id).find((y) => y.id === to);
  return `<form class="cyci" data-cypost="${esc(x.id)}"><div class="cyto"${c ? '' : ' hidden'}>${c ? esc(nm(c.by)) + '에게 답글' : ''}</div><input placeholder="댓글" maxlength="300" enterkeyhint="send"><button type="submit">확인</button></form>`;
}
function feedCard(x) {
  const lk = likesOf(x.id), me = lk.some((l) => l.who === ME()), d = when(x.at, x.caption), all = postsBy(x.by), no = all.length - all.findIndex((y) => y.id === x.id);
  const busy = S.busy.has(x.id);
  return `<article class="fdc" id="cyp-${esc(x.id)}">`
    + `<div class="fdh"><button type="button" data-cyhome="${esc(x.by)}">${avHTML(x.by)}<b>${esc(nm(x.by))}</b> 님의 미니홈피</button>`
    + (ours(x.by) ? `<button type="button" class="cymo" data-cymenu="${esc(x.id)}" aria-label="더 보기">${DOTS}</button>` : '') + '</div>'
    + `<div class="fdd"><span><b>${cyDate(x.at, x.caption)}</b> ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}.</span><span>사진첩 · ${no}/${all.length}</span></div>`
    + `<div class="fdt">${esc(title(x))}</div>`
    + `<div class="fdp${busy ? ' busy' : ''}">${photoHTML(x)}${busy ? '<div class="cybusy">그리는 중…</div>' : ''}</div>`
    + (strip(x.caption) ? `<p class="cypc">${esc(strip(x.caption))}</p>` : '')
    + `<div class="fdf"><button type="button" data-cylike="${esc(x.id)}"${me ? ' class="on"' : ''}>공감 ${lk.length}</button><span>·</span><span>댓글 ${commentsOf(x.id).length}</span></div>`
    + commentsHTML(x) + commentForm(x) + '</article>';
}

function paint(root, h) {
  let cc = themeCfg(h);
  if (themeOf(h) === 'goth' && !cc.skin && !cc.point) cc = Object.assign({}, cc, { skin: '#1c171b', point: '#ff3f9a' });
  if (themeOf(h) === 'kitsch' && !cc.point) cc = Object.assign({}, cc, { point: '#f2832f' });
  if (themeOf(h) === 'navy' && !cc.point) cc = Object.assign({}, cc, { point: '#092052' });
  ['--acc', '--mine', '--tab', '--mineInk', '--tabInk', '--accSoft'].forEach((k) => root.style.removeProperty(k));
  if (cc.point) {
    root.style.setProperty('--acc', cc.point); root.style.setProperty('--mine', cc.point); root.style.setProperty('--tab', cc.point);
    root.style.setProperty('--mineInk', '#fff'); root.style.setProperty('--tabInk', '#fff');
    root.style.setProperty('--accSoft', `color-mix(in srgb,${cc.point} 12%,var(--card))`);
  }
  return cc;
}

const KWM = '<div class="kwm" aria-hidden="true">'
  + '<div class="kwmh"><span class="kws">2004年 春号 <small>vol.52</small></span><span class="kwxs">定価 本体480円＋税 ・ 永久保存版</span>'
  + '<span class="kwxl">ミニホムピィ</span><span class="kwtag">限定</span><span class="kwkan">春</span></div>'
  + '<img class="k k1" src="cy/kw/kw-rainbow.png" alt=""><img class="k k2" src="cy/kw/kw-clover-bud.png" alt="">'
  + '<img class="k k3" src="cy/kw/kw-stamp.png" alt=""><img class="k k4" src="cy/kw/kw-chick.png" alt="">'
  + '<img class="k k5" src="cy/kw/kw-flower-pink.png" alt=""><img class="k k6" src="cy/kw/kw-clover4.png" alt="">'
  + '<img class="k k7" src="cy/kw/kw-heart-red.png" alt=""><img class="k k8" src="cy/kw/kw-banana.png" alt="">'
  + '<div class="kwft"><span class="kwxs">きょうも</span><span class="kwl">ハッピー♪</span>'
  + '<img class="k kc" src="cy/kw/kw-checker.png" alt=""><img class="k kcat" src="cy/kw/kw-whitecat.png" alt="">'
  + '<img class="k kfl" src="cy/kw/kw-flower-big.png" alt=""><img class="k kor" src="cy/kw/kw-orange-slice.png" alt="">'
  + '<img class="k kcf" src="cy/kw/kw-cat-face1.png" alt=""><img class="k kcl" src="cy/kw/kw-clover-big.png" alt=""></div></div>';
function renderMobile(L, ppl) {
  const who = S.who, own = ours(who), tabs = tabsFor(who), td = todayCount(who), inf = info(who), posts = postsBy(who);
  const ttl = inf.title || nm(who) + '의 미니홈피';
  let h = `<div class="cy cy2"><div class="c2t">${esc(ttl)}</div>`
    + `<section class="c2c c2pf"><div class="c2top">${avHTML(who, 'cyav')}<div class="c2pi"><div class="c2td">TODAY <b>${td.t}</b> | ${td.total.toLocaleString()}</div>`
    + `<div class="cynm"><b>${esc(nm(who))}</b>${inf.sex ? `<span>${inf.sex === 'm' ? '♂' : '♀'}</span>` : ''}${inf.birth ? `<span>${esc(inf.birth)}</span>` : ''}</div>`
    + (inf.intro ? `<p class="cyintro">${esc(inf.intro)}</p>` : '') + '</div></div>'
    + `<div class="c2row"><button type="button" class="c2md"${own ? ' data-cymood' : ''}>Today is.. <b>${esc(mood(who))}</b></button><span class="c2ilc"><button type="button" data-cyilc><em>일촌</em> ${ppl.length - 1}</button></span></div>`
    + `<div class="c2row2"><label class="cysf"><select aria-label="파도타기">${ppl.map((p) => { const n = info(p).nick; return `<option value="${esc(p)}"${p === who ? ' selected' : ''}>${esc(nm(p) + (n ? ' (' + n + ')' : ''))}</option>`; }).join('')}${ppl.indexOf(who) < 0 ? `<option value="${esc(who)}" selected>${esc(nm(who))}</option>` : ''}<option value="__fr">일촌 관리</option></select><span>파도타기</span></label>`
    + (own ? '<button type="button" class="cyadm" data-cyedit>관리</button>' : '') + '</div></section>'
    + `<nav class="cytab">${tabs.map((t) => `<button type="button" data-cytab="${t[0]}"${t[0] === S.tab ? ' class="on"' : ''}>${t[1]}</button>`).join('')}</nav>`
    + '<div class="c2body">';
  if (S.tab === 'home') {
    const gl = guestOf(who), d0 = today();
    const news = posts.map((x) => ({ k: cyKey(x.at, x.caption), html: `<button type="button" data-cyopen="${esc(x.id)}"><i>[사진첩]</i><span>${esc(title(x))}</span><em>${cyDate(x.at, x.caption).slice(5)}</em></button>` }))
      .concat(gl.map((g) => ({ k: cyKey(g.at, g.text), html: `<button type="button" data-cytab="guest"><i>[방명록]</i><span>${esc(g.hidden ? '비밀글입니다' : strip(g.text).split('\n')[0])}</span><em>${cyDate(g.at, g.text).slice(5)}</em></button>` })))
      .sort((a, b) => b.k - a.k).slice(0, 4);
    h += `<section class="c2c c2cnt"><button type="button" data-cytab="photo"><em>사진첩</em> <b>${posts.filter((x) => dayOf(x.at) === d0).length}</b>/${posts.length}</button><button type="button" data-cytab="guest"><em>방명록</em> <b>${gl.filter((g) => dayOf(g.at) === d0).length}</b>/${gl.length}</button></section>`;
    h += `<section class="c2c"><h4 class="c2h">Updated news</h4><div class="cyls">${news.length ? news.map((n) => n.html).join('') : '<div class="cye">아직 새 글이 없어요</div>'}</div></section>`;
    if (who === BOMIN()) h += `<section class="c2c"><h4 class="c2h">Mini Room <span>${esc(nm(who))}의 방</span></h4><div class="c2room" id="cyroom"></div></section>`;
    if (who === ME()) {
      const nw = feed().slice(0, 6);
      h += `<section class="c2c"><h4 class="c2h">일촌 새 글 <button type="button" class="cymore" data-cytab="feed">더 보기 ▸</button></h4><div class="cyls">${nw.length ? nw.map((x) => `<button type="button" data-cyopen="${esc(x.id)}"><i>${esc(nm(x.by))}</i><span>${esc(title(x))}</span><em>${cyDate(x.at, x.caption).slice(5)}</em></button>`).join('') : '<div class="cye">새 글이 없어요</div>'}</div></section>`;
    }
    const il = ilchonOf(who);
    h += '<section class="c2c"><h4 class="c2h">What Friends Say</h4>' + errLine('ilchon')
      + (who !== ME() ? '<form class="cyil"><input class="cynk" placeholder="일촌명" maxlength="12"><input class="cyit0" placeholder="일촌평" maxlength="45" enterkeyhint="send"><button type="submit">확인</button></form>' : '')
      + `<div class="cyils">${il.length ? il.map((i) => `<button type="button" class="cyi" data-cyil="${esc(i.id)}"><span>${esc(strip(i.text))}</span><b>(${esc((i.nick ? i.nick + ' ' : '') + nm(i.by))})</b><em>${cyDate(i.at, i.text)}</em></button>`).join('') : '<div class="cye">아직 일촌평이 없어요</div>'}</div></section>`;
  } else if (S.tab === 'feed') {
    const fl = feed();
    h += errLine('posts') + (fl.length ? '<div class="c2feed">' + fl.map(feedCard).join('') + '</div>' : '<section class="c2c"><div class="cye">일촌들 새 글이 없어요</div></section>');
  } else if (S.tab === 'photo') {
    h += errLine('posts');
    if (who === ME()) h += '<button type="button" class="c2new" data-cynew>+ 사진첩에 글 올리기</button>';
    if (who === BOMIN()) h += `<button type="button" class="c2new" data-cypostnow${S.busy.has('post') ? ' disabled' : ''}>${S.busy.has('post') ? '보민이 글 쓰는 중…' : '보민이 지금 글 올리게 하기'}</button>`;
    h += posts.length ? '<div class="c2feed">' + posts.map(feedCard).join('') + '</div>' : '<section class="c2c"><div class="cye">아직 올린 사진이 없어요</div></section>';
  } else {
    const gs = guestOf(who);
    h += '<section class="c2c">' + errLine('guest') + `<div class="gbh"><b>방명록</b><span>${gs.length}</span></div>`
      + '<form class="cygw gbw"><textarea rows="1" maxlength="400" placeholder="방명록"></textarea><button type="submit">확인</button><label class="cysc"><input type="checkbox"> 비밀글</label></form>';
    h += gs.length ? gs.map((g, i) => {
      const mine = g.by === ME(), canDel = mine || own, canEdit = mine;
      return `<div class="cyg gbe"><div class="cygh"><span>NO.${gs.length - i}</span><b data-cyhome="${esc(g.by)}">${esc(nm(g.by))}</b>${g.secret ? '<i>비밀글</i>' : ''}<em>${cyDate(g.at, g.text)}</em>`
        + (canEdit && !g.hidden ? `<button type="button" class="gbic" data-cygedit="${esc(g.id)}" aria-label="수정"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>` : '')
        + (canDel ? `<button type="button" class="gbic" data-cygdel="${esc(g.id)}" aria-label="삭제"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button>` : '') + '</div>'
        + `<div class="cygb">${avHTML(g.by, 'cyav')}<div class="cygt"><p${g.hidden ? ' class="cysec"' : ''}>${esc(g.hidden ? '비밀글입니다' : strip(g.text))}</p></div></div>`
        + (g.reply && g.reply.text ? `<div class="cygr"><b>ㄴ ${esc(nm(who))}</b><span>${esc(g.reply.text)}</span>${who === ME() ? `<button type="button" class="gbic" data-cygrep="${esc(g.id)}" aria-label="답글 수정"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>` : ''}</div>`
          : (who === ME() && !mine && !g.hidden ? `<button type="button" class="cygrb" data-cygrep="${esc(g.id)}">답글</button>` : ''))
        + '</div>';
    }).join('') : '<div class="cye">아직 방명록이 없어요</div>';
    h += '</section>';
  }
  h += '</div></div>';
  L.innerHTML = h;
  const root = $q('.cy2', L), cc = paint(root, who);
  const kwOn = themeOf(who) === 'kitsch'; root.classList.toggle('kw', kwOn); L.classList.toggle('kwbg', kwOn);
  if (kwOn) { kwFonts(); root.insertAdjacentHTML('afterbegin', KWM); }
  const nvOn = themeOf(who) === 'navy'; root.classList.toggle('nv', nvOn); L.classList.toggle('nvbg', nvOn);
  if (nvOn) {
    root.insertAdjacentHTML('afterbegin', `<div class="nvm-top"><a data-cytab="home">${NVICON.home}</a><a data-cytab="photo">${NVICON.cam}</a><b>CHANNEL ACTIVITY</b><a data-cytab="guest">${NVICON.mark}</a></div>` + '<div class="nvm-lbl"><span>WELCOME TO THIS <u>PROFILE</u></span><i></i></div>');
    root.insertAdjacentHTML('beforeend', '<div class="nvm-bot"><div><span>#092052</span><span>B&amp;G</span><span>#F5F4F0</span></div>' + `<div><span class="f1">COLOR</span><span>${esc((info(who).addr || 'ryubomin').toUpperCase())}</span><span class="f2">PALETTE</span></div></div>`);
  }
  L.style.background = cc.skin || '';
  const dk = /^#[0-9a-f]{6}$/i.test(cc.skin || '') && (() => { const x = cc.skin; return (parseInt(x.substr(1, 2), 16) * 299 + parseInt(x.substr(3, 2), 16) * 587 + parseInt(x.substr(5, 2), 16) * 114) / 1000 < 110; })();
  root.classList.toggle('dark', !!dk);
  const rm = $q('#cyroom', L); if (rm && window.CYROOM) try { window.CYROOM.show(rm, 'bomin', minimiLines(), null); } catch (e) { console.warn(e); }
  $q('.cysf select', L).onchange = function () { if (this.value === '__fr') { this.value = S.who; friendsPage(); return; } go(this.value, 'home'); };
}
const $q = (sel, root) => (root || document).querySelector(sel);

/* ---------- PC 스킨 (원래 싸이월드 스킨 · Shadow DOM) ---------- */
let cyHost = null, cySR = null;
const CYX = ':host{display:block;height:100%;--a-acc:var(--acc);--a-card:var(--card);--a-line:var(--line);--a-ink:var(--ink);--a-sub:var(--sub);--a-his:var(--his);--a-hisInk:var(--hisInk);--a-bg:var(--bg);--a-soft:var(--accSoft);--a-mine:var(--mine);--a-mineInk:var(--mineInk);--a-chip:var(--chip)}'
    + '.cyw.theme-app{--skin:var(--a-his);--line:var(--a-line);--tab:var(--a-mine);--tab-dark:var(--a-mine);--point:var(--a-acc);--link:var(--a-acc);--head:var(--a-hisInk);--cv:var(--a-bg);--cv-line:var(--a-line);--cv-stitch:var(--a-card);background:var(--a-his)!important;color:var(--a-ink)}'
    + '.cyw.theme-app .panel,.cyw.theme-app .tab.on,.cyw.theme-app .tab.on::before{background:var(--a-card)!important;color:var(--a-ink)}'
    + '.cyw.theme-app .tab{color:var(--a-mineInk)!important}.cyw.theme-app .tab.on{color:var(--a-acc)!important;border-color:var(--a-line)!important}'
    + '.cyw.theme-app .heads .lh,.cyw.theme-app .heads .title{color:var(--a-hisInk)}.cyw.theme-app .heads .lh b,.cyw.theme-app .heads .url{color:var(--a-acc)!important}'
    + '.cyw.theme-app .owner b,.cyw.theme-app .lt-title,.cyw.theme-app .grunge,.cyw.theme-app .h{color:var(--a-acc)!important}.cyw.theme-app .lt-title{border-bottom-color:var(--a-line)}'
    + '.cyw.theme-app .intro,.cyw.theme-app .cap,.cyw.theme-app .txt,.cyw.theme-app .news li a,.cyw.theme-app .ilchon li,.cyw.theme-app .cnt td{color:var(--a-ink)}'
    + '.cyw.theme-app .gb-write{background:var(--a-soft)!important;border-color:var(--a-line)!important}.cyw.theme-app .gb-h,.cyw.theme-app .gb-r,.cyw.theme-app .cmts{background:var(--a-chip)!important}.cyw.theme-app .gb,.cyw.theme-app .h,.cyw.theme-app .news li,.cyw.theme-app .cnt td,.cyw.theme-app .ilchon li{border-color:var(--a-line)!important}'
    + '.cyw.theme-app .photo,.cyw.theme-app .album .pic,.cyw.theme-app .mm{background-color:var(--a-chip)!important;border-color:var(--a-line)!important}.cyw.theme-app .gray{color:var(--a-sub)}'
    + '.cyw.theme-app .bubble{color:#222}.cyw.theme-app input,.cyw.theme-app textarea,.cyw.theme-app select{background-color:var(--a-card)!important;color:var(--a-ink);border-color:var(--a-line)!important}.cyw.theme-app .btn{background:var(--a-chip);color:var(--a-ink);border-color:var(--a-line)}'
    + '.cyw.theme-app .rscroll{scrollbar-color:var(--a-line) transparent}'
    + '.cyw.theme-app .ptable th{background:var(--a-chip)!important;color:var(--a-sub)!important}.cyw.theme-app .ptable th,.cyw.theme-app .ptable td{border-color:var(--a-line)!important}.cyw input[type=radio],.cyw input[type=checkbox]{accent-color:var(--point)}'
    + '.cyw::before{position:absolute!important}.cyw.theme-goth{padding-top:70px!important}.cyw{min-height:100%;align-items:center!important;justify-content:center!important;padding:12px!important;background-attachment:scroll!important}'
    + '.cyw.cc .ptable th{background:color-mix(in srgb,var(--skin) 22%,#fff)!important}.cyw.cc .h,.cyw.cc .h span,.cyw.cc .grunge,.cyw.cc .lt-title,.cyw.cc .owner b,.cyw.cc .news li a,.cyw.cc .cnt td b{color:var(--point)!important}.cyw.cc .h,.cyw.cc .lt-title{border-color:color-mix(in srgb,var(--point) 30%,#fff)!important}.cyw.cc .heads .lh,.cyw.cc .heads .url,.cyw.cc .heads .title{color:var(--point)!important}#deco{position:absolute!important;overflow:hidden}:host{display:flex!important;flex-direction:column}.cyw{flex:1 0 auto;box-sizing:border-box}'
    + '.intro,.cap,.gb-b .txt{white-space:pre-wrap;word-break:keep-all}'
    + '.picimg{width:auto!important;max-width:100%;max-height:none!important;object-fit:initial!important;cursor:zoom-in}'
    + '.album .pic{flex-direction:column;gap:6px;padding:12px;text-align:center;color:#999;line-height:1.6}'
    + '.cmts [data-cyc]{cursor:pointer}.cmts .rep{padding-left:12px}.cmts .rep::before{content:"ㄴ ";color:#bbb}'
    + '.cyto{font-size:11px;color:var(--point);cursor:pointer;white-space:nowrap;align-self:center}.cyto::after{content:" ×";color:#aaa}'
    + '.meta a{cursor:pointer}.meta a.on{color:var(--point)}'
    + '.gb-h .act a{margin-left:6px;cursor:pointer;color:#999}'
    + '.mood[data-cymood]{cursor:pointer}.owner .adm{float:right;font-size:11px;color:#999;cursor:pointer}'
    + '.folders li::before{content:"";}'
    + '.wave select{font-family:inherit}'
    + '.news li .tag.n{color:var(--link)}'
    + '.gb-write .mm{cursor:pointer}'
    + '.cyw.win{padding:0!important;background-color:var(--skin)!important;background-image:var(--skin-img)!important;background-size:220px 220px!important;background-attachment:scroll!important}'
    + '.cyw.win #deco,.cyw.win .wingimg,.cyw.win::before{display:none!important}.cyw.win .skin{border-radius:0!important;box-shadow:none!important}'
    + '.cyw.theme-goth .skin{overflow:visible!important}.cyw.theme-goth{overflow:hidden}'
    + '.lt-back{display:block;margin:-2px 0 6px;font-size:11px;color:#999;cursor:pointer}'
    + '.lt-new{display:block;margin-top:10px;font-size:11px;color:#999;cursor:pointer}'
    + '.hompy{width:1006px!important}.dotline{padding:14px 74px 18px 20px!important}.sidew{display:none!important}'
    + '.cyadm td{vertical-align:middle}.cyadm input:not([type=radio]):not([type=checkbox]):not([type=color]),.cyadm textarea{border:1px solid #bbb;padding:3px 5px;font:inherit}.cyadm input[type=color]{width:28px;height:20px;padding:0;border:1px solid #bbb;vertical-align:middle}'
    + '.cyw.pcf{font-family:var(--appfont,Pretendard),Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif!important;-webkit-font-smoothing:antialiased}.cyw.pcf input,.cyw.pcf textarea,.cyw.pcf select,.cyw.pcf button,.cyw.pcf .btn{font-family:inherit!important}.cyw.pcf.theme-basic .grunge,.cyw.pcf.theme-basic #counter{font-family:inherit!important}'
    + '.secret{font-style:normal}#roomCanvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}#roomSvg.ghost{opacity:0}.room-ctrl{margin:0 0 14px}';
function shadow(L) {
  if (!cyHost) {
    cyHost = document.createElement('div'); cyHost.className = 'cyhost';
    cySR = cyHost.attachShadow({ mode: 'open' });
    cySR.innerHTML = '<link rel="stylesheet" href="cy/skin.css?v=1"><link rel="stylesheet" href="cy/kitsch.css?v=17"><link rel="stylesheet" href="cy/navy.css?v=14"><style>' + CYX + '.cydraw{margin-top:8px;padding:5px 12px;border-radius:999px;border:1px solid var(--point,#f2832f);background:#fff;color:var(--point,#f2832f);font-size:11px;font-weight:700;cursor:pointer}.cydraw:disabled{opacity:.6}</style><div class="cyw"></div>';
    $q('link', cySR).onload = () => { if (skinOn()) fit(); };
    cySR.addEventListener('click', (e) => {
      const mm = e.target.closest('.gb-write .mm');
      if (mm && window.CYMM) { try { localStorage.setItem('bomin_mm_me', String(((+localStorage.getItem('bomin_mm_me') || 0) + 1) % window.CYMM.mmCount())); } catch (er) {} render(); return; }
      onClick(e);
    });
    cySR.addEventListener('submit', onSubmit);
    cySR.addEventListener('change', (e) => {
      if (e.target.matches('.wave select') && e.target.value) { if (e.target.value === '__fr') { e.target.value = ''; friendsPage(); return; } go(e.target.value, 'home'); }
    });
  }
  if (cyHost.parentNode !== L) { L.innerHTML = ''; L.appendChild(cyHost); }
  return cySR;
}
function kwSide(who) {
  const posts = postsBy(who), gs = guestOf(who), il = ilchonOf(who), td = todayCount(who);
  const fr = cy.friends.filter((f) => f.status === 'ok' && (f.from_home === who || f.to_home === who)).length;
  const pct = (n, m) => Math.max(6, Math.min(100, Math.round(n / m * 100))) + '%';
  return '<div class="sidew"><div class="sbox"><div class="shead">싸이월드 홈</div><div class="sbody">'
    + `<div class="stat"><span>액티브</span><i><b style="width:${pct(posts.length, 30)}"></b></i></div>`
    + `<div class="stat"><span>페이머스</span><i><b style="width:${pct(td.total, 500)}"></b></i></div>`
    + `<div class="stat"><span>프렌들리</span><i><b style="width:${pct(fr + il.length, 20)}"></b></i></div>`
    + `<div class="sline"${ours(who) ? ' data-cymood style="cursor:pointer"' : ''}>오늘의 기분 <b>${esc(mood(who))}</b></div>`
    + `<div class="sline"><a data-cytab="photo">사진첩</a> <b>${posts.length}</b> <span class="gray">|</span> <a data-cytab="guest">방명록</a> <b>${gs.length}</b></div>`
    + `<div class="sline"><a class="blue" data-cyilc>일촌 ${fr}명 ▸</a></div>`
    + `<div class="sbtns"><button data-cyilc>일촌</button><button data-cytab="guest">방명록</button><button data-cytab="photo">사진첩</button></div>`
    + '</div></div></div>';
}
function renderSkin(L, ppl) {
  L.className = 'cyfeed skinon';
  const who = S.who, own = ours(who), inf = info(who), posts = postsBy(who), th = themeOf(who), td = todayCount(who);
  const R = shadow(L), W = $q('.cyw', R); L.style.background = '';
  W.className = 'cyw ' + (th === 'app' ? 'theme-basic theme-app own-seomir' : th === 'kitsch' ? 'theme-basic theme-kitsch own-seomir' : th === 'navy' ? 'theme-basic theme-navy own-seomir' : 'theme-goth own-miso');
  if (th === 'kitsch') kwFonts();
  const cc = themeCfg(who);
  ['--skin', '--a-his'].forEach((k) => { if (cc.skin) W.style.setProperty(k, cc.skin); else W.style.removeProperty(k); });
  ['--point', '--link', '--a-acc', '--tab', '--tab-dark', '--a-mine'].forEach((k) => { if (cc.point) W.style.setProperty(k, cc.point); else W.style.removeProperty(k); });
  const cvs = cc.cover ? { '--cv': cc.cover, '--cv-line': `color-mix(in srgb,${cc.cover},#000 22%)`, '--cv-stitch': `color-mix(in srgb,${cc.cover} 35%,#fff)` }
    : cc.skin ? { '--cv': `color-mix(in srgb,${cc.skin},#000 7%)`, '--cv-line': `color-mix(in srgb,${cc.skin},#000 22%)`, '--cv-stitch': '#fff' } : {};
  ['--cv', '--cv-line', '--cv-stitch'].forEach((k) => { if (cvs[k]) W.style.setProperty(k, cvs[k], 'important'); else W.style.removeProperty(k); });
  W.classList.toggle('cc', !!(cc.skin || cc.point || cc.cover));
  if (cc.point) W.style.setProperty('--a-mineInk', '#fff'); else W.style.removeProperty('--a-mineInk');
  const tabs = tabsFor(who).concat(own ? [['edit', '관리']] : []);
  const ring = '<span class="ring"><svg width="20" height="7" viewBox="0 0 20 7"><rect x="1" y="1" width="18" height="5" rx="2.5" fill="#d6d6dc" stroke="#7a7a84" stroke-width="1"/><rect x="4" y="2" width="12" height="1" fill="#fff"/></svg></span>';
  const backA = S.hist.length ? '<a class="lt-back" data-cyback>◀ 뒤로</a>' : '<a class="lt-back" data-cyclose>◀ 채팅으로</a>';
  let left;
  if (S.tab === 'photo') {
    left = backA + `<div class="lt-title">사진첩</div><ul class="folders"><li class="on">전체 <span>(${posts.length})</span></li></ul>`
      + (who === ME() ? '<a class="lt-new" data-cynew>+ 사진 올리기</a>' : '') + (who === BOMIN() ? '<a class="lt-new" data-cypostnow>+ 보민이 지금 글 올리게 하기</a>' : '');
  } else {
    left = backA + `<div class="mood"${own ? ' data-cymood' : ''}>TODAY IS... <b>- ${esc(mood(who))}</b></div>`
      + `<div class="photo" data-cyph="${esc(who)}"></div><div class="intro">${esc(inf.intro)}</div>`
      + `<div class="owner"><b>${esc(nm(who))}</b> <span class="gray">${esc(((inf.sex === 'm' ? '♂' : inf.sex === 'f' ? '♀' : '') + ' ' + (inf.birth || '')).trim())}</span></div>`
      + `<div class="wave"><select><option value="">파도타기</option>${ppl.filter((p) => p !== who).map((p) => { const n = info(p).nick; return `<option value="${esc(p)}">${esc(nm(p) + (n ? ' (' + n + ')' : ''))}</option>`; }).join('')}<option value="__fr">일촌 관리</option></select></div>`;
  }
  let body = '';
  if (S.tab === 'home') {
    const gl = guestOf(who), d0 = today();
    const news = posts.map((x) => ({ k: cyKey(x.at, x.caption), h: `<li><span class="tag">[사진첩]</span><a data-cyopen="${esc(x.id)}">${esc(title(x))}</a></li>` }))
      .concat(gl.map((g) => ({ k: cyKey(g.at, g.text), h: `<li><span class="tag">[방명록]</span><a data-cytab="guest">${esc(g.hidden ? '비밀글입니다' : strip(g.text).split('\n')[0])}</a></li>` })))
      .sort((a, b) => b.k - a.k).slice(0, 4);
    body += `<div class="h"><span class="grunge"><i>U</i>pdated news</span></div><div class="news"><ul>${news.map((n) => n.h).join('') || '<li class="gray">새 글이 없습니다.</li>'}</ul>`
      + `<table class="cnt"><tr><td>사진첩</td><td class="n"><b>${posts.filter((x) => dayOf(x.at) === d0).length}</b>/${posts.length}</td></tr><tr><td>방명록</td><td class="n"><a class="gray" data-cytab="guest">보기 ▸</a></td></tr></table></div>`;
    if (who === ME()) {
      const nw = feed().slice(0, 6);
      body += `<div class="h"><span class="grunge">Ilchon <i>n</i>ews</span><small><a class="gray" data-cytab="feed">더 보기 ▸</a></small></div><div class="news"><ul>${nw.map((x) => `<li><span class="tag n">${esc(nm(x.by))}</span><a data-cyopen="${esc(x.id)}">${esc(title(x))}</a></li>`).join('') || '<li class="gray">새 글이 없습니다.</li>'}</ul></div>`;
    }
    if (who === BOMIN()) body += `<div class="h"><span class="grunge">Mini<i>r</i>oom</span> <small>${esc(nm(who))}의 방</small></div><div class="room" id="room"></div><div class="room-ctrl"></div>`;
    const il = ilchonOf(who);
    body += '<div class="h"><span class="grunge">What <i>f</i>riends say</span></div>'
      + (who !== ME() ? '<form class="cyil" style="display:flex;gap:4px;margin-bottom:6px"><input class="cynk" placeholder="일촌명" maxlength="12" style="flex:0 0 120px;border:1px solid #bbb;padding:3px"><input class="cyit0" placeholder="일촌평" maxlength="45" style="flex:1;border:1px solid #bbb;padding:3px"><button class="btn">확인</button></form>' : '')
      + '<ul class="ilchon">' + il.map((i) => `<li data-cyil="${esc(i.id)}">· <span class="t">${esc(strip(i.text))}</span> <span class="who">(${esc((i.nick ? i.nick + ' ' : '') + nm(i.by))})</span><span class="d">${cyDate(i.at, i.text)}</span></li>`).join('') + '</ul>';
  } else if (S.tab === 'photo' || S.tab === 'feed') {
    const list = S.tab === 'feed' ? feed() : posts;
    body += `<div class="h"><span>${S.tab === 'feed' ? '새 글' : '사진첩 &gt; 전체'}</span><small>${list.length}개</small></div>`
      + (list.map((x) => {
        const lk = likesOf(x.id), me = lk.some((l) => l.who === ME()), cs = commentsOf(x.id), to = replyTo[x.id], toc = to && cs.find((y) => y.id === to);
        return `<div class="album" id="cyp-${esc(x.id)}"><div>${S.tab === 'feed' ? `<a class="gray" data-cyhome="${esc(x.by)}">[${esc(nm(x.by))}]</a> ` : ''}<b>${esc(title(x))}</b> <span class="gray small">${cyDT(x.at, x.caption)}</span>`
          + (ours(x.by) ? ` <a class="gray small" style="float:right" data-cymenu="${esc(x.id)}">관리</a>` : '') + '</div>'
          + (x.imgUrl ? `<img class="picimg" src="${esc(x.imgUrl)}" data-cyview="${esc(x.imgUrl)}" alt="">`
            : locImg(x) ? `<img class="picimg" data-cyloc="${esc(locImg(x))}" alt="">`
            : guessImg(x) ? `<div class="pic" data-cyguess="${esc(guessImg(x))}">${esc(x.desc || '')}</div>`
            : `<div class="pic">${esc(x.desc || '')}</div>`)
          + (S.busy.has(x.id) ? '<div class="gray small">그리는 중…</div>' : '')
          + `<div class="cap">${esc(strip(x.caption))}</div><div class="meta"><a data-cylike="${esc(x.id)}"${me ? ' class="on"' : ''}>공감 ${lk.length}</a></div>`
          + '<div class="cmts">' + cs.map((cm) => `<div data-cyc="${esc(x.id)}|${esc(cm.id)}"${cm.to ? ' class="rep"' : ''}><span class="who">${esc(nm(cm.by))}</span> : <span class="t">${esc(strip(cm.text))}</span> <span class="gray">(${cyDT(cm.at, cm.text).slice(2)})</span></div>`).join('')
          + `<form class="cmt-form cyci" data-cypost="${esc(x.id)}"><span class="cyto"${toc ? '' : ' hidden'}>${toc ? esc(nm(toc.by)) + '에게 답글' : ''}</span><input placeholder="댓글" maxlength="300"><button class="btn">확인</button></form></div></div>`;
      }).join('') || '<div class="gray">사진이 없어요.</div>');
  } else {
    const gs = guestOf(who);
    body += `<div class="h">방명록 <small>총 ${gs.length}개</small></div>`
      + `<form class="gb-write cygw"><div class="mm">${mmImg(ME())}</div><div class="f"><textarea maxlength="400"></textarea><div class="row"><label><input type="checkbox"> 비밀로 하기</label><button class="btn">확인</button></div></div></form>`
      + gs.map((g, i) => {
        const mine = g.by === ME(), canDel = mine || own;
        return `<div class="gb"><div class="gb-h"><span><span class="no">NO.${gs.length - i}</span> <span class="who" data-cyhome="${esc(g.by)}" style="cursor:pointer">${esc(nm(g.by))}</span>${g.secret && !g.hidden ? ' <span class="gray">(비밀글)</span>' : ''}</span><span class="gray">(${cyDate(g.at, g.text)})<span class="act">`
          + (who === ME() && !mine && !g.hidden && !(g.reply && g.reply.text) ? `<a data-cygrep="${esc(g.id)}">답글</a>` : '') + (mine && !g.hidden ? `<a data-cygedit="${esc(g.id)}">수정</a>` : '') + (canDel ? `<a data-cygdel="${esc(g.id)}">삭제</a>` : '') + '</span></span></div>'
          + `<div class="gb-b"><div class="mm">${mmImg(g.by)}</div><div class="txt">${g.hidden ? '<span class="secret">비밀글입니다.</span>' : esc(strip(g.text))}</div></div>`
          + (g.reply && g.reply.text ? `<div class="gb-r"><span class="who">${esc(nm(who))}</span> : <span class="t">${esc(g.reply.text)}</span>${who === ME() ? ` <a class="gray small" data-cygrep="${esc(g.id)}">수정</a>` : ''}</div>` : '') + '</div>';
      }).join('');
  }
  const ttl = inf.title || nm(who) + '의 미니홈피', addr = inf.addr;
  W.innerHTML = '<div id="deco"><img src="cy/deco1.png" style="right:-30px; top:170px; width:320px" alt=""><img src="cy/deco2.png" style="left:10px; bottom:40px; width:170px" alt=""><img src="cy/deco3.png" style="left:-50px; top:-40px; width:420px" alt=""><img src="cy/deco4.png" style="right:-30px; top:30px; width:150px" alt=""><img src="cy/deco5.png" style="left:-20px; top:40%; width:140px" alt=""><img src="cy/deco6.png" style="right:-30px; bottom:-30px; width:180px" alt=""><img src="cy/deco7.png" style="left:calc(50% + 220px); bottom:4px; width:96px" alt=""></div>'
    + '<div class="hompy"><img class="wingimg" src="cy/deco8.png" alt=""><div class="skin">' + (th === 'kitsch' ? KWDECO : th === 'navy' ? nvDeco(who) : '') + '<div class="dotline"><div class="cornerpic" style="background-image:url(cy/bg1.png)"></div><svg class="coversvg"></svg>' + (th === 'kitsch' ? kwSide(who) : '')
    + `<div class="heads"><div class="lh" id="counter">TODAY <b>${td.t}</b> | TOTAL ${td.total.toLocaleString()}</div><div class="rh"><span class="title">${esc(ttl)}</span><span class="url">${addr ? 'http://www.cyworld.com/' + esc(addr) : ''}</span></div></div>`
    + `<div class="cols"><div class="tabs">${tabs.map((t) => `<div class="tab${t[0] === S.tab ? ' on' : ''}" ${t[0] === 'edit' ? 'data-cyedit' : `data-cytab="${t[0]}"`}><span class="tx">${t[1]}</span></div>`).join('')}</div>`
    + `<div class="rings">${ring}${ring}${ring}${ring}</div><div class="panel left">${left}</div>`
    + `<div class="panel right"><div class="rscroll"><div class="sec on">${body}</div></div></div></div></div></div></div>`;
  const rmW = $q('#room', W); if (rmW && window.CYROOM) try { window.CYROOM.show(rmW, 'bomin', minimiLines(), null); } catch (e) { console.warn(e); }
  const ph = $q('.photo', W); if (ph) { const u = avatar(who); if (u) { ph.style.background = `#000 url("${u}") center 30% / cover no-repeat`; ph.dataset.cyview = u; } }
  requestAnimationFrame(fit); setTimeout(fit, 400);
}
function fit() {
  if (!cySR || !skinOn()) return;
  const W = $q('.cyw', cySR), Hm = $q('.hompy', W), L = host(); if (!Hm || !L) return;
  Hm.style.zoom = '';
  const goth = W.classList.contains('theme-goth'), kw = W.classList.contains('theme-kitsch'), w = Hm.offsetWidth + (kw ? 130 : 0), h = Hm.offsetHeight + (kw ? 80 : 0);
  const s = Math.min((L.clientWidth - 24) / w, (L.clientHeight - (goth ? 82 : 24)) / h, 1.05);
  if (isFinite(s) && s > 0) Hm.style.zoom = String(Math.round(s * 1000) / 1000);
  cover(W);
}
function cover(W) {        // 수첩 겉표지 (원래 스킨의 drawCover)
  const svg = $q('.coversvg', W), dl = $q('.dotline', W); if (!svg || !dl) return;
  const hp = $q('.hompy', W), s = hp && hp.offsetWidth ? hp.getBoundingClientRect().width / hp.offsetWidth : 1;
  const r0 = (el) => { const b = el.getBoundingClientRect(); return { left: b.left / s, right: b.right / s, height: b.height / s }; };
  const D = r0(dl), Lp = r0($q('.panel.left', W)), Rt = r0($q('.panel.right', W));
  const Wd = Math.round(Rt.right - D.left + (Lp.left - D.left)), Ht = Math.round(D.height), sx = Math.round((Lp.right + Rt.left) / 2 - D.left);
  svg.setAttribute('width', Wd); svg.setAttribute('height', Ht); svg.setAttribute('viewBox', `0 0 ${Wd} ${Ht}`);
  const shape = (o, Rr, r) => {
    const x0 = -o, y0 = -o, x1 = Wd + o, y1 = Ht + o, Ro = Rr + o, ro = r + o, dy = Math.sqrt(ro * ro - r * r), yt = -o + (ro - dy), yb = Ht + o - (ro - dy);
    return `M${x0 + Ro},${y0} H${sx - r} A${ro},${ro} 0 0 1 ${sx},${yt.toFixed(2)} A${ro},${ro} 0 0 1 ${sx + r},${y0} H${x1 - Ro} A${Ro},${Ro} 0 0 1 ${x1},${y0 + Ro} V${y1 - Ro} A${Ro},${Ro} 0 0 1 ${x1 - Ro},${y1} H${sx + r} A${ro},${ro} 0 0 1 ${sx},${yb.toFixed(2)} A${ro},${ro} 0 0 1 ${sx - r},${y1} H${x0 + Ro} A${Ro},${Ro} 0 0 1 ${x0},${y1 - Ro} V${y0 + Ro} A${Ro},${Ro} 0 0 1 ${x0 + Ro},${y0} Z`;
  };
  svg.innerHTML = `<path d="${shape(4, 14, 6)}" fill="none" stroke="var(--cv-stitch)" stroke-width="1" stroke-dasharray="4 3"/><path d="${shape(0, 14, 6)}" fill="var(--cv)" stroke="var(--cv-line)" stroke-width="1"/>`;
}
let wasSkin = null;
addEventListener('resize', () => { const on = skinOn(); if (!$('hompy').hidden && (on || on !== wasSkin)) render(); wasSkin = on; });

/* ---------- 누르기 ---------- */
function onClick(e) {
  const t = e.target;
  const pick = (sel) => t.closest(sel);
  let b;
  if (pick('[data-cyset]')) { openSettings(); return; }
  if (pick('[data-cyback]')) { back(); return; }
  if (pick('[data-cyclose]')) { show('chat'); return; }
  if ((b = pick('[data-cyview]'))) { openViewer(b.dataset.cyview); return; }
  if ((b = pick('[data-cydraw]'))) { drawExt(b.dataset.cydraw); return; }
  if ((b = pick('.c2pf .cyav'))) { const u = avatar(S.who); if (u) openViewer(u); return; }
  if (pick('[data-cyilc]')) { friendsList(); return; }
  if ((b = pick('[data-cytab]'))) { go(S.who, b.dataset.cytab); return; }
  if ((b = pick('[data-cyhome]'))) { const h = b.dataset.cyhome; if (isMob(h)) return; go(h, 'home'); return; }
  if ((b = pick('[data-cyopen]'))) { openPost(b.dataset.cyopen); return; }
  if (pick('[data-cymood]')) { moodPick(); return; }
  if (pick('[data-cyedit]')) { editHome(S.who); return; }
  if (pick('[data-cynew]')) { compose(); return; }
  if (pick('[data-cypostnow]')) { postNow(); return; }
  if ((b = pick('[data-cylike]'))) { like(b.dataset.cylike); return; }
  if ((b = pick('[data-cymenu]'))) { postMenu(b.dataset.cymenu); return; }
  if ((b = pick('[data-cyc]'))) { commentMenu(...b.dataset.cyc.split('|')); return; }
  if ((b = pick('.cyto'))) { const f = b.closest('form'); delete replyTo[f.dataset.cypost]; b.hidden = true; return; }
  if ((b = pick('[data-cygedit]'))) { guestEdit(b.dataset.cygedit); return; }
  if ((b = pick('[data-cygdel]'))) { if (confirm('이 글을 지울까요?')) guestDel(b.dataset.cygdel); return; }
  if ((b = pick('[data-cygrep]'))) { guestReply(b.dataset.cygrep); return; }
  if ((b = pick('[data-cyil]'))) { const it = cy.ilchon.find((i) => i.id === b.dataset.cyil); if (it && (it.by === ME() || ours(it.host))) sheet('일촌평', [{ label: '삭제', danger: true, fn: () => ilDel(it.id) }]); return; }
}
function onSubmit(e) {
  e.preventDefault();
  const f = e.target;
  if (f.classList.contains('cyci')) { const inp = $q('input', f), t = inp.value.trim(); if (!t) return; inp.value = ''; const id = f.dataset.cypost, to = replyTo[id]; delete replyTo[id]; addComment(id, t, to); return; }
  if (f.classList.contains('cyil')) { const i1 = $q('.cyit0', f), t1 = i1.value.trim(); if (!t1) return; ilAdd(S.who, $q('.cynk', f).value.trim(), t1); i1.value = ''; return; }
  if (f.classList.contains('cygw')) { const ta = $q('textarea', f), t2 = ta.value.trim(); if (!t2) return; const sc = $q('input[type=checkbox]', f).checked; ta.value = ''; guestAdd(S.who, t2, sc); }
}

function openPost(id) {
  const x = findPost(id); if (!x) return;
  if (S.who !== x.by || S.tab !== 'photo') go(x.by, 'photo');
  setTimeout(() => { const root = skinOn() ? cySR : document; const a = root && root.getElementById ? root.getElementById('cyp-' + id) : null; if (a) a.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 80);
}

/* ---------- 행동 (나희 이름으로) ---------- */
const fail = (e) => toast(e.message || String(e), 5000);
async function like(id) {
  const on = likesOf(id).some((l) => l.who === ME());
  try {
    if (on) {
      await sb(`ig_likes?post_id=eq.${enc(id)}&who=eq.${enc(ME())}`, { method: 'DELETE', prefer: 'return=minimal' });
      cy.likes = cy.likes.filter((l) => !(l.post_id === id && l.who === ME()));
    } else {
      const row = { post_id: id, space: SPACE(), who: ME(), who_name: nm(ME()) };
      await sb('ig_likes', { method: 'POST', prefer: 'resolution=ignore-duplicates,return=minimal', body: row });
      cy.likes.push(row);
    }
    render();
  } catch (e) { fail(e); }
}
async function addComment(postId, text, toId) {
  const row = { id: `${APP()}_c${uid()}`, space: SPACE(), post_id: postId, who: ME(), who_name: nm(ME()), avatar_url: myCfg(ME()).avatar_url || '', text: text.slice(0, 300).replace(/^\s*@\S+\s*/, ''), to_id: toId || null };
  cy.comments.push({ ...row, at: now() }); render();
  try { await sb('ig_comments', { method: 'POST', prefer: 'return=minimal', body: row }); } catch (e) { fail(e); cy.comments = cy.comments.filter((c) => c.id !== row.id); render(); }
}
function commentMenu(postId, cid) {
  const x = findPost(postId), c = cy.comments.find((y) => y.id === cid); if (!x || !c) return;
  const items = [];
  if (!isMob(c.who) && c.who !== ME()) items.push({ label: nm(c.who) + ' 미니홈피', fn: () => go(c.who, 'home') });
  if (c.who !== ME()) items.push({ label: '답글', fn: () => { replyTo[postId] = cid; render(); setTimeout(() => { const root = skinOn() ? cySR : document; const f = root.querySelector(`form[data-cypost="${CSS.escape(postId)}"] input`); if (f) f.focus(); }, 60); } });
  if (String(c.who).indexOf(APP() + ':') === 0 || ours(x.by)) items.push({ label: '삭제', danger: true, fn: async () => {
    try { await sb(`ig_comments?id=eq.${enc(cid)}`, { method: 'DELETE', prefer: 'return=minimal' }); cy.comments = cy.comments.filter((y) => y.id !== cid); render(); } catch (e) { fail(e); }
  } });
  if (items.length) sheet(nm(c.who) + ': ' + strip(c.text).slice(0, 30), items);
}
async function guestAdd(h, text, secret) {
  const row = { id: `${APP()}_g${uid()}`, space: SPACE(), host: h, host_app: appOf(h), author: ME(), author_app: APP(), author_name: nm(ME()), avatar_url: myCfg(ME()).avatar_url || '', body: text.slice(0, 400), secret: !!secret, at: now() };
  cy.guest.unshift({ id: row.id, host: h, by: ME(), text: row.body, at: row.at, secret: row.secret, hidden: false, reply: null }); render();
  try { await sb('ig_guest', { method: 'POST', prefer: 'return=minimal', body: row }); } catch (e) { fail(e); load().then(render); }
}
async function guestEdit(id) {
  const g = cy.guest.find((x) => x.id === id); if (!g) return;
  const v = await promptModal('방명록 수정', g.text, { rows: 4 }); if (v == null || !v.trim()) return;
  g.text = v.trim().slice(0, 400); render();
  try { await sb(`ig_guest?id=eq.${enc(id)}`, { method: 'PATCH', prefer: 'return=minimal', body: { body: g.text } }); } catch (e) { fail(e); load().then(render); }
}
async function guestDel(id) {
  cy.guest = cy.guest.filter((g) => g.id !== id); render();
  try { await sb(`ig_guest?id=eq.${enc(id)}`, { method: 'DELETE', prefer: 'return=minimal' }); } catch (e) { fail(e); load().then(render); }
}
async function guestReply(id) {
  const g = cy.guest.find((x) => x.id === id); if (!g) return;
  const v = await promptModal(g.reply ? '답글 수정' : '답글', (g.reply && g.reply.text) || '', { rows: 2 }); if (v == null || !v.trim()) return;
  g.reply = { text: v.trim().slice(0, 300), at: now() }; render();
  try { await sb(`ig_guest?id=eq.${enc(id)}`, { method: 'PATCH', prefer: 'return=minimal', body: { reply: g.reply.text, reply_at: g.reply.at } }); } catch (e) { fail(e); load().then(render); }
}
async function ilAdd(h, nick, text) {
  const row = { id: `${APP()}_i${uid()}`, space: SPACE(), host: h, host_app: appOf(h), author: ME(), author_app: APP(), author_name: nm(ME()), nick: nick.slice(0, 12), body: text.slice(0, 45), at: now() };
  cy.ilchon = cy.ilchon.filter((i) => !(i.host === h && i.by === ME()));
  cy.ilchon.unshift({ id: row.id, host: h, by: ME(), text: row.body, nick: row.nick, at: row.at }); render();
  try { await sb('ig_ilchon?on_conflict=host,author', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: row }); } catch (e) { fail(e); load().then(render); }
}
async function ilDel(id) {
  cy.ilchon = cy.ilchon.filter((i) => i.id !== id); render();
  try { await sb(`ig_ilchon?id=eq.${enc(id)}`, { method: 'DELETE', prefer: 'return=minimal' }); } catch (e) { fail(e); load().then(render); }
}
async function setMood(h, m) {
  cy.homes[h] = Object.assign({}, cy.homes[h] || {}, { mood: m }); render();
  try { await syncHome(h, { mood: m, mood_at: now() }); } catch (e) { fail(e); }
}
function moodPick() {
  const h = S.who, cur = mood(h);
  const panel = document.createElement('div'); panel.className = 'modal-panel cymp';
  panel.innerHTML = `<div class="sheet-title">오늘의 기분</div><div class="cymg">${MOODS.map((m) => `<button type="button"${m === cur ? ' class="on"' : ''}>${m}</button>`).join('')}</div>`
    + `<form class="cymw"><input maxlength="20" placeholder="직접 쓰기"${MOODS.indexOf(cur) < 0 ? ` value="${esc(cur)}"` : ''}><button type="submit">저장</button></form>`;
  paint(panel, h);
  openOverlay(panel);
  panel.onclick = (e) => { const b = e.target.closest('.cymg button'); if (!b) return; closeOverlay(); setMood(h, b.textContent); };
  $q('.cymw', panel).onsubmit = (e) => { e.preventDefault(); const v = $q('.cymw input', panel).value.trim(); if (!v) return; closeOverlay(); setMood(h, v.slice(0, 20)); };
}

/* ---------- 글 관리 · 글쓰기 ---------- */
function postMenu(id) {
  const x = findPost(id); if (!x || !ours(x.by)) return;
  if (S.busy.has(id)) { toast('지금 그리는 중이에요'); return; }
  const rec = ((cy.local || {}).posts || {})[id] || {};
  const items = [{ label: '글 고치기', fn: () => editPost(x) }];
  if (state.config.nai_enabled && (x.imgUrl || x.desc || rec.photo)) {
    items.push({ label: '그림 다시 뽑기', fn: () => redraw(x, '') });
    items.push({ label: '프롬 고쳐서 그리기', fn: async () => {
      const v = await promptModal('프롬 고쳐서 그리기', rec.nai || '', { okLabel: '이걸로 그리기', hint: rec.nai ? '' : '저장된 프롬프트가 없어요. 직접 써 주세요.' });
      if (v && v.trim()) redraw(x, v.trim());
    } });
  }
  items.push({ label: '글 지우기', danger: true, fn: async () => {
    if (!confirm('이 글을 지울까요? 공감과 댓글도 같이 지워져요.')) return;
    try { await sb(`ig_posts?id=eq.${enc(id)}`, { method: 'DELETE', prefer: 'return=minimal' }); cy.posts = cy.posts.filter((p) => p.id !== id); render(); } catch (e) { fail(e); }
  } });
  sheet(title(x), items);
}
async function editPost(x) {
  const v = await promptModal('글 고치기', x.caption, { hint: '첫 줄이 사진첩 제목이 돼요.' });
  if (v == null || !v.trim() || v === x.caption) return;
  try { await sb(`ig_posts?id=eq.${enc(x.id)}`, { method: 'PATCH', prefer: 'return=minimal', body: { caption: v.trim() } }); x.caption = v.trim(); render(); toast('고쳤어요'); } catch (e) { fail(e); }
}
async function drawExt(id) {
  const x = findPost(id); if (!x || S.busy.has(id)) return;
  await redraw(x, '');
}
async function redraw(x, prompt) {
  S.busy.add(x.id); render(); toast('그리는 중이에요');
  try {
    await updateFile(HOMPY_PATH, EMPTY_HOMPY, (h) => { h.requests = h.requests || {}; h.requests[x.id] = { prompt: prompt || '', at: now() }; return h; }, 'hompy: redraw request');
    const run = await runTask('redraw', 'post:' + x.id);
    toast(run.conclusion === 'success' ? '그림을 바꿨어요' : '그리지 못했어요 (Actions 탭 확인)', 4000);
  } catch (e) { fail(e); }
  S.busy.delete(x.id);
  await load(); render();
}
async function postNow() {
  if (S.busy.has('post')) return;
  S.busy.add('post'); render(); toast('보민이 글을 쓰는 중이에요', 3000);
  try { const run = await runTask('post'); toast(run.conclusion === 'success' ? '보민이 글을 올렸어요' : '글 올리기가 실패했어요 (Actions 탭 확인)', 3500); } catch (e) { fail(e); }
  S.busy.delete('post'); await load(); render();
}
function compose() {
  const panel = document.createElement('div'); panel.className = 'modal-panel cycomp';
  const nai = !!state.config.nai_enabled;
  panel.innerHTML = '<div class="sheet-title">사진첩에 글 올리기</div>'
    + '<textarea class="cy-cap" rows="4" placeholder="첫 줄은 제목, 그 아래 글"></textarea>'
    + '<label class="cy-pick"><input type="file" accept="image/*" hidden><span>사진 고르기</span></label>'
    + '<input class="cy-desc" placeholder="사진 대신 사진 설명 (예: 학교 앞 떡볶이집)">'
    + (nai ? '<label class="check small"><input type="checkbox" class="cy-draw" checked> 사진 설명을 NovelAI로 그리기</label>' : '')
    + '<div class="row end"><button type="button" class="btn ghost small" data-x>취소</button><button type="button" class="btn primary small" data-ok>올리기</button></div>';
  paint(panel, ME());
  openOverlay(panel);
  let file = null;
  $q('input[type=file]', panel).onchange = (e) => { file = e.target.files[0] || null; $q('.cy-pick span', panel).textContent = file ? '사진: ' + file.name : '사진 고르기'; };
  $q('[data-x]', panel).onclick = closeOverlay;
  $q('[data-ok]', panel).onclick = async () => {
    const caption = $q('.cy-cap', panel).value.trim(), desc = $q('.cy-desc', panel).value.trim(), draw = nai && !file && desc && $q('.cy-draw', panel).checked;
    if (!caption && !file && !desc) { toast('글이나 사진을 넣어 주세요'); return; }
    closeOverlay(); toast('올리는 중이에요');
    const id = `${APP()}_p${uid()}`;
    let img = '';
    if (file) { try { img = await upload(id + '.jpg', await fileToJpeg(file)); } catch (e) { fail(e); if (!desc && !caption) return; } }
    const row = { id, space: SPACE(), app: APP(), author: ME(), author_name: nm(ME()), avatar_url: myCfg(ME()).avatar_url || '', at: now(), caption: caption || desc || '사진', descr: img ? '' : desc, img_url: img, story: false };
    try { await sb('ig_posts', { method: 'POST', prefer: 'return=minimal', body: row }); } catch (e) { fail(e); return; }
    cy.posts.unshift(postOf(row)); go(ME(), 'photo', true); toast('올렸어요');
    if (draw) redraw(postOf(row), '');
  };
}

/* ---------- 홈피 관리 (우리 홈피) ---------- */
function editHome(h) {
  if (!ours(h)) return;
  const c = myCfg(h), inf = info(h), isB = h === BOMIN();
  let th = themeOf(h), cs = { skin: c.skin || '', point: c.point || '', cover: c.cover || '' }, sx = inf.sex, newAvatar = null;
  const w = document.createElement('div'); w.className = 'igpe'; paint(w, h);
  w.innerHTML = '<div class="igpet"><button type="button" class="icon-btn" data-x aria-label="닫기"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M15.4 4.6 8 12l7.4 7.4-1.4 1.4L5.2 12 14 3.2z"/></svg></button><b>홈피 관리</b><button type="button" class="igpeok" data-ok>완료</button></div>'
    + `<div class="igpeav"><button type="button" class="igpeavb">${avHTML(h)}<span>프사 바꾸기</span></button></div>`
    + `<label class="igpef"><span>이름</span><input id="igeName" maxlength="30" placeholder="${esc(isB ? state.config.character_name : state.config.user_name)}"></label>`
    + '<label class="igpef"><span>홈피 제목</span><input id="igeTitle" maxlength="40"></label>'
    + '<label class="igpef"><span>소개</span><textarea id="igeIntro" rows="3" maxlength="200"></textarea></label>'
    + `<div class="igpef"><span>성별</span><div class="cysx">${[['', '안 보이기'], ['m', '♂'], ['f', '♀']].map((o) => `<button type="button" data-sx="${o[0]}"${sx === o[0] ? ' class="on"' : ''}>${o[1]}</button>`).join('')}</div></div>`
    + `<label class="igpef"><span>스킨</span><select id="igeTh"><option value="app"${th === 'app' ? ' selected' : ''}>기본</option>${h === BOMIN() ? '' : `<option value="goth"${th === 'goth' ? ' selected' : ''}>채미소</option>`}<option value="kitsch"${th === 'kitsch' ? ' selected' : ''}>모리걸</option><option value="navy"${th === 'navy' ? ' selected' : ''}>네이비</option></select></label>`
    + `<div class="igpef"><span>테마</span><div class="cypre">${CYPRE.map((p, i) => `<button type="button" data-pre="${i}"${(cs.skin === p[1] && cs.point === p[2] && (!p[4] || p[4] === th)) ? ' class="on"' : ''}><i style="background:${p[5] || p[1] || 'var(--bg)'}"><em style="background:${p[6] || p[2] || 'var(--acc)'}"></em></i>${p[0]}</button>`).join('')}</div></div>`
    + '<div class="igpef"><span>홈피 색</span><div class="cycol"><label>바탕 <input type="color" id="igeSkin"></label><label>포인트 <input type="color" id="igePoint"></label><label>수첩 <input type="color" id="igeCover"></label><button type="button" data-colreset>기본</button></div></div>'
    + (isB ? '<label class="igpef"><span>미니미 대사</span><textarea id="igeLines" rows="3" maxlength="400" placeholder="한 줄에 하나씩 (비우면 요즘 한 말)"></textarea></label>' : '')
    + '<label class="igpef"><span>생일</span><input id="igeBirth" maxlength="12" placeholder="1981.12.25"></label>'
    + '<label class="igpef"><span>일촌명</span><input id="igeNick" maxlength="12"></label>'
    + '<label class="igpef"><span>홈피 주소</span><input id="igeAddr" maxlength="30" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="영문 소문자"></label>'
    + '<p class="hint small igpehint">홈피 주소를 체리톡에서 치면 이 홈피로 일촌 신청이 와요.</p>';
  document.body.appendChild(w);
  const v = (id) => $q('#' + id, w);
  v('igeName').value = c.name || ''; v('igeTitle').value = c.title || ''; v('igeIntro').value = c.intro || '';
  v('igeBirth').value = c.birth || ''; v('igeNick').value = c.nick || ''; v('igeAddr').value = c.addr || (isB ? 'bomin' : '');
  if (isB) v('igeLines').value = c.lines || '';
  v('igeSkin').value = cs.skin || '#95bbea'; v('igePoint').value = cs.point || '#930501'; v('igeCover').value = cs.cover || '#e6e6e6';
  v('igeSkin').oninput = function () { cs.skin = this.value; }; v('igePoint').oninput = function () { cs.point = this.value; }; v('igeCover').oninput = function () { cs.cover = this.value; };
  v('igeTh').onchange = function () { th = this.value; };
  $q('.cypre', w).onclick = (e) => {
    const b = e.target.closest('[data-pre]'); if (!b) return; const p = CYPRE[+b.dataset.pre];
    cs = { skin: p[1], point: p[2], cover: p[3] || '' };
    if (p[4]) { /* 색만 원래대로, 스킨은 그대로 */ }
    v('igeSkin').value = p[1] || '#95bbea'; v('igePoint').value = p[2] || '#930501'; v('igeCover').value = p[3] || '#e6e6e6';
    w.querySelectorAll('[data-pre]').forEach((x) => x.classList.toggle('on', x === b));
  };
  $q('[data-colreset]', w).onclick = () => { cs = { skin: '', point: '', cover: '' }; toast('기본 색으로 돌려요'); };
  $q('.cysx', w).onclick = (e) => { const b = e.target.closest('[data-sx]'); if (!b) return; sx = b.dataset.sx; w.querySelectorAll('[data-sx]').forEach((x) => x.classList.toggle('on', x === b)); };
  $q('.igpeavb', w).onclick = () => {
    const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*';
    fi.onchange = async () => { const f = fi.files[0]; if (!f) return; try { newAvatar = await resizeImage(f); const a = $q('.igpeav .av', w); a.style.backgroundImage = `url('${newAvatar}')`; a.textContent = ''; } catch (e) { fail(e); } };
    fi.click();
  };
  $q('[data-x]', w).onclick = () => w.remove();
  $q('[data-ok]', w).onclick = async () => {
    const addr = v('igeAddr').value.trim().toLowerCase().replace(/^@/, '');
    if (addr && !/^[a-z0-9]+$/.test(addr)) { toast('홈피 주소는 영문 소문자와 숫자로만 써 주세요'); return; }
    const patch = { name: v('igeName').value.trim(), title: v('igeTitle').value.trim(), intro: v('igeIntro').value.trim(), sex: sx || '-', birth: v('igeBirth').value.trim(), nick: v('igeNick').value.trim(), addr, theme: th, skin: cs.skin, point: cs.point, cover: cs.cover };
    if (isB) patch.lines = v('igeLines').value.trim();
    $q('[data-ok]', w).disabled = true;
    try {
      if (newAvatar) {
        let url = '';
        try { url = await upload(`${APP()}_${hkey(h)}_avatar_${Date.now()}.jpg`, dataURLBlob(newAvatar)); } catch (e) { toast('홈피 프사는 앱에만 바뀌어요. ' + e.message, 5000); }
        if (isB) {
          state.config = await updateFile(CONFIG_PATH, DEFAULT_CONFIG, (cc) => { const m = mergeConfig(cc); m.avatar = newAvatar; if (url) m.hompy.avatar_url = url; return m; }, '프사');
          renderHeader();
        } else { patch.avatar_data = newAvatar; if (url) patch.avatar_url = url; }
      }
      await saveHomeCfg(h, patch);
      await syncHome(h);
      w.remove(); render(); toast('저장했어요');
    } catch (e) { $q('[data-ok]', w).disabled = false; fail(e); }
  };
}

/* ---------- 일촌 ---------- */
function friendsList() {
  const ppl = people().filter((p) => p !== S.who);
  sheet(`일촌 ${ppl.length}`, ppl.map((p) => ({ label: nm(p) + (info(p).nick ? ` (${info(p).nick})` : ''), fn: () => go(p, 'home') })).concat([{ label: '일촌 관리', fn: friendsPage }]));
}
function friendsPage() {
  const F = cy.friends.filter((f) => ours(f.from_home) || ours(f.to_home));
  const pairOurs = (f) => ours(f.from_home) && ours(f.to_home);
  const other = (f) => (ours(f.from_home) ? { h: f.to_home, n: f.to_name, k: f.to_nick, mine: f.from_home } : { h: f.from_home, n: f.from_name, k: f.from_nick, mine: f.to_home });
  const inq = F.filter((f) => f.status === 'wait' && ours(f.to_home) && !pairOurs(f));
  const oldq = cy.friends.filter((f) => f.status === 'wait' && oldOurs(f.to_home) && !ours(f.from_home));
  // 우리 이름(차나희·류보민) 앞으로 왔는데 주소가 우리 것이 아닌 신청: 예전에 다른 앱 이름으로 올라간 우리 홈피 앞으로 온 것
  const ourNames = [nm(ME()), nm(BOMIN())];
  // 우리 이름에 :me/:bomin 이고 체리톡 것이 아닌 홈피 = 예전 앱 이름으로 올라간 우리 홈피
  const looksOurs = (h) => /:(me|bomin)$/.test(h) && appOf(h) !== 'cherrytalk' && ourNames.includes((cy.homes[h] || {}).name)
    && Object.keys(cy.homes).some((x) => x !== h && appOf(x) === appOf(h) && ourNames.includes(cy.homes[x].name));
  const strayq = cy.friends.filter((f) => f.status === 'wait' && !ours(f.to_home) && !oldOurs(f.to_home) && !ours(f.from_home)
    && appOf(f.to_home) !== appOf(f.from_home) && /:(me|bomin)$/.test(f.to_home) && ourNames.includes(f.to_name || (cy.homes[f.to_home] || {}).name));
  const autoOk = cy.friends.filter((f) => f.status === 'ok' && f.to_home === BOMIN() && !ours(f.from_home));
  const outq = F.filter((f) => f.status === 'wait' && ours(f.from_home) && !pairOurs(f));
  const ok = F.filter((f) => f.status === 'ok' && !pairOurs(f));
  const rel = (mine, h) => F.some((f) => (f.from_home === mine && f.to_home === h) || (f.to_home === mine && f.from_home === h));
  const cand = Object.keys(cy.homes).filter((h) => !ours(h) && !oldOurs(h) && (!rel(ME(), h) || !rel(BOMIN(), h)));
  const row = (h, name, sub, btns) => `<div class="frr">${avHTML(h)}<div class="frn"><b>${esc(name)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>${btns}</div>`;
  const whose = (mine) => (mine === BOMIN() ? '보민' : '나희');
  const panel = document.createElement('div'); panel.className = 'modal-panel frpanel';
  panel.innerHTML = '<div class="sheet-title">일촌 관리</div><div class="frp">'
    + '<form class="fradd"><input placeholder="홈피 주소로 일촌신청" autocapitalize="off" autocorrect="off" spellcheck="false"><button type="submit">신청</button></form>'
    + (cy.errs.friends ? `<p class="cyerr">${esc(cy.errs.friends)}</p>` : '')
    + `<p class="frid">우리 홈피 아이디 · 나희 <b>${esc(ME())}</b> · 보민 <b>${esc(BOMIN())}</b></p>`
    + (!cy.errs.friends && !Object.keys(cy.homes).some((h) => !ours(h) && !oldOurs(h)) ? `<p class="cyerr">같은 공간에 다른 홈피가 하나도 안 보여요. 체리톡 신청도 이 공간에 없다는 뜻이에요. 설정 → 미니홈피의 공유 암호(지금 ${SPACE().length}글자)가 체리톡 주인 암호와 대소문자까지 똑같은지 확인해 주세요.</p>` : '')
    + (strayq.length ? '<h4>우리 이름으로 온 다른 주소 신청</h4>' + strayq.map((f) => row(f.from_home, f.from_name || nm(f.from_home), `${f.to_home} 앞으로 왔어요 (지금 우리 주소와 달라요)`, `<button type="button" class="pri" data-fradopt="${esc(f.id)}">이 주소로 바꾸기</button>`)).join('') : '')
    + (autoOk.length ? `<p class="frid">보민 홈피로 온 신청은 자동으로 받아서 바로 '일촌'에 있어요 (${autoOk.map((f) => esc(f.from_name || nm(f.from_home))).join(', ')})</p>` : '')
    + (oldq.length ? '<h4>예전 주소로 온 신청</h4>' + oldq.map((f) => row(f.from_home, f.from_name || nm(f.from_home), `${esc(f.to_home)} 앞으로 왔어요 · 지금 주소로 다시 신청해 달라고 해 주세요`, `<button type="button" data-frold="${esc(f.id)}">지우기</button>`)).join('') : '')
    + (inq.length ? '<h4>받은 신청</h4>' + inq.map((f) => row(f.from_home, f.from_name || nm(f.from_home), `${whose(f.to_home)}에게${f.from_nick ? ' · 일촌명 ' + f.from_nick : ''}${f.msg ? ' · ' + f.msg : ''}`, `<button type="button" class="pri" data-frok="${esc(f.id)}">수락</button><button type="button" data-frdel="${esc(f.id)}">거절</button>`)).join('') : '')
    + (outq.length ? '<h4>보낸 신청</h4>' + outq.map((f) => row(f.to_home, f.to_name || nm(f.to_home), `${whose(f.from_home)}가 · 기다리는 중`, `<button type="button" data-frdel="${esc(f.id)}">취소</button>`)).join('') : '')
    + '<h4>일촌</h4>' + (ok.length ? ok.map((f) => { const o = other(f); return row(o.h, o.n || nm(o.h), `${whose(o.mine)}의 일촌${o.k ? ' · ' + o.k : ''}`, `<button type="button" data-frgo="${esc(o.h)}">홈피</button><button type="button" data-frdel="${esc(f.id)}">끊기</button>`); }).join('') : '<div class="cye">아직 일촌이 없어요</div>')
    + (cand.length ? '<h4>같은 공간의 홈피</h4>' + cand.map((h) => { const r = cy.homes[h], mine = looksOurs(h);
      return row(h, r.name || h, (r.addr ? '@' + r.addr + ' · ' : '') + appOf(h) + (mine ? ' · 예전 우리 홈피 같아요' : ''),
        (mine ? `<button type="button" data-fradoptapp="${esc(appOf(h))}">이 아이디로 고정</button>` : '') + `<button type="button" class="pri" data-frreq="${esc(h)}">일촌신청</button>`); }).join('') : '')
    + '</div><div class="row end"><button type="button" class="btn ghost small" data-x>닫기</button></div>';
  openOverlay(panel);
  $q('[data-x]', panel).onclick = closeOverlay;
  $q('.fradd', panel).onsubmit = (e) => {
    e.preventDefault();
    const v = $q('.fradd input', panel).value.trim().replace(/^@/, '').toLowerCase(); if (!v) return;
    const others = Object.keys(cy.homes).filter((h) => !ours(h) && !oldOurs(h));
    const hit = others.find((h) => { const r = cy.homes[h], id = h.toLowerCase(); return (r.addr || '').toLowerCase() === v || id === v || id.split(':')[1] === v || (r.name || '').toLowerCase() === v; });
    if (!hit) { toast(others.length ? `그 주소의 홈피를 못 찾았어요 (같은 공간 홈피 ${others.length}개). 아래 '같은 공간의 홈피'에서 골라도 돼요.` : '같은 공간에 다른 홈피가 하나도 없어요. 공유 암호가 체리톡과 같은지 확인해 주세요.', 4500); return; }
    request(hit);
  };
  panel.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    try {
      if (b.dataset.frok) { const f = cy.friends.find((x) => x.id === b.dataset.frok); const nick = await promptModal('일촌명 정하기', info(f.to_home).nick || '', { rows: 1, okLabel: '수락', hint: `${f.from_name || nm(f.from_home)}님에게 보일 일촌명` }); if (nick == null) return; await acceptFriend(f, { status: 'ok', to_nick: nick.trim().slice(0, 12), to_name: nm(f.to_home) }); toast('일촌이 됐어요'); }
      else if (b.dataset.frdel) { if (!confirm('정말 할까요?')) return; await sb(`ig_friends?id=eq.${enc(b.dataset.frdel)}`, { method: 'DELETE', prefer: 'return=minimal' }); }
      else if (b.dataset.fradopt) {
        const f = cy.friends.find((x) => x.id === b.dataset.fradopt), na = appOf(f.to_home);
        if (!confirm(`우리 홈피 주소를 ${na}:me / ${na}:bomin 으로 바꿀까요?\n체리톡에 보이는 그 홈피가 우리 홈피가 되고, 이 신청을 받을 수 있어요.`)) return;
        await adoptAppName(na); closeOverlay(); await load(); render(); friendsPage(); toast('주소를 바꿨어요. 받은 신청에서 수락하면 돼요.'); return;
      }
      else if (b.dataset.fradoptapp) {
        const na = b.dataset.fradoptapp;
        if (!confirm(`우리 홈피 아이디를 ${na}:me / ${na}:bomin 으로 고정할까요?\n지금 아이디(${APP()})로 올라간 홈피는 지우고, 앞으로 계속 ${na}를 써요.`)) return;
        await adoptAppName(na); closeOverlay(); await load(); render(); friendsPage(); toast(`아이디를 ${na}로 고정했어요.`); return;
      }
      else if (b.dataset.frold) { const f = cy.friends.find((x) => x.id === b.dataset.frold); if (!confirm('이 신청을 지울까요?')) return; await sb(`ig_friends?id=eq.${enc(f.id)}`, { method: 'DELETE', prefer: 'return=minimal', app: f.to_app || appOf(f.to_home) }); }
      else if (b.dataset.frgo) { closeOverlay(); go(b.dataset.frgo, 'home'); return; }
      else if (b.dataset.frreq) { request(b.dataset.frreq); return; }
      else return;
      await load(); closeOverlay(); render(); friendsPage();
    } catch (er) { fail(er); }
  };
  function request(target) {
    const r = cy.homes[target] || {};
    const can = [ME(), BOMIN()].filter((m) => !rel(m, target));
    if (!can.length) { toast('이미 일촌이거나 신청한 홈피예요'); return; }
    const send = async (from) => {
      const back = F.find((f) => f.from_home === target && f.to_home === from && f.status === 'wait');
      try {
        if (back) { await acceptFriend(back, { status: 'ok', to_nick: info(from).nick, to_name: nm(from) }); toast('상대가 먼저 신청해서 수락했어요'); }
        else {
          const nick = await promptModal(`${r.name || target}님에게 일촌신청`, info(from).nick || '', { rows: 1, okLabel: '신청', hint: `${whose(from)} 쪽 일촌명` });
          if (nick == null) return;
          await sb('ig_friends', { method: 'POST', prefer: 'return=minimal', body: { id: `${APP()}_f${uid()}`, space: SPACE(), from_home: from, from_app: APP(), from_name: nm(from), from_nick: nick.trim().slice(0, 12), to_home: target, to_app: appOf(target), to_name: r.name || '', msg: '', status: 'wait', at: now() } });
          toast(appOf(target) === 'cherrytalk' && target !== 'cherrytalk:me' ? '일촌신청을 보냈어요. 체리톡이 곧 받아 줄 거예요.' : '일촌신청을 보냈어요');
        }
        await load(); render(); friendsPage();
      } catch (er) { fail(er); }
    };
    closeOverlay();
    if (can.length === 1) send(can[0]);
    else sheet(`${r.name || target}님에게 누가 신청할까요?`, can.map((m) => ({ label: whose(m) + ' 홈피로', fn: () => send(m) })));
  }
}

/* ---------- 열기 ---------- */
async function open() {
  show('hompy');
  if (!S.who) S.who = ME();
  render();
  if (!ready()) return;
  try { await load(); } catch (e) { fail(e); }
  render();
}
async function reload() { try { await load(); } catch (e) { fail(e); } render(); }

let bound = false;
function bind() {
  if (bound || !host()) return;
  bound = true;
  const b = host();
  b.addEventListener('click', onClick);
  b.addEventListener('submit', onSubmit);
}
document.addEventListener('DOMContentLoaded', bind);
if (document.readyState !== 'loading') bind();

window.Cy = { toChat: () => show('chat'), friends: () => friendsPage(), dropOldHomes, open, reload, back, syncAll, render, setBominAvatar };
})();
