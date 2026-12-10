/* تحويل أسماء اللاعبين والملاعب للعربية: قاموس للأسماء الشايعة + قواعد للنقل الصوتي */
(function (global) {
  const NAMES = {
    // أسماء أولى
    'mohamed':'محمد','mohammed':'محمد','muhammad':'محمد','mohamad':'محمد','mohamed ':'محمد',
    'ahmed':'أحمد','ahmad':'أحمد','ahmet':'أحمد',
    'mahmoud':'محمود','mahmud':'محمود','mostafa':'مصطفى','mustafa':'مصطفى','moustafa':'مصطفى',
    'youssef':'يوسف','yousef':'يوسف','yusuf':'يوسف','yousseff':'يوسف',
    'omar':'عمر','amr':'عمرو','ali':'علي','aly':'علي','hassan':'حسن','hussain':'حسين','hussein':'حسين','hossam':'حسام',
    'ibrahim':'إبراهيم','abdelrahman':'عبدالرحمن','abdulrahman':'عبدالرحمن','abdel-rahman':'عبدالرحمن',
    'abdelrhman':'عبدالرحمن','abdallah':'عبدالله','abdullah':'عبدالله','abdalla':'عبدالله',
    'khaled':'خالد','khalid':'خالد','tarek':'طارق','tarik':'طارق','sherif':'شريف','sharif':'شريف',
    'ashraf':'أشرف','wael':'وائل','hany':'هاني','hani':'هاني','emad':'عماد','sayed':'سيد','sayid':'سيد',
    'fathy':'فتحي','fathi':'فتحي','gamal':'جمال','jamal':'جمال','salah':'صلاح','samir':'سمير',
    'nasser':'ناصر','naser':'ناصر','ragab':'رجب','ramadan':'رمضان','reda':'رضا','sobhi':'صبحي','sobhy':'صبحي',
    'tawfik':'توفيق','tawfiq':'توفيق','zaki':'زكي','ziad':'زياد','zeyad':'زياد','amr ':'عمرو',
    'ayman':'أيمن','bassem':'باسم','basem':'باسم','ehab':'إيهاب','hazem':'حازم','islam':'إسلام',
    'karim':'كريم','kerim':'كريم','magdy':'مجدي','maged':'ماجد','nader':'نادر','osama':'أسامة',
    'ramy':'رامي','shady':'شادي','walid':'وليد','yasser':'ياسر','yaser':'ياسر','adel':'عادل',
    'atef':'عاطف','hesham':'هشام','hisham':'هشام','kamal':'كمال','medhat':'مدحت','mokhtar':'مختار',
    'sabry':'صبري','shaban':'شعبان','abdel':'عبد','abd':'عبد','abdul':'عبد','amgad':'أمجد',
    'shokry':'شكري','shoukry':'شكري','zeyad ':'زياد','maher':'ماهر','nabil':'نبيل','samy':'سامي',
    'sami':'سامي','hossain':'حسين','marwan':'مروان','marwane':'مروان','anas':'أنس','omar ':'عمر',
    'ayoub':'أيوب','bilal':'بلال','bilal ':'بلال','hamza':'حمزة','hazem ':'حازم','kareem':'كريم',
    'mohsen':'محسن','morsy':'مرسي','morsi':'مرسي','nour':'نور','raafat':'رأفت','rafaat':'رأفت',
    'saad':'سعد','samir ':'سمير','sharaf':'شرف','tamer':'تامر','waleed':'وليد','yehia':'يحيى',
    'yahia':'يحيى','yassin':'ياسين','yassin ':'ياسين','ziyad':'زياد','adel ':'عادل','ezzat':'عزت',
    'fouad':'فؤاد','galal':'جلال','hamada':'حمادة','hany ':'هاني','hussein ':'حسين','kamel':'كامل',
    'lotfy':'لطفي','mamdouh':'ممدوح','mansour':'منصور','mohsen ':'محسن','mossad':'مصاد',
    'ramzy':'رمزي','sherbiny':'شربيني','shika':'شيكا','sobhi ':'صبحي','soliman':'سليمان','suleiman':'سليمان',
    // أسماء عائلية/شائعة إضافية
    'mousa':'موسى','musa':'موسى','messi':'ميسي','helmy':'حلمي','hamdy':'حمدي','saber':'صابر','eid':'عيد','awad':'عواض','marei':'مرعي','lasheen':'لاشين','hamdan':'حمدان','fakhouri':'فاخوري','deeb':'الدبيب','chibi':'شبي','shenawy':'الشناوي','elshnawey':'الشناوي','karti':'الكرتي','bahbah':'بهبه','diyaa':'ضياء','ziko':'زيكو','tawfik':'توفيق','hafez':'حافظ','samy':'سامي','gad':'جاد','galal':'جلال','mokwena':'موكوينا','chika':'تشيكا','liadi':'ليادي','kouablan':'كوابلان','ewerton':'إيفرتون','abdelkafi':'عبدالكافي','adham':'أدهم','abdelkader':'عبدالقادر','abdelqader':'عبدالقادر','fawzy':'فوزي','fawzi':'فوزي','okasha':'عكاشة','abubakar':'أبوبكر','tawab':'تواب','tawwab':'تواب','zeki':'زكي','saleh':'صالح','hassanein':'حسنين','badr':'بدر','hanafi':'حنفي','elshishiny':'الشيشيني','afsha':'أفشة','trezeguet':'تريزيجيه','shenawy':'الشناوي','elshenawy':'الشناوي','marmoush':'مرموش','zizo':'زيزو','hamdi':'حمدي','fattouh':'فتوح','kotb':'قطب','marzouk':'مرزوق','sobhy ':'صبحي','obama':'أوباما','otta':'عطا','dodo':'دودو','egagy':'عجاجي','joshua':'جوشوا','corines':'كورينز','youssef ':'يوسف','hajij':'حجيج','salam':'سلام','folarin':'فولارين','alabi':'ألابي','bodne':'بودن',
    'el':'ال','al':'ال','abou':'أبو','abu':'أبو','ben':'بن','bin':'بن','da':'دا','de':'دي'
  };

  // أسماء كاملة من قوائم الفرق الحقيقية (تغلب على التقسيم لكلمة كلمة)
  const FULL = {
    'badr mousa':'بدر موسى','abubakar liadi':'أبوبكر ليادي','karim el deeb':'كريم الدبيب',
    'mohamed dodo':'محمد دودو','mohamed ali okasha':'محمد علي عكاشة','adham hamed':'أدهم حامد',
    'islam abdallah':'إسلام عبدالله','ahmed bahbah':'أحمد بهبه','youssef abdel-tawab':'يوسف عبد التواب',
    'youssef abdel tawab':'يوسف عبد التواب','omar diyaa':'عمر ضياء','omar salah':'عمر صلاح',
    'ahmed yassin':'أحمد ياسين','abdelrahman ramadan':'عبدالرحمن رمضان','mostafa el gamal':'مصطفى الجمال',
    'godwin chika':'جودوين تشيكا','samir mohamed':'سمير محمد','abdelkafi ragab':'عبدالكافي رجب',
    'amadou djoulde bah':'أمادو جولدي باه','ahmed helmy':'أحمد حلمي','freddy michael kouablan':'فريدي ميشيل كوابلان',
    'odeh fakhouri':'عودة فاخوري','zalaka':'زالاكا','youssef ibrahim obama':'يوسف إبراهيم أوباما',
    'ahmed fawzi':'أحمد فوزي','ahmed tawfik':'أحمد توفيق','mostafa fathi':'مصطفى فتحي','karim hafez':'كريم حافظ',
    'ahmed samy':'أحمد سامي','eyad el askalany':'إياد الأسكالني','mohamed chibi':'محمد شبي',
    'ahmed el shenawy':'أحمد الشناوي','ahmed atef otta':'أحمد عاطف عطا','nasser maher':'ناصر ماهر',
    'mostafa ziko':'مصطفى زيكو','ahmed abdelkader':'أحمد عبدالقادر','dodo elgabas':'دودو الجباس',
    'hazem gamal':'حازم جمال','mahmoud marei':'محمود مرعي','mahmoud saber':'محمود صابر',
    'abdelrahman magdi':'عبدالرحمن مجدي','mohanad lasheen':'مهند لاشين','el karti':'الكرتي',
    'hamed hamdan':'حامد حمدان','khaled awad':'خالد عواض','ewerton':'إيفرتون','osama galal':'أسامة جلال',
    'mahmoud gad':'محمود جاد','sayed eid':'سيد عيد','rhulani mokwena':'رهولاني موكوينا'
  };

  const MAP = [
    ['kh','خ'],['sh','ش'],['th','ث'],['gh','غ'],['dh','ذ'],['ch','تش'],['ph','ف'],['ck','ك'],['qu','كو'],
    ['aa','ا'],['ee','ي'],['ii','ي'],['oo','و'],['ou','و'],['ei','ي'],['ai','اي'],['au','او'],['ua','وا']
  ];
  const SINGLE = { b:'ب', t:'ت', j:'ج', d:'د', r:'ر', z:'ز', s:'س', f:'ف', q:'ق', k:'ك', l:'ل', m:'م', n:'ن', h:'ه', w:'و', y:'ي', p:'ب', v:'ف', g:'ج', c:'ك', x:'كس' };
  const LONGV = { a:'ا', e:'', i:'', o:'', u:'' };

  function translit(word) {
    let w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return '';
    // اجمع الحروف المكررة: Hassan -> hasan, Messi -> mesi
    w = w.replace(/([a-z])\1+/g, '$1');
    // أداة التعريف في أول الاسم: Elgabas -> الجاباس
    if (w.length > 3 && /^(el|al)/.test(w) && !/^[aeiou]/.test(w.slice(2))) {
      return ('ال' + translit(w.slice(2))).replace(/^ال\s+/, 'ال');
    }
    let out = '', i = 0, first = true;
    while (i < w.length) {
      let hit = null;
      for (const [k, v] of MAP) { if (w.startsWith(k, i)) { hit = [k, v]; break; } }
      if (hit) { out += hit[1]; i += hit[0].length; first = false; continue; }
      const ch = w[i];
      if (LONGV[ch] !== undefined) {
        if (first) out += ({ a:'ا', e:'إ', i:'إي', o:'أو', u:'أو' })[ch];
        else if (ch === 'a') out += 'ا';
        i++; first = false; continue;
      }
      out += (SINGLE[ch] || '');
      i++; first = false;
    }
    return out.replace(/اا+/g, 'ا');
  }

  const normKey = (x) => String(x).toLowerCase().replace(/[\u2018\u2019'\u00b4]/g, '').replace(/\s+/g, ' ').trim();
  function nameToArabic(name) {
    if (!name) return '';
    const raw = String(name).trim();
    const lower = normKey(raw);
    if (FULL[lower]) return FULL[lower];
    if (FULL[lower.replace(/-/g, ' ')]) return FULL[lower.replace(/-/g, ' ')];
    if (NAMES[lower]) return NAMES[lower];
    const parts = raw.split(/[\s\-]+/).filter(Boolean);
    const out = parts.map(p => {
      const lp = p.toLowerCase().replace(/[^a-z\u0600-\u06FF]/g, '');
      if (NAMES[lp]) return NAMES[lp];
      if (/[\u0600-\u06FF]/.test(p)) return p;
      return translit(p);
    }).filter(Boolean);
    return out.join(' ').replace(/\s+/g, ' ')
      .replace(/(^|\s)ال\s+/g, '$1ال')
      .replace(/(^|\s)عبد\s+ال/g, '$1عبد ال')
      .trim();
  }

  const VENUES = {
    'suez stadium':'ملعب السويس',
    'cairo military academy stadium':'ملعب الأكاديمية العسكرية بالقاهرة',
    'cairo international stadium':'ستاد القاهرة الدولي',
    'al salam stadium':'ستاد السلام',
    'borg el arab stadium':'ستاد برج العرب',
    'petro sport stadium':'ستاد بتروسبورت',
    'osman ahmed osman stadium':'ستاد عثمان أحمد عثمان',
    'ismailia stadium':'ستاد الإسماعيلية',
    'alexandria stadium':'ستاد الإسكندرية',
    'hassan el shazly stadium':'ستاد حسن الشاذلي',
    'el gouna stadium':'ستاد الجونة',
    'new administrative capital stadium':'ستاد العاصمة الإدارية',
    'new suez stadium':'ستاد السويس الجديد',
    'suez canal authority stadium':'ستاد هيئة قناة السويس',
    '30 june stadium':'ستاد ٣٠ يونيو',
    'air defence stadium':'ستاد الدفاع الجوي',
    'police academy stadium':'ستاد أكاديمية الشرطة',
    'new ismailia stadium':'ستاد الإسماعيلية الجديد',
    'alexandria stadium':'ستاد الإسكندرية',
    'petrosport stadium':'ستاد بتروسبورت',
    'cairo international stadium':'ستاد القاهرة الدولي',
    'osman ahmed osman':'ستاد عثمان أحمد عثمان',
    'el gouna':'ستاد الجونة',
    'bamboo stadium':'ستاد بامبو'
  };
  function venueToArabic(name) {
    if (!name) return '';
    const k = String(name).toLowerCase().trim();
    return VENUES[k] || nameToArabic(name);
  }

  const api = { nameToArabic, venueToArabic, translit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.KoraNames = api;
})(typeof window !== 'undefined' ? window : globalThis);
