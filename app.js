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
  league: 'all', liveOnly: false, openId: null, team: null,
  details: {}, lastList: 0, lastGame: 0, loading: false, deferred: null,
  trunc: null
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
const COMP_AR_NAME = {
  'super lig':'الدوري التركي','süper lig':'الدوري التركي','trendyol süper lig':'الدوري التركي',
  'ligue 1':'الدوري الفرنسي','ligue 1 uber eats':'الدوري الفرنسي','serie a':'الدوري الإيطالي',
  'premier league':'الدوري الإنجليزي','la liga':'الدوري الإسباني','laliga':'الدوري الإسباني',
  'bundesliga':'الدوري الألماني','eredivisie':'الدوري الهولندي','primeira liga':'الدوري البرتغالي',
  'liga portugal':'الدوري البرتغالي','pro league':'الدوري البلجيكي','jupiler pro league':'الدوري البلجيكي',
  'saudi pro league':'الدوري السعودي','egyptian premier league':'الدوري المصري الممتاز',
  'europa league':'الدوري الأوروبي','uefa europa league':'الدوري الأوروبي',
  'champions league':'دوري أبطال أوروبا','uefa champions league':'دوري أبطال أوروبا',
  'conference league':'دوري المؤتمر الأوروبي','uefa conference league':'دوري المؤتمر الأوروبي',
  'caf champions league':'دوري أبطال أفريقيا','caf confederation cup':'كأس الكونفدرالية',
  'efl championship':'دوري الدرجة الأولى الإنجليزي','fa cup':'كأس إنجلترا','copa del rey':'كأس إسبانيا',
  'coppa italia':'كأس إيطاليا','dfb pokal':'كأس ألمانيا','coupe de france':'كأس فرنسا',
  'super cup':'كأس السوبر','friendlies':'مباريات ودية','club friendlies':'مباريات ودية'
};
const compName = (id, fb) => {
  if (LEAGUES[id]) return LEAGUES[id].ar;
  const raw = String(fb || '').split(', ').pop().trim();
  const hit = COMP_AR_NAME[raw.toLowerCase()];
  return hit || arName(raw) || 'ماتش';
};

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
  if (feedOff()) { renderPaused(); return; }
  if (state.loading) return;
  state.loading = true;
  $('list').innerHTML = '<p class="srcNote">بيحمّل الماتشات…</p>';
  try {
    const url = API + '/games/?' + QS + '&sports=1&startDate=' + ddmm(fromDate) + '&endDate=' + ddmm(toDate);
    const data = await getJSON(url, DAY_TTL);
    state.comps = {};
    (data.competitions || []).forEach(c => state.comps[c.id] = c.name);
    const expected = (data.competitions || []).reduce((a, c) => a + (c.totalGames || 0), 0);
    const got = (data.games || []).length;
    state.trunc = expected > got ? { got: got, expected: expected } : null;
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
  let games = state.games.filter(g => state.mode === 'team' || LEAGUES[g.compId] || state.league !== 'all');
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
  if (state.trunc) {
    html = '<p class="srcNote cutNote">المصدر رجّع ' + ar(state.trunc.got) + ' ماتش من ' +
      ar(state.trunc.expected) + ' في اليوم ده، يعني اليوم معروض ناقص. جرّب «تحديث» بعد شوية.</p>' + html;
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
  if (feedOff()) return;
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

  const minNum = (e) => {
    const t = e.gameTime != null ? e.gameTime : (e.gameTimeDisplay || '');
    const m = String(t).match(/(\d{1,3})(?:\+(\d{1,2}))?/);
    return m ? (+m[1]) + (m[2] ? (+m[2]) / 100 : 0) : 999;
  };
  // ترتيب زمني حقيقي: الدقيقة الأول، وبعدها ترتيب الحدث لو موجود
  const evs = (g.events || []).slice().sort((a,b) =>
    (minNum(a) - minNum(b)) || ((a.order || 0) - (b.order || 0)));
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



/* ================= حالة إيقاف البيانات ================= */
function feedOff() {
  return !!(window.KORA_CONFIG && window.KORA_CONFIG.feedOff);
}

function renderPaused() {
  const hide = ['.searchWrap', '.filters', '#days', '#empty', '#refresh', '#installBtn', '#searchChip'];
  hide.forEach(sel => { const el = document.querySelector(sel); if (el) { el.hidden = true; el.style.display = 'none'; } });
  document.querySelectorAll('.srcNote').forEach(el => { el.hidden = true; el.style.display = 'none'; });
  const foot = document.querySelector('.foot');
  if (foot) foot.textContent = 'التطبيق شغال، والبيانات متوقفة مؤقتًا لحد ما نخلص تصريح الاستخدام.';
  const kicker = document.querySelector('.heroKicker');
  if (kicker) kicker.textContent = 'التطبيق شغال · البيانات متوقفة مؤقتًا';
  const chip = document.querySelector('.heroChip');
  if (chip) chip.textContent = 'بنرجع قريب';
  const dl = $('dateLine');
  if (dl) dl.textContent = 'مفيش بيانات معروضة دلوقتي';
  $('list').innerHTML =
    '<section class="paused">' +
      '<div class="pausedIc" aria-hidden="true">⏸</div>' +
      '<h4>البيانات متوقفة مؤقتًا</h4>' +
      '<p>بنظبط تصريح استخدام بيانات الماتشات مع المصدر، فمش بنعرض نتايج ولا أحداث ولا مواعيد دلوقتي.</p>' +
      '<p>التطبيق نفسه شغال زي ما هو، والبيانات هترجع هنا أول ما الموضوع يتحل.</p>' +
    '</section>';
}

/* ================= البحث ================= */
const QS_AR = 'appTypeId=5&langId=27&timezoneName=Africa%2FCairo&userCountryId=63';
const isArabic = (t) => /[\u0600-\u06FF]/.test(t);
const dispTeam = (name, id) =>
  TEAM_AR_ID[id] || TEAM_AR_NAME[String(name || '').toLowerCase()] ||
  (isArabic(name) ? name : arName(name));
const dispPlain = (name) => (isArabic(name) ? name : arName(name));

/* تطبيع عربي: أ إ آ ٱ -> ا، ة -> ه، ى -> ي، ؤ -> و، ئ -> ي، بدون تشكيل أو تطويل */
const normAr = (v) => String(v || '')
  .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '')
  .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
  .replace(/\u0629/g, '\u0647')
  .replace(/\u0649/g, '\u064A')
  .replace(/\u0624/g, '\u0648')
  .replace(/\u0626/g, '\u064A')
  .replace(/[\u200B-\u200F\uFEFF]/g, '')
  .replace(/\s+/g, ' ')
  .trim();
const normLat = (v) => String(v || '').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const normAny = (v) => (/[\u0600-\u06FF]/.test(v) ? normAr(v) : normLat(v));

/* بطولات إضافية معروفة بالعربي عشان البحث يلاقيها من غير همزات */
const EXTRA_LEAGUES = {
  104: 'الدوري الأمريكي الممتاز', 78: 'الدوري التركي', 57: 'الدوري الهولندي',
  73: 'الدوري البرتغالي', 98: 'الدوري البلجيكي', 1: 'دوري الدرجة الأولى الإنجليزي',
  141: 'الدوري المكسيكي', 113: 'الدوري البرازيلي', 102: 'كوبا ليبرتادوريس',
  167: 'كأس أمم أفريقيا', 6840: 'كأس الأندية العربية', 6316: 'يورو'
};
const LEAGUE_ALIASES = [
  { n: 'دوري روشن', id: 649 }, { n: 'دوري المحترفين السعودي', id: 649 },
  { n: 'الدوري الامريكي', id: 104 }, { n: 'دوري امريكا', id: 104 },
  { n: 'الدوري الانجليزي الممتاز', id: 7 }, { n: 'البريمييرليج', id: 7 },
  { n: 'دوري ابطال اوروبا', id: 572 }, { n: 'دوري الابطال', id: 572 },
  { n: 'الدوري المصري', id: 552 }, { n: 'دوري الاهلي المصري', id: 552 }
];

let LEAGUE_INDEX = null, TEAM_INDEX = null;
function buildIndexes() {
  if (LEAGUE_INDEX) return;
  LEAGUE_INDEX = [];
  Object.keys(LEAGUES).forEach(id => LEAGUE_INDEX.push({ id: +id, name: LEAGUES[id].ar }));
  Object.keys(EXTRA_LEAGUES).forEach(id => LEAGUE_INDEX.push({ id: +id, name: EXTRA_LEAGUES[id] }));
  LEAGUE_ALIASES.forEach(a => LEAGUE_INDEX.push({ id: a.id, name: a.n, alias: true }));
  LEAGUE_INDEX.forEach(e => { e.n = normAr(e.name); });
  TEAM_INDEX = Object.keys(TEAM_AR_ID).map(id => ({ id: +id, name: TEAM_AR_ID[id], n: normAr(TEAM_AR_ID[id]) }));
}

function localMatches(q) {
  buildIndexes();
  const nq = normAny(q);
  const leagues = [], teams = [];
  if (nq.length < 3) return { leagues, teams };
  LEAGUE_INDEX.forEach(e => {
    if (e.n.includes(nq) || (e.n.length >= 4 && nq.includes(e.n))) {
      const name = LEAGUES[e.id] ? LEAGUES[e.id].ar : (EXTRA_LEAGUES[e.id] || e.name);
      if (!leagues.some(x => x.id === e.id)) leagues.push({ id: e.id, name: name });
    }
  });
  TEAM_INDEX.forEach(e => {
    if (e.n.includes(nq) || (e.n.length >= 4 && nq.includes(e.n))) {
      if (!teams.some(x => x.id === e.id)) teams.push({ id: e.id, name: e.name });
    }
  });
  return { leagues: leagues.slice(0, 4), teams: teams.slice(0, 6) };
}

async function runSearch(q) {
  if (feedOff()) return { teams: [], leagues: [], players: [] };
  const raw = String(q || '').trim();
  if (raw.length < 2) return { teams: [], leagues: [], players: [] };
  const ar = isArabic(raw);
  const local = localMatches(raw);
  const out = { teams: local.teams.slice(), leagues: local.leagues.slice(), players: [] };
  const seen = { t: {}, l: {}, p: {} };
  out.teams.forEach(t => seen.t[t.id] = 1);
  out.leagues.forEach(l => seen.l[l.id] = 1);

  const variants = [raw];
  const nr = ar ? normAr(raw) : raw;
  if (nr && nr !== raw) variants.push(nr);
  const nlat = normLat(raw);
  if (!ar && nlat && nlat !== raw.toLowerCase()) variants.push(nlat);

  const urls = [];
  variants.forEach(v => {
    urls.push(API + '/search/?' + (ar ? QS_AR : QS) + '&query=' + encodeURIComponent(v));
  });

  for (const u of urls) {
    let d;
    try { d = await getJSON(u, 600000); } catch (e) { continue; }
    (d.competitors || []).forEach(c => {
      if (!c || !c.id || seen.t[c.id]) return;
      if (c.sportId && c.sportId !== 1) return;
      seen.t[c.id] = 1;
      out.teams.push({ id: c.id, name: dispTeam(c.name, c.id) });
    });
    (d.competitions || []).forEach(c => {
      if (!c || !c.id || seen.l[c.id]) return;
      if (c.sportId && c.sportId !== 1) return;
      seen.l[c.id] = 1;
      out.leagues.push({ id: c.id, name: isArabic(c.name) ? c.name : (LEAGUES[c.id] ? LEAGUES[c.id].ar : dispPlain(c.name)) });
    });
    (d.athletes || []).forEach(a => {
      if (!a || !a.id || seen.p[a.id]) return;
      if (a.sportId && a.sportId !== 1) return;
      seen.p[a.id] = 1;
      out.players.push({ id: a.id, name: dispPlain(a.name), clubId: a.clubId });
    });
  }
  out.teams = out.teams.slice(0, 6);
  out.leagues = out.leagues.slice(0, 5);
  out.players = out.players.slice(0, 6);
  return out;
}

function badgeFor(id, v) {
  return 'https://imagecache.365scores.com/image/upload/f_png,w_40,h_40,c_limit,q_auto:eco/v' + (v || 1) + '/Competitors/' + id + '.png';
}

function renderResults(res, query) {
  const box = $('qResults');
  const rows = [];
  if (res.teams.length) {
    rows.push('<div class="qHead">فرق</div>');
    res.teams.forEach(t => rows.push(
      '<button class="qRow" data-kind="team" data-id="' + t.id + '" data-name="' + esc(t.name) + '">' +
      '<img alt="" src="' + badgeFor(t.id) + '"><span>' + esc(t.name) + '</span><span class="qTag">فريق</span></button>'));
  }
  if (res.leagues.length) {
    rows.push('<div class="qHead">بطولات</div>');
    res.leagues.forEach(l => rows.push(
      '<button class="qRow" data-kind="league" data-id="' + l.id + '" data-name="' + esc(l.name) + '">' +
      '<span>' + esc(l.name) + '</span><span class="qTag">بطولة</span></button>'));
  }
  if (res.players.length) {
    rows.push('<div class="qHead">لاعبين</div>');
    res.players.forEach(pl => rows.push(
      '<button class="qRow" data-kind="player" data-id="' + pl.id + '" data-club="' + (pl.clubId || 0) + '" data-name="' + esc(pl.name) + '">' +
      '<span>' + esc(pl.name) + '</span><span class="qTag">لاعب</span></button>'));
  }
  if (!rows.length) {
    box.innerHTML = '<div class="qNote">مفيش نتايج لـ «' + esc(query) + '». جرّب اسم تاني، بالعربي أو بالإنجليزي.</div>';
  } else {
    box.innerHTML = rows.join('');
    box.querySelectorAll('.qRow').forEach(b => b.addEventListener('click', () => {
      const kind = b.dataset.kind, id = +b.dataset.id, name = b.dataset.name;
      box.hidden = true;
      $('qResults').dataset.open = '';
      if (kind === 'league') { pickLeague(id, name); }
      else { pickTeam(kind === 'player' ? +b.dataset.club : id, name, kind === 'player'); }
    }));
  }
  box.hidden = false;
}

let searchTimer = null, searchSeq = 0;
function setupSearch() {
  const input = $('q'), clear = $('qClear'), box = $('qResults');
  input.addEventListener('input', () => {
    const v = input.value.trim();
    clear.hidden = !v;
    clearTimeout(searchTimer);
    if (v.length < 2) { box.hidden = true; return; }
    searchTimer = setTimeout(async () => {
      const seq = ++searchSeq;
      box.hidden = false;
      box.innerHTML = '<div class="qNote">بيدوّر…</div>';
      const res = await runSearch(v);
      if (seq !== searchSeq) return;
      renderResults(res, v);
    }, 350);
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
  clear.addEventListener('click', () => {
    input.value = ''; clear.hidden = true; box.hidden = true; input.focus();
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.searchWrap')) box.hidden = true;
  });
  $('chipClear').addEventListener('click', () => {
    state.team = null;
    $('searchChip').hidden = true;
    const tab = document.querySelector('.tab.on');
    pickTab(tab ? tab.dataset.k : 'd0');
  });
}

function showChip(text) {
  $('chipText').textContent = text;
  $('searchChip').hidden = false;
}

function pickLeague(id, name) {
  if (!LEAGUES[id]) LEAGUES[id] = { ar: name };
  state.team = null;
  $('searchChip').hidden = true;
  state.league = String(id);
  const sel = $('leagueFilter');
  if (![...sel.options].some(o => o.value === String(id))) {
    const o = document.createElement('option');
    o.value = String(id); o.textContent = name;
    sel.appendChild(o);
  }
  sel.value = String(id);
  showChip('بتشوف ماتشات ' + name);
  $('qResults').hidden = true;
  const tab = document.querySelector('.tab.on');
  pickTab(tab ? tab.dataset.k : 'd0');
}

async function pickTeam(teamId, name, isPlayer) {
  $('qResults').hidden = true;
  if (!teamId || teamId < 1) {
    showChip('اللاعب ده مش مرتبط بفريق معروف في المصدر');
    return;
  }
  state.team = { id: teamId, name: name };
  state.league = 'all';
  $('leagueFilter').value = 'all';
  showChip((isPlayer ? 'ماتشات فريق ' + name + ' (بيانات اللاعب نفسه مش متاحة في المصدر)' : 'ماتشات ' + name));
  await loadTeam(teamId);
}

async function loadTeam(teamId) {
  if (feedOff()) return;
  const list = $('list');
  list.innerHTML = '<p class="srcNote">بيدوّر على ماتشات الفريق…</p>';
  $('empty').hidden = true;
  const today = cairoToday();
  const days = [-2, -1, 0, 1, 2, 3].map(n => addDays(today, n));
  const results = await Promise.all(days.map(d =>
    getJSON(API + '/games/?' + QS + '&sports=1&startDate=' + ddmm(d) + '&endDate=' + ddmm(d), DAY_TTL)
      .catch(() => null)));
  const seen = {}, games = [], comps = {};
  results.forEach(d => {
    if (!d) return;
    (d.competitions || []).forEach(c => { if (c && c.id) comps[c.id] = c.name; });
    (d.games || []).forEach(g => {
      if (seen[g.id]) return;
      if (g.homeCompetitor.id !== teamId && g.awayCompetitor.id !== teamId) return;
      seen[g.id] = 1;
      games.push(shapeGame(g));
    });
  });
  state.comps = Object.assign({}, state.comps || {}, comps);
  state.games = games;
  state.mode = 'team';
  state.trunc = null;
  $('dateLine').textContent = 'ماتشات الفريق · من ' + longDate(days[0]) + ' لحد ' + longDate(days[days.length - 1]);
  state.league = 'all';
  if (!games.length) {
    list.innerHTML = '';
    $('empty').hidden = false;
    return;
  }
  render();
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
  if (state.mode === 'team') { state.mode = 'day'; state.team = null; state.league = 'all'; $('searchChip').hidden = true; }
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
    if (state.mode === 'team') { if (state.team) loadTeam(state.team.id); }
    else if (state.mode === 'schedule') loadRange(today, addDays(today, 2));
    else { const d = parseDDMM(state.date); loadRange(d, d); }
  }
}

function boot() {
  window.onerror = m => { const b = $('errbar'); b.hidden = false; b.textContent = 'خطأ: ' + m; };
  window.addEventListener('unhandledrejection', e => { const b = $('errbar'); b.hidden = false; b.textContent = 'خطأ: ' + (e.reason && e.reason.message || e.reason); });
  if (feedOff()) {
    renderPaused();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
    return;
  }
  buildFilters();
  setupSearch();
  setupInstall();
  buildTabs();
  setInterval(tick, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
document.addEventListener('DOMContentLoaded', boot);
