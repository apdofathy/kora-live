'use strict';

/* ================= إعدادات ================= */
const API = 'https://webws.365scores.com/web';
const QS = 'appTypeId=5&langId=1&timezoneName=Africa%2FCairo&userCountryId=63';
const TZ = 'Africa/Cairo';
const DAY_TTL = 150000;     // كاش يوم: دقيقتين ونص
const GAME_TTL = 15000;     // كاش تفاصيل ماتش: ١٥ ثانية
const LIST_EVERY = 120000;  // تحديث القائمة
const LIVE_EVERY = 45000;   // تحديث الماتش المفتوح

const LEAGUES = {
  552:{ar:'الدوري المصري الممتاز'},
  624:{ar:'دوري أبطال أفريقيا'},
  627:{ar:'كأس الكونفدرالية'},
  553:{ar:'كأس مصر'},
  7808:{ar:'كأس الرابطة المصرية'},
  572:{ar:'دوري أبطال أوروبا'},
  573:{ar:'الدوري الأوروبي'},
  7:{ar:'الدوري الإنجليزي'},
  11:{ar:'الدوري الإسباني'},
  17:{ar:'الدوري الإيطالي'},
  25:{ar:'الدوري الألماني'},
  35:{ar:'الدوري الفرنسي'},
  649:{ar:'الدوري السعودي'}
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
/* أندية أوروبية وعالمية شائعة بالعربي */
Object.assign(TEAM_AR_NAME, {
  'olympiacos':'أولمبياكوس','nk celje':'تسيليه','az alkmaar':'أز ألكمار','sturm graz':'شتورم غراتس',
  'olympique de marseille':'مارسيليا','celta vigo':'سيلتا فيغو','rennes':'رين','dinamo zagreb':'دينامو زغرب',
  'jagiellonia':'ياجيلونيا','crystal palace':'كريستال بالاس','omonia nicosia':'أومونيا نيقوسيا','celtic':'سيلتيك',
  'rangers':'رينجرز','feyenoord':'فينورد','braga':'براغا','ferencvaros':'فيرينتسفاروش','ludogorets':'لودوغوريتس',
  'panathinaikos':'باناثينايكوس','paok':'باوك','aek athens':'أيك أثينا','young boys':'يونغ بويز','basel':'بازل',
  'copenhagen':'كوبنهاغن','midtjylland':'ميتيولاند','malmo':'مالمو','molde':'مولده','bodo/glimt':'بودو غليمت',
  'shakhtar donetsk':'شاختار دونيتسك','dynamo kyiv':'دينامو كييف','red star belgrade':'النجم الأحمر','partizan':'بارتيزان',
  'slavia prague':'سلافيا براغ','sparta prague':'سبارتا براغ','viktoria plzen':'فيكتوريا بلزن','rapid wien':'رابيد فيينا',
  'rb salzburg':'سالزبورغ','lech poznan':'لخ بوزنان','legia warsaw':'ليجيا وارسو','qarabag':'قره باغ',
  'maccabi tel aviv':'مكابي تل أبيب','maccabi haifa':'مكابي حيفا','hapoel beer sheva':'هبوعيل بئر السبع',
  'esperance':'الترجي','raja casablanca':'الرجاء','wydad casablanca':'الوداد','mamelodi sundowns':'صن داونز',
  'tp mazembe':'تي بي مازيمبي','simba':'سيمبا','young africans':'يانغ أفريكانز','asante kotoko':'أسانتي كوتوكو',
  'brighton':'برايتون','bournemouth':'بورنموث','brentford':'برينتفورد','fulham':'فولهام','wolves':'وولفرهامبتون',
  'nottingham forest':'نوتنغهام فورست','leeds':'ليدز','leicester':'ليستر','sunderland':'سندرلاند','burnley':'بيرنلي',
  'valencia':'فالنسيا','villarreal':'فياريال','athletic bilbao':'أتلتيك بيلباو','girona':'جيرونا','osasuna':'أوساسونا',
  'mallorca':'مايوركا','getafe':'خيتافي','espanyol':'إسبانيول','alaves':'ألافيس','rayo vallecano':'رايو فاييكانو',
  'elche':'إلتشي','levante':'ليفانتي','oviedo':'أوفييدو','bologna':'بولونيا','como':'كومو','torino':'تورينو',
  'genoa':'جنوى','udinese':'أودينيزي','cagliari':'كالياري','lecce':'ليتشي','hellas verona':'هيلاس فيرونا',
  'parma':'بارما','cremonese':'كريمونيزي','sassuolo':'ساسولو','pisa':'بيزا','mainz':'ماينز','werder bremen':'فيردر بريمن',
  'freiburg':'فرايبورغ','hoffenheim':'هوفنهايم','augsburg':'أوغسبورغ','wolfsburg':'فولفسبورغ','union berlin':'أونيون برلين',
  'borussia monchengladbach':'بوروسيا مونشنغلادباخ','koln':'كولن','hamburg':'هامبورغ','st pauli':'سانت باولي',
  'heidenheim':'هايدنهايم','nice':'نيس','lens':'لانس','toulouse':'تولوز','strasbourg':'ستراسبورغ','nantes':'نانت',
  'brest':'بريست','auxerre':'أوكسير','angers':'أنجيه','metz':'ميتز','lorient':'لوريان','twente':'تفينتي','utrecht':'أوتريخت',
  'vitoria guimaraes':'فيتوريا غيماريش','besiktas':'بشكتاش','trabzonspor':'طرابزون سبور','basaksehir':'باشاك شهير',
  'club brugge':'كلوب بروج','anderlecht':'أندرلخت','genk':'خينك','gent':'غينت','aberdeen':'أبردين','hearts':'هارتس',
  'hibernian':'هيبيرنيان','legia warszawa':'ليجيا وارسو','dinamo bucuresti':'دينامو بوخارست','steaua':'ستيوا',
  'cfr cluj':'سي إف آر كلوج','apoel':'أبويل','aek larnaca':'أيك لارنكا','pafos':'بافوس','astana':'أستانا',
  'kairat':'كايرات','pakhtakor':'باختاكور','al sadd':'السد','al duhail':'الدحيل','al ain':'العين','al shabab':'الشباب',
  'al ettifaq':'الاتفاق','al fateh':'الفتح','damac':'ضمك','al riyadh':'الرياض','al khaleej':'الخليج','al taawoun':'التعاون',
  'al feiha':'الفيحاء','al orobah':'العروبة','al najma':'النجمة','al kholood':'الخلود','neom':'نيوم','al qadsiah':'القادسية'
});

/* ================= حالة ================= */
let pendingOpen = (location.hash.match(/#g=(\d+)/) || [])[1] || null;

const state = {
  mode: 'day', date: null, games: [], comps: {},
  league: 'all', liveOnly: false, openId: null,
  details: {}, lastList: 0, lastGame: 0, loading: false, deferred: null
};

/* ================= أدوات ================= */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ARD = '٠١٢٣٤٥٦٧٨٩';
const ar = s => String(s == null ? '' : s).replace(/\d/g, d => ARD[+d]);

function cairoToday() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(new Date());
  const o = {}; p.forEach(x => o[x.type] = x.value);
  return new Date(Date.UTC(+o.year, +o.month - 1, +o.day));
}
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const ddmm = d => String(d.getUTCDate()).padStart(2,'0') + '/' + String(d.getUTCMonth()+1).padStart(2,'0') + '/' + d.getUTCFullYear();

function timeStr(iso) {
  if (!iso) return '';
  try { return new Intl.DateTimeFormat('ar-EG', { hour:'2-digit', minute:'2-digit', timeZone: TZ, hour12:true }).format(new Date(iso)); }
  catch (e) { return ''; }
}
function longDate(d) {
  return new Intl.DateTimeFormat('ar-EG', { weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'UTC' }).format(d);
}
function teamName(c) {
  if (!c) return '';
  return TEAM_AR_ID[c.id] || TEAM_AR_NAME[String(c.name||'').toLowerCase()] || arName(c.name) || '';
}
function badge(c) {
  if (!c || !c.id) return '';
  return 'https://imagecache.365scores.com/image/upload/f_png,w_80,h_80,c_limit,q_auto:eco/v' + (c.imageVersion||1) + '/Competitors/' + c.id + '.png';
}
const arName = (n) => (window.KoraNames ? window.KoraNames.nameToArabic(n || '') : (n || ''));
const arVenue = (n) => (window.KoraNames ? window.KoraNames.venueToArabic(n || '') : (n || ''));
const compName = (id, fb) => LEAGUES[id] ? LEAGUES[id].ar : (arName(String(fb||'').split(', ').pop()) || 'ماتش');

function statusOf(g) {
  const raw = String(g.statusText || '').trim();
  const low = raw.toLowerCase();
  if (g.statusGroup === 3) {
    const m = raw.match(/(\d{1,3}(?:\+\d{1,2})?)\s*'/);
    const half = low.indexOf('halftime') >= 0 ? 'بين الشوطين'
      : low.indexOf('2nd') >= 0 ? 'الشوط التاني'
      : low.indexOf('1st') >= 0 ? 'الشوط الأول'
      : low.indexOf('extra') >= 0 ? 'وقت إضافي' : '';
    return { live:true, text: m ? (half ? half + ' · د ' + ar(m[1]) : 'د ' + ar(m[1])) : (half || 'مباشر') };
  }
  if (low.indexOf('postpon') >= 0) return { text:'مؤجلة' };
  if (low.indexOf('cancel') >= 0) return { text:'ملغاة' };
  if (low.indexOf('penalt') >= 0) return { text:'انتهت بالترجيح' };
  if (g.statusGroup === 4) return { text:'انتهت' };
  return { text:'لسه مبدأش', pre:true };
}

/* ================= شبكة ================= */
async function getJSON(url, ttl) {
  const key = 'kora2:' + url;
  if (ttl) { try { const raw = localStorage.getItem(key); if (raw) { const o = JSON.parse(raw); if (o && o.t && Date.now() - o.t < ttl) return o.v; } } catch (e) {} }
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 10000);
  let res;
  try { res = await fetch(url, { signal: ctrl.signal, headers: { 'Accept':'application/json' } }); }
  finally { clearTimeout(to); }
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const json = await res.json();
  if (ttl) { try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: json })); } catch (e) {} }
  return json;
}

function shapeGame(g) {
  return {
    id: g.id, compId: g.competitionId, start: g.startTime,
    statusGroup: g.statusGroup, statusText: g.statusText,
    home: { id:g.homeCompetitor.id, name:teamName(g.homeCompetitor), img:badge(g.homeCompetitor), score:g.homeCompetitor.score },
    away: { id:g.awayCompetitor.id, name:teamName(g.awayCompetitor), img:badge(g.awayCompetitor), score:g.awayCompetitor.score }
  };
}

async function loadRange(fromDate, toDate, label) {
  if (state.loading) return;
  state.loading = true;
  $('list').innerHTML = '<p class="srcNote">بيحمّل الماتشات…</p>';
  try {
    const url = API + '/games/?' + QS + '&sports=1&startDate=' + ddmm(fromDate) + '&endDate=' + ddmm(toDate);
    const data = await getJSON(url, DAY_TTL);
    state.comps = {};
    (data.competitions || []).forEach(c => state.comps[c.id] = c.name);
    state.games = (data.games || []).map(shapeGame);
    if (pendingOpen) { state.openId = +pendingOpen; pendingOpen = null; }
    state.lastList = Date.now();
    render();
  } catch (e) {
    $('list').innerHTML = '<p class="srcNote">مش قادر أوصل للبيانات دلوقتي (' + esc(e.message) + '). جرّب «تحديث».</p>';
  } finally { state.loading = false; }
}

/* ================= عرض ================= */
function render() {
  const list = $('list');
  let games = state.games.filter(g => LEAGUES[g.compId] || state.league !== 'all');
  if (state.league !== 'all') games = games.filter(g => String(g.compId) === String(state.league));
  if (state.liveOnly) games = games.filter(g => g.statusGroup === 3);

  if (!games.length) {
    list.innerHTML = '';
    $('empty').hidden = false;
    return;
  }
  $('empty').hidden = true;

  const groups = {};
  games.forEach(g => (groups[g.compId] = groups[g.compId] || []).push(g));
  const ids = Object.keys(groups).map(Number).sort((a,b) => {
    const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  let html = '';
  for (const id of ids) {
    const arr = groups[id].slice().sort((a,b) => {
      const la = a.statusGroup === 3 ? 0 : a.statusGroup === 2 ? 1 : 2;
      const lb = b.statusGroup === 3 ? 0 : b.statusGroup === 2 ? 1 : 2;
      return la !== lb ? la - lb : new Date(a.start) - new Date(b.start);
    });
    for (const g of arr) html += cardHTML(g);
  }
  list.innerHTML = html;
  list.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => toggleOpen(+b.dataset.open)));
  if (state.openId) renderDetails(state.openId);
}

function cardHTML(g) {
  const st = statusOf(g);
  const started = g.statusGroup === 3 || g.statusGroup === 4;
  const hs = Math.max(0, +g.home.score || 0), as = Math.max(0, +g.away.score || 0);
  const mid = started ? '<span class="sc">' + ar(hs) + ' - ' + ar(as) + '</span>'
                      : '<span class="tm">' + esc(timeStr(g.start)) + '</span>';
  const open = state.openId === g.id;
  return '<article class="card' + (st.live ? ' live' : '') + '" id="c' + g.id + '">' +
    '<div class="cardTop"><span class="compName">' + esc(compName(g.compId, state.comps[g.compId])) + '</span>' +
      '<span class="miniState' + (st.live ? ' live' : '') + '">' + (st.live ? '<i class="dot"></i>' + esc(st.text) : '') + '</span></div>' +
    '<div class="cardMain">' +
      '<span class="team"><img alt="" loading="lazy" src="' + g.home.img + '"><span class="nm">' + esc(g.home.name) + '</span></span>' +
      '<span class="mid">' + mid + '</span>' +
      '<span class="team away"><img alt="" loading="lazy" src="' + g.away.img + '"><span class="nm">' + esc(g.away.name) + '</span></span>' +
    '</div>' +
    '<div class="cardState' + (st.live ? ' live' : '') + '">' + (st.live ? '<i class="dot"></i>' : '') + esc(st.text) + '</div>' +
    '<button class="expander" data-open="' + g.id + '">' + (open ? 'إخفاء التفاصيل ⌃' : 'تفاصيل الماتش ⌄') + '</button>' +
    '<div class="details" id="d' + g.id + '"' + (open ? '' : ' hidden') + '></div>' +
  '</article>';
}

function toggleOpen(id) {
  try { history.replaceState(null, '', state.openId === id ? location.pathname : '#g=' + id); } catch (e) {}
  if (state.openId === id) { state.openId = null; }
  else { state.openId = id; state.lastGame = 0; }
  render();
}

async function renderDetails(id) {
  const box = $('d' + id);
  if (!box) return;
  const g = state.games.find(x => x.id === id);
  if (!g) return;
  if (!state.details[id]) box.innerHTML = '<p class="srcNote">بيحمّل الأحداث…</p>';
  try {
    const data = await getJSON(API + '/game/?gameId=' + id + '&' + QS, GAME_TTL);
    state.details[id] = data.game;
    state.lastGame = Date.now();
  } catch (e) {
    box.innerHTML = '<p class="srcNote">مش قادر أجيب أحداث الماتش دلوقتي.</p>';
    return;
  }
  box.innerHTML = detailsHTML(state.details[id], g);
}

const ICON = {
  goal: '<svg viewBox="0 0 24 24" width="15" height="15"><circle cx="12" cy="12" r="9" fill="#0f7a4f"/><path d="M12 7.6l3.3 2.4-1.2 3.9H9.9L8.7 10z" fill="#fff"/></svg>',
  yellow: '<span class="ic card"></span>',
  red: '<span class="ic card r"></span>',
  sub: '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M8 6l-3 3 3 3" stroke="#2f7fe0" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 9h9" stroke="#2f7fe0" stroke-width="2" stroke-linecap="round"/><path d="M16 18l3-3-3-3" stroke="#0f7a4f" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 15H10" stroke="#0f7a4f" stroke-width="2" stroke-linecap="round"/></svg>'
};

function detailsHTML(g, shaped) {
  if (!g) return '';
  const members = {};
  (g.members || []).forEach(m => members[m.id] = m.name);
  const homeId = g.homeCompetitor.id;
  const hs = Math.max(0, +g.homeCompetitor.score || 0), as = Math.max(0, +g.awayCompetitor.score || 0);
  const started = g.statusGroup === 3 || g.statusGroup === 4;

  const evs = (g.events || []).slice().sort((a,b) => (a.order||0) - (b.order||0));
  let rh = 0, ra = 0;
  const rows = [];
  for (const e of evs) {
    const isHome = e.competitorId === homeId;
    const team = isHome ? teamName(g.homeCompetitor) : teamName(g.awayCompetitor);
    const p1 = arName(members[e.playerId] || '');
    const p2 = (e.extraPlayers && e.extraPlayers[0]) ? arName(members[e.extraPlayers[0]] || '') : '';
    const type = (e.eventType && e.eventType.name) || '';
    const sub = (e.eventType && e.eventType.subTypeName) || '';
    const min = (e.gameTimeDisplay || (e.gameTime ? e.gameTime + "'" : '')).replace(/'/g, '');
    if (type === 'Goal') {
      if (isHome) rh++; else ra++;
      const pen = /penalty/i.test(sub), own = /own/i.test(sub);
      rows.push({ cls:'goal', icon:ICON.goal, type: own ? 'جون عكسي' : 'جون', who: p1 || team,
        line: p1 ? (pen ? p1 + ' سجل من ركلة جزاء، النتيجة ' + ar(rh) + '-' + ar(ra) + '.'
                      : p1 + ' سجل جون، النتيجة ' + ar(rh) + '-' + ar(ra) + '.')
                 : 'جون لـ' + team + '، النتيجة ' + ar(rh) + '-' + ar(ra) + '.', min });
    } else if (type === 'Yellow Card') {
      rows.push({ cls:'yellow', icon:ICON.yellow, type:'كارت أصفر', who: p1 || team,
        line: p1 ? p1 + ' اتحصل على كارت أصفر.' : 'كارت أصفر لـ' + team + '.', min });
    } else if (type === 'Red Card') {
      rows.push({ cls:'red', icon:ICON.red, type:'كارت أحمر', who: p1 || team,
        line: p1 ? p1 + ' اتطرد بالكارت الأحمر.' : 'كارت أحمر لـ' + team + '.', min });
    } else if (type === 'Substitution') {
      rows.push({ cls:'sub', icon:ICON.sub, type:'تبديل', who: p1 || team,
        line: (p1 && p2) ? p1 + ' دخل بدل ' + p2 + '.' : 'تبديل في ' + team + '.', min });
    }
  }
  rows.reverse();

  const tl = rows.length
    ? rows.map(r => '<div class="ev"><span class="min">' + esc(ar(r.min)) + "'</span>" +
        '<div class="body"><div class="head">' + r.icon + '<span class="type">' + esc(r.type) + '</span>' +
        '<span class="who">' + esc(r.who) + '</span></div>' +
        '<div class="line">' + esc(r.line) + '</div></div></div>').join('')
    : '<p class="srcNote">لسه مفيش أحداث في الماتش ده.</p>';

  return '<div class="dScore">' +
      '<span class="n">' + (started ? ar(hs) + ' - ' + ar(as) : '') + '</span>' +
      (started ? '' : '<span class="vs">ضد</span>') +
    '</div>' +
    '<div class="dMeta">الموعد: ' + esc(timeStr(g.startTime)) + ' بتوقيت القاهرة' +
      (g.venue && g.venue.name ? ' · ' + esc(arVenue(g.venue.name)) : '') + '</div>' +
    '<div class="tlTitle">أهم الأحداث</div>' + tl;
}

/* ================= أيام وفلاتر ================= */
function buildTabs() {
  const today = cairoToday();
  const nav = $('days');
  const items = [
    { k:'d-1', label:'امبارح', sub: new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'numeric',timeZone:'UTC'}).format(addDays(today,-1)) },
    { k:'d0',  label:'النهاردة', sub: new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'numeric',timeZone:'UTC'}).format(today) },
    { k:'d1',  label:'بكرة', sub: new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'numeric',timeZone:'UTC'}).format(addDays(today,1)) },
    { k:'d2',  label:'بعد بكرة', sub: new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'numeric',timeZone:'UTC'}).format(addDays(today,2)) },
    { k:'sch', label:'المواعيد', sub:'٣ أيام' }
  ];
  nav.innerHTML = items.map((it, i) =>
    '<button class="tab' + (i === 1 ? ' on' : '') + '" data-k="' + it.k + '"><b>' + it.label + '</b><span>' + it.sub + '</span></button>'
  ).join('');
  nav.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => {
    nav.querySelectorAll('.tab').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    pickTab(b.dataset.k);
  }));
  pickTab('d0');
}

function pickTab(k) {
  const today = cairoToday();
  state.openId = null;
  if (k === 'sch') {
    state.mode = 'schedule';
    $('dateLine').textContent = 'المواعيد · ' + longDate(today) + ' ولمدة ٣ أيام';
    loadRange(today, addDays(today, 2), 'sch');
  } else {
    state.mode = 'day';
    const off = k === 'd-1' ? -1 : k === 'd1' ? 1 : k === 'd2' ? 2 : 0;
    const d = addDays(today, off);
    state.date = ddmm(d);
    $('dateLine').textContent = longDate(d) + ' · توقيت القاهرة';
    loadRange(d, d, 'day');
  }
}

function buildFilters() {
  const sel = $('leagueFilter');
  ORDER.forEach(id => {
    const o = document.createElement('option');
    o.value = String(id); o.textContent = LEAGUES[id].ar;
    sel.appendChild(o);
  });
  sel.addEventListener('change', () => { state.league = sel.value; render(); });
  $('liveToggle').addEventListener('click', () => {
    state.liveOnly = !state.liveOnly;
    $('liveToggle').setAttribute('aria-pressed', state.liveOnly ? 'true' : 'false');
    render();
  });
  $('showAllBtn').addEventListener('click', () => {
    state.liveOnly = false;
    $('liveToggle').setAttribute('aria-pressed', 'false');
    render();
  });
  $('refresh').addEventListener('click', () => {
    const today = cairoToday();
    if (state.mode === 'schedule') loadRange(today, addDays(today, 2));
    else { const d = parseDDMM(state.date); loadRange(d, d); }
    if (state.openId) renderDetails(state.openId);
  });
}

function parseDDMM(s) {
  const [d, m, y] = String(s).split('/').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/* ================= التثبيت ================= */
function setupInstall() {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); state.deferred = e; });
  $('installBtn').addEventListener('click', async () => {
    if (state.deferred) { state.deferred.prompt(); state.deferred = null; return; }
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    $('sheetText').textContent = isIOS
      ? 'من سفاري: اضغط زر المشاركة (المربع اللي فيه سهم) ثم «إضافة إلى الشاشة الرئيسية».'
      : 'من كروم: اضغط قائمة النقط الثلاثة ثم «إضافة إلى الشاشة الرئيسية». لو ظهر زر «تثبيت» اضغطه.';
    $('sheet').hidden = false;
  });
  $('sheetClose').addEventListener('click', () => { $('sheet').hidden = true; });
}

/* ================= مؤقت ================= */
function tick() {
  if (document.hidden) return;
  const now = Date.now();
  if (state.openId) {
    const g = state.games.find(x => x.id === state.openId);
    if (g && g.statusGroup === 3 && now - state.lastGame > LIVE_EVERY) renderDetails(state.openId);
  }
  if (now - state.lastList > LIST_EVERY && !state.loading) {
    const today = cairoToday();
    if (state.mode === 'schedule') loadRange(today, addDays(today, 2));
    else { const d = parseDDMM(state.date); loadRange(d, d); }
  }
}

function boot() {
  window.onerror = m => { const b = $('errbar'); b.hidden = false; b.textContent = 'خطأ: ' + m; };
  window.addEventListener('unhandledrejection', e => { const b = $('errbar'); b.hidden = false; b.textContent = 'خطأ: ' + (e.reason && e.reason.message || e.reason); });
  buildFilters();
  setupInstall();
  buildTabs();
  setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
document.addEventListener('DOMContentLoaded', boot);
