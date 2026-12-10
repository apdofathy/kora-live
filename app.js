'use strict';

/* ================= إعدادات ================= */
const API = 'https://webws.365scores.com/web';
const QS = 'appTypeId=5&langId=1&timezoneName=Africa%2FCairo&userCountryId=63';
const TZ = 'Africa/Cairo';
const DAY_TTL = 150000;   // كاش قائمة اليوم: دقيقتين ونصف
const GAME_TTL = 12000;   // كاش تفاصيل الماتش: 12 ثانية
const LIST_EVERY = 120000; // تحديث القائمة كل دقيقتين
const LIVE_EVERY = 45000;  // تحديث الماتش اللايف كل 45 ثانية

const LEAGUES = {
  552:  { ar: 'الدوري المصري الممتاز' },
  624:  { ar: 'دوري أبطال أفريقيا' },
  627:  { ar: 'كأس الكونفدرالية' },
  553:  { ar: 'كأس مصر' },
  7808: { ar: 'كأس الرابطة المصرية' },
  572:  { ar: 'دوري أبطال أوروبا' },
  573:  { ar: 'الدوري الأوروبي' },
  7:    { ar: 'الدوري الإنجليزي' },
  11:   { ar: 'الدوري الإسباني' },
  17:   { ar: 'الدوري الإيطالي' },
  25:   { ar: 'الدوري الألماني' },
  35:   { ar: 'الدوري الفرنسي' },
  649:  { ar: 'الدوري السعودي' }
};
const ORDER = Object.keys(LEAGUES).map(Number);

const TEAM_AR_ID = {
  22143:'بيراميدز', 8201:'الزمالك', 8200:'الأهلي', 50882:'سيراميكا كليوباترا',
  8312:'الاتحاد السكندري', 8310:'المقاولون العرب', 50527:'البنك الأهلي',
  50877:'مودرن سبورت', 29732:'زد', 8303:'المصري', 8309:'سموحة', 8300:'إنبي',
  8610:'غزل المحلة', 8306:'طلائع الجيش', 8311:'وادي دجلة', 12252:'القناة',
  8302:'بتروجت', 12254:'بترول أسيوط', 19480:'أبوقير للأسمدة', 8308:'الجونة'
};
const TEAM_AR_NAME = {
  'al ahly sc':'الأهلي','zamalek sc':'الزمالك','pyramids':'بيراميدز',
  'real madrid':'ريال مدريد','barcelona':'برشلونة','atletico madrid':'أتلتيكو مدريد',
  'sevilla':'إشبيلية','real betis':'ريال بيتيس','real sociedad':'ريال سوسييداد',
  'manchester city':'مانشستر سيتي','manchester united':'مانشستر يونايتد',
  'liverpool':'ليفربول','arsenal':'آرسنال','chelsea':'تشيلسي','tottenham':'توتنهام',
  'newcastle':'نيوكاسل','aston villa':'أستون فيلا','west ham':'وست هام','everton':'إيفرتون',
  'bayern munich':'بايرن ميونخ','borussia dortmund':'دورتموند','bayer leverkusen':'باير ليفركوزن',
  'rb leipzig':'لايبزيغ','eintracht frankfurt':'آينتراخت فرانكفورت','stuttgart':'شتوتغارت',
  'juventus':'يوفنتوس','inter':'إنتر ميلان','ac milan':'ميلان','napoli':'نابولي',
  'roma':'روما','lazio':'لاتسيو','atalanta':'أتالانتا','fiorentina':'فيورنتينا',
  'psg':'باريس سان جيرمان','paris saint germain':'باريس سان جيرمان','marseille':'مارسيليا',
  'monaco':'موناكو','lyon':'ليون','lille':'ليل',
  'al hilal':'الهلال','al nassr':'النصر','al ittihad':'الاتحاد','al ahli':'الأهلي السعودي',
  'benfica':'بنفيكا','porto':'بورتو','sporting cp':'سبورتنغ لشبونة','ajax':'أياكس',
  'psv':'آيندهوفن','galatasaray':'غلطة سراي','fenerbahce':'فنربخشة'
};

/* ================= حالة ================= */
const state = {
  view: 'list', date: null, games: [], comps: {},
  gameId: null, live: false, showAll: false,
  lastList: 0, lastGame: 0, loading: false
};

/* ================= أدوات ================= */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lri = (s) => '\u2066' + s + '\u2069';

function cairoToday() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(new Date());
  const o = {}; parts.forEach(p => o[p.type] = p.value);
  return new Date(Date.UTC(+o.year, +o.month - 1, +o.day));
}
function addDays(d, n) { return new Date(d.getTime() + n * 86400000); }
function ddmm(d) {
  const dd = String(d.getUTCDate()).padStart(2,'0');
  const mm = String(d.getUTCMonth()+1).padStart(2,'0');
  return dd + '/' + mm + '/' + d.getUTCFullYear();
}
function dayLabel(d, idx) {
  const wd = new Intl.DateTimeFormat('ar-EG', { weekday:'short', timeZone:'UTC' }).format(d);
  const dm = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day:'numeric', month:'short', timeZone:'UTC' }).format(d);
  const name = idx === 0 ? 'اليوم' : idx === -1 ? 'أمس' : idx === 1 ? 'غداً' : wd;
  return { name, dm };
}
function timeStr(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour:'2-digit', minute:'2-digit', timeZone: TZ, hour12:true }).format(new Date(iso));
  } catch (e) { return ''; }
}
function teamName(c) {
  if (!c) return '';
  return TEAM_AR_ID[c.id] || TEAM_AR_NAME[String(c.name||'').toLowerCase()] || c.name || '';
}
function badge(c) {
  if (!c || !c.id) return '';
  const v = c.imageVersion || 1;
  return 'https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco/v' + v + '/Competitors/' + c.id + '.png';
}
function compName(id, fallback) {
  if (LEAGUES[id]) return LEAGUES[id].ar;
  const f = String(fallback || '').split(', ').pop();
  return f || 'مباراة';
}
const STATUS_AR = {
  'scheduled':'لم تبدأ','1st half':'الشوط الأول','2nd half':'الشوط الثاني','halftime':'بين الشوطين',
  'ended':'انتهت','just ended':'انتهت','final result only':'النتيجة النهائية','after penalties':'انتهت بالترجيح',
  'postponed':'مؤجلة','cancelled':'ملغاة','penalties':'ركلات الترجيح','extra time':'وقت إضافي',
  'break':'استراحة','delay':'تأجيل','abandoned':'ألغيت','interrupted':'متوقفة','suspended':'موقوفة',
  'not started':'لم تبدأ','delayed':'متأخرة'
};
function statusInfo(g) {
  const raw = String(g.statusText || '').trim();
  const low = raw.toLowerCase();
  if (g.statusGroup === 3) {
    const m = raw.match(/(\d{1,3}(?:\+\d{1,2})?)\s*'/);
    const half = low.indexOf('halftime') >= 0 ? 'بين الشوطين'
      : low.indexOf('2nd') >= 0 ? 'الشوط الثاني'
      : low.indexOf('1st') >= 0 ? 'الشوط الأول'
      : low.indexOf('extra') >= 0 ? 'وقت إضافي' : 'مباشر';
    return { live: true, text: m ? half + ' · د ' + m[1] : (half === 'مباشر' ? 'مباشر' : half) };
  }
  if (low.indexOf('postpon') >= 0) return { text: 'مؤجلة' };
  if (low.indexOf('cancel') >= 0) return { text: 'ملغاة' };
  if (low.indexOf('penalt') >= 0) return { text: 'انتهت بالترجيح' };
  if (g.statusGroup === 4) return { text: 'انتهت' };
  return { text: timeStr(g.startTime || g.start), pre: true };
}

/* ================= شبكة ================= */
async function getJSON(url, ttl) {
  const key = 'kora:v1:' + url;
  if (ttl) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && o.t && Date.now() - o.t < ttl) return o.v;
      }
    } catch (e) {}
  }
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 9000);
  let res, json;
  try {
    res = await fetch(url, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
  } finally { clearTimeout(to); }
  if (!res.ok) throw new Error('HTTP ' + res.status);
  json = await res.json();
  if (ttl) { try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: json })); } catch (e) {} }
  return json;
}

/* ================= القائمة ================= */
async function loadDay(dateStr, quiet) {
  if (state.loading) return;
  state.loading = true;
  if (!quiet) $('listStatus').textContent = 'بيحمّل مباريات اليوم…';
  try {
    const url = API + '/games/?' + QS + '&sports=1&startDate=' + dateStr + '&endDate=' + dateStr;
    const data = await getJSON(url, DAY_TTL);
    state.comps = {};
    (data.competitions || []).forEach(c => state.comps[c.id] = c.name);
    state.games = (data.games || []).map(g => ({
      id: g.id, compId: g.competitionId, start: g.startTime,
      statusGroup: g.statusGroup, statusText: g.statusText,
      home: { id: g.homeCompetitor.id, name: teamName(g.homeCompetitor), img: badge(g.homeCompetitor), score: g.homeCompetitor.score, red: g.homeCompetitor.redCards },
      away: { id: g.awayCompetitor.id, name: teamName(g.awayCompetitor), img: badge(g.awayCompetitor), score: g.awayCompetitor.score, red: g.awayCompetitor.redCards }
    }));
    state.lastList = Date.now();
    renderList();
  } catch (e) {
    $('listStatus').textContent = 'مش قادر أوصل للبيانات دلوقتي (' + e.message + '). جرّب زر التحديث.';
  } finally {
    state.loading = false;
  }
}

function renderList() {
  const wrap = $('leagues');
  const games = state.showAll ? state.games : state.games.filter(g => LEAGUES[g.compId]);
  if (!games.length) {
    wrap.innerHTML = '';
    $('listStatus').textContent = state.showAll ? 'مفيش مباريات في اليوم ده.' : 'مفيش مباريات في المسابقات المتابَعة النهاردة. جرّب «عرض كل المسابقات».';
    return;
  }
  $('listStatus').textContent = '';
  const groups = {};
  games.forEach(g => { (groups[g.compId] = groups[g.compId] || []).push(g); });
  const ids = Object.keys(groups).map(Number).sort((a, b) => {
    const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  let html = '';
  for (const id of ids) {
    const list = groups[id].slice().sort((a, b) => {
      const la = a.statusGroup === 3 ? 0 : a.statusGroup === 2 ? 1 : 2;
      const lb = b.statusGroup === 3 ? 0 : b.statusGroup === 2 ? 1 : 2;
      if (la !== lb) return la - lb;
      return new Date(a.start) - new Date(b.start);
    });
    html += '<section class="league"><h2>' + esc(compName(id, state.comps[id])) +
      ' <span class="cnt">' + list.length + ' مباراة</span></h2><div class="matches">';
    for (const g of list) {
      const st = statusInfo(g);
      const live = !!st.live;
      const started = g.statusGroup === 3 || g.statusGroup === 4;
      const sc = started
        ? lri(Math.max(0, +g.home.score || 0) + ' - ' + Math.max(0, +g.away.score || 0))
        : '';
      html += '<button class="match' + (live ? ' live' : '') + '" data-id="' + g.id + '">' +
        '<span class="team"><img class="badge" loading="lazy" alt="" src="' + g.home.img + '"><span class="nm">' + esc(g.home.name) + '</span></span>' +
        '<span class="mid">' +
          (started ? '<span class="score">' + sc + '</span>' : '<span class="score dim">' + esc(st.text) + '</span>') +
          '<span class="st' + (live ? ' live' : '') + '">' + (live ? '<i class="dot"></i>' : '') + esc(live ? st.text : (started ? st.text : '')) + '</span>' +
        '</span>' +
        '<span class="team away"><img class="badge" loading="lazy" alt="" src="' + g.away.img + '"><span class="nm">' + esc(g.away.name) + '</span></span>' +
        '</button>';
    }
    html += '</div></section>';
  }
  wrap.innerHTML = html;
  wrap.querySelectorAll('.match').forEach(b => b.addEventListener('click', () => openMatch(+b.dataset.id)));
}

/* ================= الماتش ================= */
const ICON = {
  goal: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#eef4ff"/><path d="M12 7.6l3.3 2.4-1.2 3.9H9.9L8.7 10z" fill="#0b1220"/><path d="M12 3.2v4.4M4.2 9.4l4.5 0.6M19.8 9.4l-4.5 0.6M7 19.6l2.9-5.7M17 19.6l-2.9-5.7" stroke="#0b1220" stroke-width="1.3" fill="none"/></svg>',
  yellow: '<span class="card y"></span>',
  red: '<span class="card r"></span>',
  sub: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 6l-3.2 3.2L8 12.4" stroke="#5aa9ff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 9.2h9.4" stroke="#5aa9ff" stroke-width="2" stroke-linecap="round"/><path d="M16 18l3.2-3.2L16 11.6" stroke="#19c37d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.2 14.8H9.8" stroke="#19c37d" stroke-width="2" stroke-linecap="round"/></svg>'
};

const POOL = {
  goal: [
    'هدف! {p} يسجل لـ{t} في الدقيقة {m}.',
    '{p} يهز الشباك بهدف لـ{t} (د {m}).',
    'جول لـ{t}! {p} يتابع الكرة ويودعها الشباك في الدقيقة {m}.'
  ],
  penalty: [
    'هدف من ركلة جزاء! {p} ينفذها بثقة لـ{t} في الدقيقة {m}.',
    'ركلة جزاء تُحتسب لـ{t} و{p} ما يخطئش (د {m}).'
  ],
  own: [
    'هدف عكسي! {p} يخطئ في مرماه و{t} تستفيد (د {m}).'
  ],
  yellow: [
    'كارت أصفر لـ{p} من {t} في الدقيقة {m}.',
    'إنذار لـ{p} ({t}) بعد تدخل متأخر — د {m}.',
    '{p} يدخل أجندة الحكم: كارت أصفر في الدقيقة {m}.'
  ],
  red: [
    'كارت أحمر! {p} يخرج من الملعب و{t} تكمل بعشرة لاعبين (د {m}).',
    'طرد لـ{p} من {t} في الدقيقة {m}.',
    '{p} يطير بالكارت الأحمر — {t} في موقف صعب (د {m}).'
  ],
  sub: [
    'تبديل في صفوف {t} بالدقيقة {m}.',
    'تغيير لـ{t} في الدقيقة {m} لتنشيط الخط.',
    '{t} بتدخل جديد: تبديل في الدقيقة {m}.'
  ]
};
function pick(arr, n) { return arr[Math.abs(n || 0) % arr.length]; }
function fill(tpl, o) {
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : ''));
}
function minNum(m) { return String(m || '').replace(/[^\d+]/g, ''); }

function buildTimeline(g) {
  const members = {};
  (g.members || []).forEach(m => { members[m.id] = m.name; });
  const evs = (g.events || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const homeId = g.homeCompetitor.id;
  let hs = 0, as = 0;
  const out = [];
  for (const e of evs) {
    const isHome = e.competitorId === homeId;
    const team = isHome ? teamName(g.homeCompetitor) : teamName(g.awayCompetitor);
    const p1 = members[e.playerId] || '';
    const p2 = (e.extraPlayers && e.extraPlayers[0]) ? (members[e.extraPlayers[0]] || '') : '';
    const type = (e.eventType && e.eventType.name) || '';
    const sub = (e.eventType && e.eventType.subTypeName) || '';
    const min = e.gameTimeDisplay || (e.gameTime ? e.gameTime + "'" : '');
    const m = minNum(min);
    let item = null;
    if (type === 'Goal') {
      if (isHome) hs++; else as++;
      const pen = /penalty/i.test(sub), own = /own/i.test(sub);
      const sc = lri(hs + ' - ' + as);
      const tpl = pick(own ? POOL.own : pen ? POOL.penalty : POOL.goal, e.num);
      item = { cls:'goal', icon:ICON.goal, title: own ? 'هدف عكسي' : pen ? 'هدف من ركلة جزاء' : 'هدف',
        text: fill(tpl, { p: p1 || 'لاعب', t: team, m: m }) + '، النتيجة ' + sc,
        names: p1 ? (team + ' · ' + p1) : team };
    } else if (type === 'Yellow Card') {
      item = { cls:'yellow', icon:ICON.yellow, title:'كارت أصفر',
        text: fill(pick(POOL.yellow, e.num), { p: p1 || 'لاعب', t: team, m: m }),
        names: p1 ? (team + ' · ' + p1) : team };
    } else if (type === 'Red Card') {
      item = { cls:'red', icon:ICON.red, title:'كارت أحمر',
        text: fill(pick(POOL.red, e.num), { p: p1 || 'لاعب', t: team, m: m }),
        names: p1 ? (team + ' · ' + p1) : team };
    } else if (type === 'Substitution') {
      item = { cls:'sub', icon:ICON.sub, title:'تبديل',
        text: fill(pick(POOL.sub, e.num), { t: team, m: m }),
        names: (p1 || p2) ? (team + ' · ' + [p1, p2].filter(Boolean).join(' / ')) : team };
    }
    if (item) { item.min = min || (m ? m + "'" : ''); out.push(item); }
  }
  return out.reverse();
}

async function openMatch(id) {
  if (location.hash !== '#g=' + id) { try { history.replaceState(null, '', '#g=' + id); } catch (e) {} }
  state.view = 'match';
  state.gameId = id;
  $('listView').hidden = true;
  $('matchView').hidden = false;
  $('days').style.display = 'none';
  $('matchHead').innerHTML = '<div class="empty">بيحمّل الماتش…</div>';
  $('timeline').innerHTML = '';
  window.scrollTo(0, 0);
  await loadGame(id);
}

function closeMatch() {
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  state.view = 'list';
  state.gameId = null;
  $('matchView').hidden = true;
  $('listView').hidden = false;
  $('days').style.display = '';
  window.scrollTo(0, 0);
}

async function loadGame(id, quiet) {
  try {
    const data = await getJSON(API + '/game/?gameId=' + id + '&' + QS, quiet ? 0 : GAME_TTL);
    const g = data.game;
    if (!g) throw new Error('لا توجد بيانات');
    state.live = g.statusGroup === 3;
    state.lastGame = Date.now();
    renderMatch(g);
  } catch (e) {
    if (!quiet) $('matchHead').innerHTML = '<div class="empty">مش قادر أجيب الماتش (' + esc(e.message) + ')</div>';
  }
}

function renderMatch(g) {
  const st = statusInfo(g);
  const home = g.homeCompetitor, away = g.awayCompetitor;
  const started = g.statusGroup === 3 || g.statusGroup === 4;
  const scoreTxt = started ? lri(Math.max(0, +home.score || 0) + ' - ' + Math.max(0, +away.score || 0)) : esc(timeStr(g.startTime));
  const comp = compName(g.competitionId, g.competitionDisplayName);
  const round = g.roundNum ? (/^round$/i.test(g.roundName || '') ? 'الجولة ' + g.roundNum : (g.roundName || '') + ' ' + g.roundNum) : '';
  const venue = g.venue && g.venue.name ? g.venue.name : '';
  $('matchHead').innerHTML =
    '<div class="mh-comp">' + esc(comp) + (round ? ' · ' + esc(round) : '') + '</div>' +
    '<div class="mh-row">' +
      '<div class="mh-team"><img alt="" src="' + badge(home) + '"><div class="nm">' + esc(teamName(home)) + '</div></div>' +
      '<div class="mh-mid"><div class="mh-score">' + scoreTxt + '</div>' +
        '<div class="mh-status' + (st.live ? ' live' : '') + '">' + (st.live ? '<i class="dot"></i> ' : '') + esc(st.text) + '</div></div>' +
      '<div class="mh-team"><img alt="" src="' + badge(away) + '"><div class="nm">' + esc(teamName(away)) + '</div></div>' +
    '</div>' +
    '<div class="mh-meta">' + (venue ? '<span>' + esc(venue) + '</span>' : '') +
      '<span>' + esc(timeStr(g.startTime)) + ' بتوقيت القاهرة</span>' +
      '<span>آخر تحديث ' + esc(timeStr(new Date().toISOString())) + '</span></div>';

  const items = buildTimeline(g);
  if (!items.length) {
    $('timeline').innerHTML = '<div class="empty">لسه مفيش أحداث في الماتش ده.</div>';
    return;
  }
  $('timeline').innerHTML = items.map(it =>
    '<div class="ev ' + it.cls + '">' +
      '<div class="ic">' + it.icon + '</div>' +
      '<div class="body"><div class="top"><span class="min">' + esc(it.min) + '</span>' +
        '<span class="ttl">' + esc(it.title) + '</span></div>' +
        '<div class="txt">' + esc(it.text) + '</div>' +
        '<div class="names">' + esc(it.names) + '</div></div>' +
    '</div>').join('');
}

/* ================= أيام + مؤقت ================= */
function buildDays() {
  const today = cairoToday();
  const nav = $('days');
  nav.innerHTML = '';
  for (let i = -1; i <= 3; i++) {
    const d = addDays(today, i);
    const lab = dayLabel(d, i);
    const b = document.createElement('button');
    b.className = 'day' + (i === 0 ? ' on' : '');
    b.innerHTML = '<b>' + esc(lab.name) + '</b><span>' + esc(lab.dm) + '</span>';
    b.dataset.date = ddmm(d);
    b.addEventListener('click', () => {
      nav.querySelectorAll('.day').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      state.date = b.dataset.date;
      if (state.view === 'match') closeMatch();
      loadDay(state.date);
    });
    nav.appendChild(b);
    if (i === 0) state.date = ddmm(d);
  }
}

function tick() {
  if (document.hidden) return;
  const now = Date.now();
  if (state.view === 'match' && state.live && now - state.lastGame > LIVE_EVERY) loadGame(state.gameId, true);
  else if (state.view === 'list' && now - state.lastList > LIST_EVERY) loadDay(state.date, true);
}

function boot() {
  window.onerror = (m) => { const b = $('errbar'); b.hidden = false; b.textContent = 'خطأ: ' + m; };
  window.addEventListener('unhandledrejection', (e) => { const b = $('errbar'); b.hidden = false; b.textContent = 'خطأ: ' + (e.reason && e.reason.message || e.reason); });
  try { state.showAll = localStorage.getItem('kora:showAll') === '1'; } catch (e) {}
  $('allToggle').textContent = state.showAll ? 'المسابقات المتابَعة فقط' : 'عرض كل المسابقات';
  $('allToggle').addEventListener('click', () => {
    state.showAll = !state.showAll;
    try { localStorage.setItem('kora:showAll', state.showAll ? '1' : '0'); } catch (e) {}
    $('allToggle').textContent = state.showAll ? 'المسابقات المتابَعة فقط' : 'عرض كل المسابقات';
    renderList();
  });
  $('back').addEventListener('click', closeMatch);
  $('refresh').addEventListener('click', () => {
    if (state.view === 'match') loadGame(state.gameId);
    else loadDay(state.date);
  });
  buildDays();
  const m = /#g=(\d+)/.exec(location.hash);
  if (m) openMatch(+m[1]);
  else loadDay(state.date);
  setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}
document.addEventListener('DOMContentLoaded', boot);
