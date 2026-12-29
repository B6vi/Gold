{
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = (n, d = 2) => n.toLocaleString('en-US', { maximumFractionDigits: d });
const ic = i => `<svg aria-hidden="true"><use href="#i-${i}"/></svg>`;
const wa = t => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t)}`;
const insta = `https://www.instagram.com/${SHOP.instagram}/`;
const reel = x => x.reel ? `https://www.instagram.com/reel/${x.reel}/` : insta;
const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('قيصرية عبد علي ناجي السوق الكبير النجف');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const ext = 'target="_blank" rel="noopener"';

let price = { sell: null, buy: null, updated: null };
let favs = store.get('mn-favs', []), cat = '', weight = '', q = '', spotOz = null;
const weightText = x => x.w ? num(x.w) + ' غم' : 'الوزن عند الاستفسار';
const ask = x => wa(`السلام عليكم، أستفسر عن: ${x.n}${x.w ? ` (${num(x.w)} غم)` : ''}\n${reel(x)}`);

const pic = x => x.img
  ? `<img src="img/${esc(x.img)}" width="800" height="960" loading="lazy" alt="${esc(x.n)}${x.real ? '' : '، صورة توضيحية'}">`
  : `<span class="vid"><i>${ic('play')}</i>شاهد القطعة بالفيديو</span>`;
const like = x => `<button class="ic like" data-fav="${x.id}" aria-pressed="${favs.includes(x.id)}" aria-label="أضف ${esc(x.n)} إلى المفضلة">${ic('heart')}</button>`;
const card = (x, full) => `<article class="card"><div style="position:relative"><a class="pic" href="#item-${x.id}">${pic(x)}</a>${like(x)}</div>
  <h3><a href="#item-${x.id}">${esc(x.n)}</a></h3><small>${weightText(x)}</small>
  ${full ? `<div class="row"><a class="btn wa" href="${ask(x)}" ${ext} aria-label="استفسر عن ${esc(x.n)} عبر واتساب">${ic('wa')}<span>استفسر</span></a><a class="btn line" href="${reel(x)}" ${ext} aria-label="فيديو ${esc(x.n)}">${ic('play')}<span>الفيديو</span></a></div>` : ''}</article>`;
const note = '<p class="note">الصور توضيحية. القطعة الحقيقية تشوفها بفيديو إنستغرام المرفق مع كل قطعة.</p>';
const showNote = l => l.some(x => x.img && !x.real) ? note : '';
const catTiles = () => CATS.map((c, i) => `<a href="#jewellery" data-cat="${c}"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#c-${i}"/></svg>${c}</a>`).join('') + `<a class="all" href="#jewellery" data-cat=""><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#c-5"/></svg>كل القطع</a>`;

const visit = () => `<div class="dark"><h2>تفضلوا بزيارتنا</h2>
  <p>${ic('pin')}${SHOP.address}</p><p>${ic('clock')}${SHOP.hours}</p>
  <div class="row"><a class="btn" href="${map}" ${ext}>افتح الخريطة</a><a class="btn line" href="${SHOP.addressReel}" ${ext}>${ic('play')}فيديو الوصول للمحل</a></div></div>`;

const pages = {
  home: () => `
  <div class="hero"><img src="img/hero.webp" width="2000" height="869" alt="" fetchpriority="high"><div>
    <h1>ذهب يليق بفرحتكم</h1><p>أطقم وأساور وقلادات إيطالية وإماراتية من سوق النجف الكبير</p>
    <div class="row"><a class="btn" href="#jewellery" data-cat="">تصفّح المجوهرات</a><a class="btn line" href="${wa('السلام عليكم')}" ${ext}>${ic('wa')}راسلنا واتساب</a></div></div></div>
  <div class="facts"><span>${ic('pin')}قيصرية عبد علي ناجي</span><span>${ic('clock')}${SHOP.hours}</span>${SHOP.delivery ? `<span>${ic('truck')}${SHOP.delivery}</span>` : ''}<span>${ic('phone')}<a href="tel:${SHOP.phone}"><bdi dir="ltr">${SHOP.phone}</bdi></a></span></div>
  <section><div class="head"><h2>قطع مختارة</h2><div class="nav"><button class="ic" data-rail="1" aria-label="السابق">${ic('prev')}</button><button class="ic" data-rail="-1" aria-label="التالي">${ic('next')}</button></div></div>
    <div class="rail" tabindex="0" aria-label="قطع مختارة">${ITEMS.filter(x => x.img).map(x => card(x)).join('')}</div>${showNote(ITEMS)}</section>
  <section><div class="head"><h2>تسوّق حسب القسم</h2></div><div class="cats">${catTiles()}</div></section>
  <section class="story"><div><h2>محمد علي الصائغ، بقلب السوق الكبير</h2>
    <p>محلنا بقيصرية عبد علي ناجي في النجف الأشرف. نعرض أطقم دوريكا وموناكو، وأساور وبتوت إيطالية، وقطع إماراتية مثل المرتعشة وكرسي جابر والتاج.</p>
    <a class="btn" href="#about">تعرّف علينا</a></div>
    <div class="two"><img src="img/cuff.webp" width="800" height="960" loading="lazy" alt="أساور وخاتم ذهب، صورة توضيحية"><img src="img/set.webp" width="800" height="960" loading="lazy" alt="طقم ذهب، صورة توضيحية"></div></section>
  <section><div class="head"><div><h2>قبل ما تشتري</h2><p>اعرف كيف ينحسب سعر القطعة والفرق بين العيارات.</p></div></div>
    <div class="row"><a class="btn line" href="#guide">دليل الذهب</a><a class="btn line" href="#gold-price">حاسبة السعر</a><a class="btn line" href="#questions">اسأل الصائغ</a></div></section>
  ${visit()}`,

  jewellery: () => `<div class="page"><h1>مجوهراتنا</h1><p class="lead">اختر القسم أو الوزن، واستفسر عن أي قطعة مباشرة.</p>
  <div class="filters"><label>القسم<select id="f-cat"><option value="">كل الأقسام</option>${CATS.map(c => `<option ${c === cat ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
  <label>الوزن<select id="f-w">${[['', 'كل الأوزان'], ['0-40', 'أقل من 40 غم'], ['40-60', 'من 40 إلى 60 غم'], ['60-999', 'أكثر من 60 غم']].map(([v, t]) => `<option value="${v}" ${v === weight ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label>بحث<input id="f-q" type="search" placeholder="مثال: دوريكا" value="${esc(q)}"></label></div><div id="list"></div></div>`,

  favorites: () => { const l = ITEMS.filter(x => favs.includes(x.id)); return `<div class="page"><h1>المفضلة</h1><p class="lead">القطع اللي حفظتها على هذا الجهاز.</p>
  ${l.length ? `<div class="grid">${l.map(x => card(x, 1)).join('')}</div><div class="mid"><a class="btn wa" ${ext} href="${wa('السلام عليكم، أستفسر عن هذه القطع:\n' + l.map(x => `- ${x.n}${x.w ? ` (${num(x.w)} غم)` : ''} ${reel(x)}`).join('\n'))}">${ic('wa')}استفسر عنها كلها</a></div>`
    : `<div class="empty"><p>ما حفظت أي قطعة بعد. اضغط علامة القلب على القطعة حتى تلقاها هنا.</p><a class="btn" href="#jewellery">تصفّح المجوهرات</a></div>`}</div>` },

  'gold-price': () => { const box = (t, m) => `<div><h3>${t}</h3>${m ? `<strong>${num(m, 0)}</strong><small>دينار للمثقال (5 غم)</small><strong>${num(m / 5, 0)}</strong><small>دينار للغرام</small>` : '<strong>اتصل بنا</strong><small>لمعرفة سعر اليوم</small>'}</div>`;
  const s = store.get('mn-calc', {}); return `<div class="page narrow"><div class="price"><div class="brand">${SHOP.name}</div><h1>سعر الذهب عيار 21</h1><p>${price.updated ? 'آخر تحديث: ' + when(price.updated) : 'السعر يتغير يومياً حسب السوق'}</p>
  <div class="pair">${box('سعر البيع', price.sell)}${box('سعر الشراء', price.buy)}</div>
  <p id="spot">سعر الأونصة عالمياً: جاري التحميل</p>
  <div class="stackb"><a class="btn wa" ${ext} href="${wa('السلام عليكم، شكد سعر مثقال الذهب عيار 21 اليوم؟')}">${ic('wa')}اسأل عن سعر اليوم</a><a class="btn line" href="tel:${SHOP.phone}">${ic('phone')}<bdi dir="ltr">${SHOP.phone}</bdi></a></div></div>
  <section><h2>احسب سعر القطعة</h2><p class="lead">اكتب الوزن وسعر المثقال، والحاسبة تعطيك السعر التقريبي.</p>
  <div class="calc"><label>الوزن بالغرام<input id="k-w" inputmode="decimal" placeholder="مثال: 42" value="${esc(s.w || '')}"></label>
  <label>سعر المثقال بالدينار<input id="k-p" inputmode="decimal" value="${esc(price.sell || s.p || '')}"></label>
  <label>أجور الصياغة للغرام<input id="k-m" inputmode="decimal" placeholder="اختياري" value="${esc(s.m || '')}"></label></div><output id="k-out"></output></section></div>` },

  guide: () => `<div class="page narrow text"><h1>دليل الذهب</h1>
  <h2>شنو معنى العيار؟</h2><p>العيار يبيّن نسبة الذهب الصافي بالقطعة. الباقي معادن تنضاف حتى تصير القطعة أقوى أو يتغير لونها.</p>
  <div class="bars">${[[24, 99.9], [21, 87.5], [18, 75]].map(([k, p]) => `<div><b>عيار ${k}</b><i style="width:${p}%">${p}%</i></div>`).join('')}</div>
  <h2>المثقال والغرام</h2><p>المثقال بالسوق العراقي يساوي 5 غرامات. يعني طقم وزنه 42 غرام يساوي 8.4 مثقال.</p>
  <h2>كيف ينحسب سعر القطعة؟</h2><p>الوزن بالغرام × سعر الغرام، وتنضاف له أجور الصياغة. الأجور تختلف حسب شغل القطعة، فاسأل عنها قبل الشراء.</p>
  <a class="btn" href="#gold-price">افتح الحاسبة</a>
  <h2>وين أشوف العيار على القطعة؟</h2><p>العيار ينختم عادةً داخل السوار أو الخاتم، أو على قفل القلادة: 875 لعيار 21، و750 لعيار 18.</p></div>`,

  questions: () => `<div class="page narrow"><h1>أسئلتكم</h1><p class="lead">اكتب سؤالك، ونفتح لك واتساب والرسالة جاهزة للإرسال.</p>
  <form id="ask" class="stackb"><label>اسمك (اختياري)<input id="a-n" autocomplete="name"></label><label>سؤالك<textarea id="a-q" rows="5" required placeholder="مثال: شكد أجور التوصيل للبصرة؟"></textarea></label><a class="btn wa" id="a-go" ${ext} href="${wa('السلام عليكم')}">${ic('wa')}افتح واتساب بالسؤال</a></form></div>`,

  about: () => `<div class="page"><div class="story"><div><h1>من نحن</h1><p>${SHOP.full} للمجوهرات، محل ${SHOP.owner} في النجف الأشرف، بالسوق الكبير، قيصرية عبد علي ناجي.</p>
  <p>نعرض الذهب الإيطالي مثل دوريكا وموناكو، والقطع الإماراتية، والأساور والبتوت. القطع الجديدة ننزلها أول بأول على إنستغرام مع الوزن.</p>
  <div class="row"><a class="btn" href="${insta}" ${ext}>${ic('insta')}تابعنا على إنستغرام</a><a class="btn line" href="#contact">تواصل معنا</a></div></div>
  <div class="two"><img src="img/trio.webp" width="800" height="960" alt="أساور ذهب، صورة توضيحية"><img src="img/neck.webp" width="800" height="960" alt="قلادة ذهب، صورة توضيحية"></div></div>${visit()}</div>`,

  admin: () => { const t = token(); return `<div class="page narrow"><h1>سعر اليوم</h1><p class="lead">هذه الصفحة لصاحب المحل فقط.</p>
  ${t ? `<form id="p-form" class="stackb"><div class="calc" style="grid-template-columns:1fr 1fr;margin:0"><label>سعر البيع للمثقال بالدينار<input id="p-s" inputmode="decimal" autocomplete="off" value="${price.sell || ''}"></label>
    <label>سعر الشراء للمثقال بالدينار<input id="p-b" inputmode="decimal" autocomplete="off" value="${price.buy || ''}"></label></div>
    <output id="p-out"></output><button class="btn" id="p-go">احفظ السعر</button><p id="p-msg" role="status"></p></form>
    <p class="note">السعر لعيار 21، والمثقال 5 غرام. اترك الخانة فارغة إذا تريد يظهر "اتصل بنا".</p><button class="btn line" id="p-exit">تسجيل الخروج من هذا الجهاز</button>`
  : `<form id="t-form" class="stackb"><label>رمز الدخول<input id="t-in" type="password" autocomplete="off" required></label><button class="btn" id="t-go">دخول</button><p id="t-msg" role="status"></p></form><p class="note">الرمز تكتبه مرة وحدة، وينحفظ على هذا الجهاز فقط.</p>`}</div>` },

  contact: () => `<div class="page narrow"><h1>تواصل معنا</h1><p class="lead">محمد علي يجاوبكم على الاتصال والرسائل.</p><div class="ways">
  <a href="${wa('السلام عليكم')}" ${ext}>${ic('wa')}<span><b>واتساب</b><small><bdi dir="ltr">${SHOP.phone}</bdi></small></span></a>
  <a href="tel:${SHOP.phone}">${ic('phone')}<span><b>اتصال</b><small><bdi dir="ltr">${SHOP.phone}</bdi></small></span></a>
  <a href="${insta}" ${ext}>${ic('insta')}<span><b>إنستغرام</b><small><bdi dir="ltr">@${SHOP.instagram}</bdi></small></span></a>
  <a href="${map}" ${ext}>${ic('pin')}<span><b>العنوان</b><small>${SHOP.address}</small></span></a>
  ${SHOP.delivery ? `<div>${ic('truck')}<span><b>التوصيل</b><small>${SHOP.delivery}</small></span></div>` : ''}
  <div>${ic('clock')}<span><b>الدوام</b><small>${SHOP.hours}</small></span></div></div></div>`,

  item: x => { const more = ITEMS.filter(y => y !== x && y.img && y.c.some(c => x.c.includes(c))).slice(0, 4), est = x.w && price.sell;
  return `<div class="page"><a class="back" href="#jewellery">${ic('prev')}كل المجوهرات</a><div class="item"><div><div style="position:relative">${x.img ? `<div class="pic">${pic(x)}</div>` : `<a class="pic" href="${reel(x)}" ${ext}>${pic(x)}</a>`}${like(x)}</div></div>
  <div><h1>${esc(x.n)}</h1><dl><dt>الوزن</dt><dd>${weightText(x)}</dd>${x.w ? `<dt>بالمثقال</dt><dd>${num(x.w / 5)}</dd>` : ''}<dt>الأقسام</dt><dd>${x.c.join('، ')}</dd><dt>السعر</dt><dd>${est ? num(x.w / 5 * price.sell, 0) + ' دينار تقريباً، بدون أجور الصياغة' : 'حسب سعر اليوم، اسألنا'}</dd>${SHOP.delivery ? `<dt>التوصيل</dt><dd>${SHOP.delivery}</dd>` : ''}</dl>
  <div class="stackb"><a class="btn wa" href="${ask(x)}" ${ext}>${ic('wa')}استفسر عن هذه القطعة</a><a class="btn" href="${reel(x)}" ${ext}>${ic('play')}شاهد الفيديو الحقيقي</a><button class="btn line" data-copy="${reel(x)}">${ic('link')}انسخ رابط القطعة</button></div>${x.img && !x.real ? '<p class="note">الصورة توضيحية وليست صورة القطعة نفسها.</p>' : ''}</div></div>
  ${more.length ? `<section><div class="head"><h2>قطع قد تعجبك</h2></div><div class="grid">${more.map(y => card(y)).join('')}</div></section>` : ''}</div>` }
};

const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').trim();
function list() {
  const [a, b] = weight ? weight.split('-').map(Number) : [];
  const l = ITEMS.filter(x => (!cat || x.c.includes(cat)) && (!weight || (x.w >= a && x.w < b && x.w)) && norm(x.n + ' ' + x.c.join(' ')).includes(norm(q)));
  $('#list').innerHTML = l.length ? `<div class="grid">${l.map(x => card(x, 1)).join('')}</div>${showNote(l)}`
    : `<div class="empty"><p>ما لقينا قطعة بهذه المواصفات. اسألنا، يمكن تكون متوفرة بالمحل.</p><a class="btn wa" ${ext} href="${wa('السلام عليكم، أبحث عن قطعة: ')}">${ic('wa')}اطلب قطعة</a></div>`;
}
const val = s => parseFloat(s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,،٬\s]/g, '')) || 0;
function calc() {
  const [w, p, m] = ['w', 'p', 'm'].map(k => $('#k-' + k).value); store.set('mn-calc', { w, p, m });
  const W = val(w), P = val(p);
  $('#k-out').innerHTML = W > 0 && P > 0 ? `<b>${num(W * (P / 5 + val(m)), 0)} دينار</b>${num(W)} غم = ${num(W / 5)} مثقال. السعر تقريبي، والنهائي بالمحل.` : 'اكتب الوزن وسعر المثقال حتى يطلع السعر.';
}
async function spot() {
  try {
    if (!spotOz) { const r = await fetch('https://api.gold-api.com/price/XAU', { signal: AbortSignal.timeout(8000) }); spotOz = Number((await r.json()).price) || null }
    if (!spotOz) throw 0;
    if ($('#spot')) $('#spot').textContent = `سعر الأونصة عالمياً ${num(spotOz)} دولار، يعني غرام عيار 21 حوالي ${num(spotOz / 31.1035 * .875)} دولار`;
  } catch { if ($('#spot')) $('#spot').hidden = true }
}
// ===== سعر المحل =====
const token = () => store.get('mn-admin', '');
const when = d => new Date(d).toLocaleString('ar-IQ-u-nu-latn', { timeZone: 'Asia/Baghdad', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
const ok = n => typeof n === 'number' && n > 0 ? n : null;
const usePrice = p => {
  const fresh = p.updated && Date.now() - Date.parse(p.updated) < SHOP.priceMaxDays * 864e5;
  price = fresh ? { sell: ok(p.sell), buy: ok(p.buy), updated: p.sell || p.buy ? p.updated : null } : { sell: null, buy: null, updated: null };
};
async function loadPrice() {
  try {
    const r = await fetch('price.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' });
    if (!r.ok) return;
    usePrice(await r.json());
    if (price.updated && /^#(gold-price|item-)/.test(location.hash)) route(true);
  } catch {}
}
const gh = (path, o = {}) => fetch('https://api.github.com/repos/' + SHOP.repo + path, { ...o, cache: 'no-store', headers: { Authorization: 'Bearer ' + (o.token || token()), Accept: 'application/vnd.github+json' } });
const why = s => s === 401 ? 'الرمز غلط أو انتهت مدته.' : s === 403 || s === 404 ? 'الرمز ما عنده صلاحية التعديل على ملفات الموقع.' : s === 409 ? 'السعر تعدّل من جهاز ثاني بنفس الوقت. جرّب مرة ثانية.' : 'ما انحفظ. جرّب مرة ثانية.';
function preview() {
  const s = val($('#p-s').value), b = val($('#p-b').value);
  $('#p-out').textContent = s || b ? [s && `البيع: ${num(s / 5, 0)} دينار للغرام`, b && `الشراء: ${num(b / 5, 0)} دينار للغرام`].filter(Boolean).join('، ') : 'راح يظهر للزبائن: اتصل بنا';
}
let sure = '';
async function savePrice() {
  const S = $('#p-s').value, B = $('#p-b').value, s = val(S), b = val(B), msg = t => { if ($('#p-msg')) $('#p-msg').textContent = t };
  if ((S.trim() && !s) || (B.trim() && !b)) return msg('اكتب السعر أرقام فقط.');
  if ((s && s < 1e5) || (b && b < 1e5)) return msg('السعر قليل. اكتبه كامل بالدينار، مثلاً 700000 مو 700.');
  if (s && b && b > s) return msg('سعر الشراء أعلى من سعر البيع. تأكد من الخانتين.');
  const jump = (n, o) => n && o && Math.abs(n / o - 1) > .1, key = s + '/' + b;
  if ((jump(s, price.sell) || jump(b, price.buy)) && sure !== key) { sure = key; return msg('الفرق عن السعر السابق أكثر من 10%. إذا متأكد اضغط احفظ مرة ثانية.') }
  const btn = $('#p-go'); btn.disabled = true; msg('جاري الحفظ');
  try {
    const url = '/contents/' + SHOP.priceFile, g = await gh(url + '?ref=' + SHOP.branch);
    if (!g.ok && g.status !== 404) return msg(why(g.status));
    const data = { sell: s || null, buy: b || null, updated: new Date().toISOString() };
    const r = await gh(url, { method: 'PUT', body: JSON.stringify({ message: 'Update gold price', branch: SHOP.branch, content: btoa(JSON.stringify(data)), sha: g.ok ? (await g.json()).sha : undefined }) });
    if (!r.ok) return msg(why(r.status));
    usePrice(data); sure = ''; msg('انحفظ السعر. يظهر للزبائن خلال دقائق.');
  } catch { msg('ما قدرنا نوصل لخدمة الحفظ. تأكد من الإنترنت وجرّب مرة ثانية.') }
  finally { btn.disabled = false }
}
async function login() {
  const t = $('#t-in').value.trim(), m = $('#t-msg'), btn = $('#t-go'); if (!t) return;
  btn.disabled = true; m.textContent = 'جاري التحقق';
  try {
    const r = await gh('', { token: t });
    if (!r.ok) { m.textContent = why(r.status); return }
    if (!(await r.json()).permissions?.push) { m.textContent = why(403); return }
    store.set('mn-admin', t); if (location.hash === '#admin') route();
  } catch { m.textContent = 'ما قدرنا نوصل لخدمة الحفظ. تأكد من الإنترنت وجرّب مرة ثانية.' }
  finally { btn.disabled = false }
}
function favCount() { const b = $('#fav-n'); b.textContent = favs.length; b.hidden = !favs.length }
function route(first) {
  const h = location.hash.slice(1), x = h.startsWith('item-') && ITEMS.find(i => 'item-' + i.id === h), name = x ? 'item' : h !== 'item' && Object.hasOwn(pages, h) ? h : 'home';
  app.innerHTML = pages[name](x); $('#menu').close();
  document.querySelectorAll('#menu nav a').forEach(a => a.hash === '#' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (name === 'jewellery') list();
  if (name === 'gold-price') { calc(); spot() }
  if (name === 'admin' && token()) preview();
  scrollTo(0, 0); if (first !== true) app.focus({ preventScroll: true });
}
let tm; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 2200) };

$('#foot').innerHTML = `<div class="cols"><div><div class="brand">${SHOP.name}</div><p>${SHOP.full} للمجوهرات، ${SHOP.owner}</p></div>
<nav aria-label="روابط الموقع">${$('#menu nav').innerHTML}</nav>
<div><p><a href="tel:${SHOP.phone}"><bdi dir="ltr">${SHOP.phone}</bdi></a></p><p>${SHOP.address}</p><p><a href="${insta}" ${ext}><bdi dir="ltr">@${SHOP.instagram}</bdi> على إنستغرام</a></p><p><a href="#admin">دخول صاحب المحل</a></p></div></div>`;

document.addEventListener('click', e => {
  const t = e.target.closest('[data-cat],[data-fav],[data-rail],[data-copy]'); if (!t) return;
  if ('cat' in t.dataset) { cat = t.dataset.cat; weight = q = '' }
  if (t.dataset.fav) {
    const id = t.dataset.fav, on = !favs.includes(id); favs = on ? [...favs, id] : favs.filter(i => i !== id); store.set('mn-favs', favs); favCount();
    document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => b.setAttribute('aria-pressed', on)); toast(on ? 'انحفظت بالمفضلة' : 'انحذفت من المفضلة');
    if (location.hash === '#favorites') route();
  }
  if (t.dataset.rail) { const r = $('.rail'); r.scrollBy({ left: t.dataset.rail * r.clientWidth * .8, behavior: 'smooth' }) }
  if (t.dataset.copy) navigator.clipboard.writeText(t.dataset.copy).then(() => toast('انتسخ الرابط'), () => toast('ما انتسخ الرابط، افتح الفيديو وانسخه من هناك'));
});
app.addEventListener('input', e => {
  const i = e.target.id, v = e.target.value;
  if (i === 'f-cat') cat = v; if (i === 'f-w') weight = v; if (i === 'f-q') q = v;
  if (i.startsWith('f-')) list();
  if (i.startsWith('k-')) calc();
  if (i === 'p-s' || i === 'p-b') preview();
  if (i.startsWith('a-')) $('#a-go').href = wa(`السلام عليكم${$('#a-n').value ? '، أنا ' + $('#a-n').value : ''}\n${$('#a-q').value}`);
});
app.addEventListener('submit', e => { e.preventDefault(); ({ ask: () => $('#a-go').click(), 'p-form': savePrice, 't-form': login })[e.target.id]?.() });
app.addEventListener('click', e => { if (e.target.id === 'p-exit') { store.set('mn-admin', ''); route() } });
$('#menu-btn').onclick = () => $('#menu').showModal();
$('#menu-x').onclick = () => $('#menu').close();
$('#menu').onclick = e => { if (e.target.id === 'menu' || e.target.closest('a')) $('#menu').close() };
$('#theme-btn').onclick = () => { const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; store.set('mn-theme', t) };
const saved = store.get('mn-theme'); if (saved) document.documentElement.dataset.theme = saved;
addEventListener('hashchange', route);
favCount(); route(true); loadPrice();
}
