{
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = (n, d = 2) => n.toLocaleString('en-US', { maximumFractionDigits: d });
const ic = i => `<svg aria-hidden="true"><use href="#i-${i}"/></svg>`;
const wa = t => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t)}`;
const insta = `https://www.instagram.com/${SHOP.instagram}/`;
const reel = x => `https://www.instagram.com/reel/${encodeURIComponent(x.reel)}/`;
let ITEMS = [], settings = { cats: [], featured: null, look: {} };
// صور الواجهة: [الاسم، الوصف، الصورة الأصلية]
const LOOK = [['hero', 'الصورة الكبيرة أول الموقع', 'hero.webp'], ['story1', 'الصفحة الرئيسية، التعريف بالمحل (1)', 'cuff.webp'], ['story2', 'الصفحة الرئيسية، التعريف بالمحل (2)', 'set.webp'], ['about1', 'صفحة من نحن (1)', 'trio.webp'], ['about2', 'صفحة من نحن (2)', 'neck.webp']];
const HERO = { storyTitle: 'شركة مدينة النجوم، بقلب السوق الكبير', title: 'ذهب يليق بفرحتكم', text: 'أطقم وأساور وقلادات إيطالية وإماراتية من سوق النجف الكبير', story: 'محلنا بقيصرية عبد علي ناجي في النجف الأشرف. نعرض أطقم دوريكا وموناكو، وأساور وبتوت إيطالية، وقطع إماراتية مثل المرتعشة وكرسي جابر والتاج.' };
const look = k => settings.look[k] || LOOK.find(l => l[0] === k)[2];
const shopPic = k => `<img src="${src(look(k))}" data-f="${esc(look(k))}" width="800" height="960" loading="lazy" alt="${settings.look[k] ? 'من محل ' + SHOP.name : 'مجوهرات ذهب، صورة توضيحية'}">`;
const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('قيصرية عبد علي ناجي السوق الكبير النجف');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const ext = 'target="_blank" rel="noopener"';

let price = { sell: null, buy: null, updated: null };
let favs = store.get('mn-favs', []), cat = '', weight = '', q = '', spotOz = null;
const weightText = x => x.w ? num(x.w) + ' غم' : 'الوزن عند الاستفسار';
const ask = x => wa(`السلام عليكم، ${x.sold ? 'شفت هذه القطعة انباعت، أريد مثلها' : 'أستفسر عن'}: ${x.n}${x.w ? ` (${num(x.w)} غم)` : ''}\n${x.reel ? reel(x) : link(x)}`);

const cats = () => [...new Set([...settings.cats, ...ITEMS.flatMap(x => x.c)])];
const liveCats = () => cats().filter(c => ITEMS.some(x => x.c.includes(c))); // القسم الفارغ ما يظهر للزبون
const link = x => location.origin + location.pathname + '#item-' + x.id;
const fresh = {}; // صور انرفعت الآن وبعدها ما وصلت للموقع المنشور
const src = f => esc(fresh[f] || 'img/' + f);
const photo = (x, f) => `<img src="${src(f)}" data-f="${esc(f)}" width="800" height="960" loading="lazy" alt="${esc(x.n)}${x.demo ? '، صورة توضيحية' : ''}">`;
const soldTag = x => x.sold ? '<em class="sold">انباعت</em>' : '';
const pic = x => x.imgs.length ? photo(x, x.imgs[0]) : `<span class="vid"><i>${ic(x.reel ? 'play' : 'heart')}</i>${x.reel ? 'شاهد القطعة بالفيديو' : 'الصورة قريباً'}</span>`;
// السعر التقريبي: الذهب عيار 21 + أجور الموديل
const making = x => x.m ? x.per === 'piece' ? x.m : x.m * (x.w || 0) : 0;
const total = x => x.w && price.sell && (!x.k || x.k === 21) ? x.w / 5 * price.sell + making(x) : 0;
const like = x => `<button class="ic like" data-fav="${esc(x.id)}" aria-pressed="${favs.includes(x.id)}" aria-label="أضف ${esc(x.n)} إلى المفضلة">${ic('heart')}</button>`;
const card = (x, full) => `<article class="card"><div style="position:relative"><a class="pic" href="#item-${esc(x.id)}">${pic(x)}${soldTag(x)}</a>${like(x)}</div>
  <h3><a href="#item-${esc(x.id)}">${esc(x.n)}</a></h3><small>${weightText(x)}</small>
  ${full ? `<div class="row"><a class="btn wa" href="${ask(x)}" ${ext} aria-label="${x.sold ? 'اطلب مثل' : 'استفسر عن'} ${esc(x.n)} عبر واتساب">${ic('wa')}<span>${x.sold ? 'اطلب مثلها' : 'استفسر'}</span></a>${x.reel ? `<a class="btn line" href="${reel(x)}" ${ext} aria-label="فيديو ${esc(x.n)}">${ic('play')}<span>الفيديو</span></a>` : ''}</div>` : ''}</article>`;
const note = '<p class="note">بعض الصور توضيحية. القطعة الحقيقية تشوفها بفيديو إنستغرام المرفق معها.</p>';
const showNote = l => l.some(x => x.demo) ? note : '';
const catTiles = () => liveCats().map(c => `<a href="#jewellery" data-cat="${esc(c)}"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#c-${Object.hasOwn(CAT_ICONS, c) ? CAT_ICONS[c] : 5}"/></svg>${esc(c)}</a>`).join('') + `<a class="all" href="#jewellery" data-cat=""><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#c-5"/></svg>كل القطع</a>`;

const featured = () => settings.featured ? settings.featured.map(i => ITEMS.find(x => x.id === i)).filter(Boolean) : ITEMS.filter(x => x.imgs.length && !x.sold).slice(0, 10);
const visit = () => `<div class="dark"><h2>تفضلوا بزيارتنا</h2>
  <p>${ic('pin')}${SHOP.address}</p><p>${ic('clock')}${SHOP.hours}</p>
  <div class="row"><a class="btn" href="${map}" ${ext}>افتح الخريطة</a><a class="btn line" href="${SHOP.addressReel}" ${ext}>${ic('play')}فيديو الوصول للمحل</a></div></div>`;

const pages = {
  home: () => `
  <div class="hero${settings.look.hero ? ' own' : ''}"><img src="${src(look('hero'))}" data-f="${esc(look('hero'))}" alt="" fetchpriority="high"><div>
    <h1>${esc(settings.heroTitle || HERO.title)}</h1><p>${esc(settings.heroText || HERO.text)}</p>
    <div class="row"><a class="btn" href="#jewellery" data-cat="">تصفّح المجوهرات</a><a class="btn line" href="${wa('السلام عليكم')}" ${ext}>${ic('wa')}راسلنا واتساب</a></div></div></div>
  <div class="facts"><span>${ic('pin')}قيصرية عبد علي ناجي</span><span>${ic('clock')}${SHOP.hours}</span>${SHOP.delivery ? `<span>${ic('truck')}${SHOP.delivery}</span>` : ''}<span>${ic('phone')}<a href="tel:${SHOP.phone}"><bdi dir="ltr">${SHOP.phone}</bdi></a></span></div>
  ${featured().length ? `<section><div class="head"><h2>قطع مختارة</h2><div class="nav"><button class="ic" data-rail="1" aria-label="السابق">${ic('prev')}</button><button class="ic" data-rail="-1" aria-label="التالي">${ic('next')}</button></div></div>
    <div class="rail" tabindex="0" aria-label="قطع مختارة">${featured().map(x => card(x)).join('')}</div>${showNote(featured())}</section>` : ''}
  <section><div class="head"><h2>تسوّق حسب القسم</h2></div><div class="cats">${catTiles()}</div></section>
  <section class="story"><div><h2>${esc(settings.storyTitle || HERO.storyTitle)}</h2>
    <p>${esc(settings.storyText || HERO.story)}</p>
    <a class="btn" href="#about">تعرّف علينا</a></div>
    <div class="two">${shopPic('story1')}${shopPic('story2')}</div></section>
  <section><div class="head"><div><h2>قبل ما تشتري</h2><p>اعرف كيف ينحسب سعر القطعة والفرق بين العيارات.</p></div></div>
    <div class="row"><a class="btn line" href="#guide">دليل الذهب</a><a class="btn line" href="#gold-price">حاسبة السعر</a><a class="btn line" href="#questions">اسأل الصائغ</a></div></section>
  ${visit()}`,

  jewellery: () => `<div class="page"><h1>مجوهراتنا</h1><p class="lead">اختر القسم أو الوزن، واستفسر عن أي قطعة مباشرة.</p>
  <div class="filters"><label>القسم<select id="f-cat"><option value="">كل الأقسام</option>${liveCats().map(c => `<option ${c === cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
  <label>الوزن<select id="f-w">${[['', 'كل الأوزان'], ['0-40', 'أقل من 40 غم'], ['40-60', 'من 40 إلى 60 غم'], ['60-999', 'أكثر من 60 غم']].map(([v, t]) => `<option value="${v}" ${v === weight ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label>بحث<input id="f-q" type="search" placeholder="مثال: دوريكا" value="${esc(q)}"></label></div><div id="list"></div></div>`,

  favorites: () => { const l = ITEMS.filter(x => favs.includes(x.id)), on = l.filter(x => !x.sold); return `<div class="page"><h1>المفضلة</h1><p class="lead">القطع اللي حفظتها على هذا الجهاز.</p>
  ${l.length ? `<div class="grid">${l.map(x => card(x, 1)).join('')}</div><div class="mid">${on.length ? `<a class="btn wa" ${ext} href="${wa('السلام عليكم، أستفسر عن هذه القطع:\n' + on.map(x => `- ${x.n}${x.w ? ` (${num(x.w)} غم)` : ''} ${x.reel ? reel(x) : link(x)}`).join('\n'))}">${ic('wa')}استفسر عنها كلها</a>` : ''}</div>`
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

  about: () => `<div class="page"><div class="story"><div><h1>من نحن</h1><p>${SHOP.full} للمجوهرات في النجف الأشرف، بالسوق الكبير، قيصرية عبد علي ناجي.</p>
  <p>نعرض الذهب الإيطالي مثل دوريكا وموناكو، والقطع الإماراتية، والأساور والبتوت. القطع الجديدة ننزلها أول بأول على إنستغرام مع الوزن.</p>
  <div class="row"><a class="btn" href="${insta}" ${ext} data-insta aria-haspopup="dialog">${ic('insta')}تابعنا على إنستغرام</a><a class="btn line" href="#contact">تواصل معنا</a></div></div>
  <div class="two">${shopPic('about1')}${shopPic('about2')}</div></div>${visit()}</div>`,

  admin: () => { const t = token(); return `<div class="page narrow"><h1>إدارة المحل</h1><p class="lead">هذه الصفحة لصاحب المحل فقط.</p>
  ${t ? `<h2>سعر اليوم</h2><form id="p-form" class="stackb"><div class="calc" style="grid-template-columns:1fr 1fr;margin:0"><label>سعر البيع للمثقال بالدينار<input id="p-s" inputmode="decimal" autocomplete="off" value="${price.sell || ''}"></label>
    <label>سعر الشراء للمثقال بالدينار<input id="p-b" inputmode="decimal" autocomplete="off" value="${price.buy || ''}"></label></div>
    <output id="p-out"></output><button class="btn" id="p-go">احفظ السعر</button><p id="p-msg" role="status"></p></form>
    <p class="note">السعر لعيار 21، والمثقال 5 غرام. اترك الخانة فارغة إذا تريد يظهر "اتصل بنا".</p>
    <section><h2>الصفحة الرئيسية</h2><div class="ways" style="margin-top:16px"><a href="#look"><span><b>صور وكلام الواجهة</b><small>الصورة الكبيرة أول الموقع، والعنوان، وصور التعريف بالمحل</small></span></a><a href="#cats"><span><b>الأقسام</b><small>أضف، غيّر الاسم، رتّب، أو احذف</small></span></a><a href="#featured"><span><b>قطع مختارة</b><small>اختر القطع اللي تظهر أول الموقع ورتّبها</small></span></a></div></section>
    <section><div class="head"><div><h2>القطع</h2><p id="stock">${stock()}</p></div><a class="btn" href="#edit-new">أضف قطعة</a></div>
    <div class="ways">${ITEMS.map(adminRow).join('')}</div></section>
    <button class="btn line" id="p-exit" style="margin-top:32px">تسجيل الخروج من هذا الجهاز</button>`
  : `<form id="t-form" class="stackb"><label>رمز الدخول<input id="t-in" type="password" autocomplete="off" required></label><button class="btn" id="t-go">دخول</button><p id="t-msg" role="status"></p></form><p class="note">الرمز تكتبه مرة وحدة، وينحفظ على هذا الجهاز فقط.</p>`}</div>` },

  edit: x => { if (!token()) return pages.admin(); const y = x || { n: '', c: [], imgs: [], k: 21 }; return `<div class="page narrow"><a class="back" href="#admin">${ic('prev')}إدارة المحل</a><h1>${x ? 'تعديل القطعة' : 'قطعة جديدة'}</h1>
  <form id="e-form" class="stackb" novalidate><div class="group"><b>الصور</b><div id="e-pics"></div><label class="btn line" for="e-file">اختر صور من الموبايل</label><input id="e-file" class="hide" type="file" accept="image/*" multiple>
    <label class="tick"><input id="e-auto" type="checkbox" ${autoCut() ? 'checked' : ''}><span>شيل خلفية الصور تلقائياً</span></label><small>أول صورة هي الرئيسية. شوف الصورة قبل الحفظ وتأكد أن كل القطع موجودة.</small></div>
  <label>اسم القطعة<input id="e-n" maxlength="80" autocomplete="off" value="${esc(y.n)}" placeholder="مثال: طقم دوريكا"></label>
  <div class="calc" style="grid-template-columns:1fr 1fr;margin:0"><label>الوزن بالغرام<input id="e-w" inputmode="decimal" autocomplete="off" value="${y.w || ''}" placeholder="مثال: 42.5"></label>
  <label>العيار<select id="e-k">${[['', 'غير محدد'], [21, 21], [18, 18], [22, 22], [24, 24]].map(([v, t]) => `<option value="${v}" ${v === (y.k || '') ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label>أجور الصياغة بالدينار<input id="e-m" inputmode="decimal" autocomplete="off" value="${y.m || ''}" placeholder="اختياري"></label>
  <label>الأجور تنحسب<select id="e-per"><option value="gram">لكل غرام</option><option value="piece" ${y.per === 'piece' ? 'selected' : ''}>للقطعة كاملة</option></select></label></div>
  <output id="e-out"></output>
  <fieldset><legend>الأقسام</legend><div class="row">${cats().map(c => `<label class="chip"><input type="checkbox" name="cat" value="${esc(c)}" ${y.c.includes(c) ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div></fieldset>
  <label>قسم جديد (اختياري)<input id="e-c" maxlength="24" autocomplete="off" placeholder="مثال: تراجي"></label>
  <label>رابط فيديو إنستغرام (اختياري)<input id="e-r" dir="ltr" autocomplete="off" value="${x?.reel ? esc(reel(x)) : ''}"></label>
  <button class="btn" id="e-go">${x ? 'احفظ التعديل' : 'أضف القطعة للموقع'}</button><p id="e-msg" role="status"></p></form>
  ${x ? '<button class="btn line danger" id="e-del">احذف القطعة</button>' : ''}</div>` },

  look: () => token() ? `<div class="page narrow"><a class="back" href="#admin">${ic('prev')}إدارة المحل</a><h1>صور وكلام الواجهة</h1><p class="lead">اختر الصورة وشوف شكلها هنا، وبعدها اضغط احفظ.</p>
  <form id="l-form" class="stackb"><label>العنوان الكبير<input id="l-t" maxlength="50" autocomplete="off" value="${esc(settings.heroTitle || HERO.title)}"></label><label>الكلام تحت العنوان<textarea id="l-x" rows="2" maxlength="140">${esc(settings.heroText || HERO.text)}</textarea></label>
  <label>عنوان التعريف بالمحل<input id="l-h" maxlength="60" autocomplete="off" value="${esc(settings.storyTitle || HERO.storyTitle)}"></label><label>نص التعريف بالمحل<textarea id="l-s" rows="4" maxlength="400">${esc(settings.storyText || HERO.story)}</textarea></label>
  <div id="l-pics" class="stackb"></div><button class="btn" id="l-go">احفظ الواجهة</button><p id="s-msg" role="status"></p></form></div>` : pages.admin(),

  cats: () => token() ? `<div class="page narrow"><a class="back" href="#admin">${ic('prev')}إدارة المحل</a><h1>الأقسام</h1><p class="lead">الترتيب هنا هو نفسه بالموقع. القسم اللي ما بيه قطع ما يظهر للزبائن.</p>
  <div id="rows" class="ways"></div><div class="stackb"><button class="btn line" id="c-add">أضف قسم</button><button class="btn" id="c-go">احفظ الأقسام</button><p id="s-msg" role="status"></p></div></div>` : pages.admin(),

  featured: () => token() ? `<div class="page narrow"><a class="back" href="#admin">${ic('prev')}إدارة المحل</a><h1>قطع مختارة</h1><p class="lead">هذه القطع تظهر أول الصفحة الرئيسية بنفس هذا الترتيب.</p>
  <div id="rows" class="ways"></div><div class="stackb"><button class="btn" id="h-go">احفظ القطع المختارة</button><p id="s-msg" role="status"></p></div><section><h2>باقي القطع</h2><div id="rest" class="ways" style="margin-top:16px"></div></section></div>` : pages.admin(),

  contact: () => `<div class="page narrow"><h1>تواصل معنا</h1><p class="lead">راسلونا أو اتصلوا بينا، ونجاوبكم على كل استفساراتكم.</p><div class="ways">
  ${SHOP.contacts.map((c, i) => `<div class="person"><span class="grow"><b>${esc(c.name)}</b><small><bdi dir="ltr">${c.phone}</bdi></small></span><a class="btn ${i ? 'line' : ''}" href="tel:${c.phone}" aria-label="اتصل بـ ${esc(c.name)}">${ic('phone')}اتصال</a>${c.wa ? `<a class="btn wa" href="https://wa.me/964${c.phone.slice(1)}?text=${encodeURIComponent('السلام عليكم')}" ${ext} aria-label="واتساب ${esc(c.name)}">${ic('wa')}واتساب</a>` : ''}</div>`).join('')}
  <a href="${insta}" ${ext} data-insta aria-haspopup="dialog">${ic('insta')}<span><b>إنستغرام</b><small><bdi dir="ltr">@${SHOP.instagram}</bdi></small></span></a>
  <a href="${map}" ${ext}>${ic('pin')}<span><b>العنوان</b><small>${SHOP.address}</small></span></a>
  ${SHOP.delivery ? `<div>${ic('truck')}<span><b>التوصيل</b><small>${SHOP.delivery}</small></span></div>` : ''}
  <div>${ic('clock')}<span><b>الدوام</b><small>${SHOP.hours}</small></span></div></div></div>`,

  item: x => { const more = ITEMS.filter(y => y !== x && !y.sold && y.imgs.length && y.c.some(c => x.c.includes(c))).slice(0, 4), est = total(x);
  return `<div class="page"><a class="back" href="#jewellery">${ic('prev')}كل المجوهرات</a><div class="item"><div><div style="position:relative">${x.imgs.length > 1 ? `<div class="shots" tabindex="0" aria-label="صور ${esc(x.n)}">${x.imgs.map(f => `<div class="pic">${photo(x, f)}${soldTag(x)}</div>`).join('')}</div>` : x.imgs.length || !x.reel ? `<div class="pic">${pic(x)}${soldTag(x)}</div>` : `<a class="pic" href="${reel(x)}" ${ext}>${pic(x)}${soldTag(x)}</a>`}${like(x)}</div></div>
  <div><h1>${esc(x.n)}</h1><dl><dt>الوزن</dt><dd>${weightText(x)}</dd>${x.w ? `<dt>بالمثقال</dt><dd>${num(x.w / 5)}</dd>` : ''}${x.k ? `<dt>العيار</dt><dd>${x.k}</dd>` : ''}${x.c.length ? `<dt>الأقسام</dt><dd>${esc(x.c.join('، '))}</dd>` : ''}${x.sold ? '<dt>الحالة</dt><dd>انباعت</dd>' : `<dt>السعر</dt><dd>${est ? num(est, 0) + ' دينار تقريباً، ' + (x.m ? 'شامل أجور الصياغة' : 'بدون أجور الصياغة') : 'حسب سعر اليوم، اسألنا'}</dd>`}${SHOP.delivery ? `<dt>التوصيل</dt><dd>${SHOP.delivery}</dd>` : ''}</dl>
  <div class="stackb"><a class="btn wa" href="${ask(x)}" ${ext}>${ic('wa')}${x.sold ? 'اطلب قطعة مثلها' : 'استفسر عن هذه القطعة'}</a>${x.reel ? `<a class="btn" href="${reel(x)}" ${ext}>${ic('play')}شاهد الفيديو</a>` : ''}<button class="btn line" data-copy="${esc(link(x))}">${ic('link')}انسخ رابط القطعة</button></div>${x.demo ? '<p class="note">الصورة توضيحية وليست صورة القطعة نفسها.</p>' : ''}</div></div>
  ${more.length ? `<section><div class="head"><h2>قطع قد تعجبك</h2></div><div class="grid">${more.map(y => card(y)).join('')}</div></section>` : ''}</div>` }
};

// صف القطعة بصفحة الإدارة، ومعه زر البيع
const stock = () => { const k = ITEMS.filter(x => x.sold).length; return `${ITEMS.length} قطعة بالموقع${k ? `، منها ${k} انباعت` : ''}` };
const adminRow = x => `<div class="line-row"><a class="grow open" href="#edit-${esc(x.id)}"><span class="thumb">${x.imgs.length ? photo(x, x.imgs[0]) : ''}</span><span><b>${esc(x.n)}</b><small>${x.sold ? '<b class="gone">انباعت</b>' : ''}${weightText(x)}، ${x.m ? `الأجور ${num(x.m, 0)} ${x.per === 'piece' ? 'للقطعة' : 'للغرام'}` : 'بدون أجور محددة'}${x.demo ? '، صورة توضيحية' : ''}</small></span></a><button class="btn line" data-sold="${esc(x.id)}" aria-label="${x.sold ? 'رجّع للبيع' : 'علّم انباعت'}: ${esc(x.n)}">${x.sold ? 'رجّعها للبيع' : 'علّمها انباعت'}</button></div>`;
async function markSold(btn, id) {
  const sold = !ITEMS.find(x => x.id === id)?.sold, text = btn.textContent; btn.disabled = true; btn.textContent = 'جاري الحفظ';
  try {
    await commit((sold ? 'Mark sold ' : 'Mark available ') + id, async read => [['items.json', b64(listText((await read('items.json')).map(y => { if (y.id !== id) return y; const { sold: _, ...z } = y; return sold ? { ...z, sold } : z })))]]);
    const x = ITEMS.find(y => y.id === id); if (x) { if (sold) x.sold = true; else delete x.sold }
    toast(sold ? 'تعلّمت انباعت. تظهر للزبائن خلال دقائق' : 'رجعت للبيع. تظهر للزبائن خلال دقائق');
    if (x && btn.isConnected) { btn.closest('.line-row').outerHTML = adminRow(x); $('#stock').textContent = stock(); $(`[data-sold="${CSS.escape(id)}"]`).focus() }
  } catch (e) { toast(oops(e)); btn.disabled = false; btn.textContent = text }
}

const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').trim();
function list() {
  const [a, b] = weight ? weight.split('-').map(Number) : [];
  const l = ITEMS.filter(x => (!cat || x.c.includes(cat)) && (!weight || (x.w >= a && x.w < b && x.w)) && norm(x.n + ' ' + x.c.join(' ')).includes(norm(q))).sort((a, b) => !!a.sold - !!b.sold); // المباعة بآخر القائمة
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
  if (token()) try { return usePrice(JSON.parse(un64((await api(`/contents/${SHOP.folder}price.json?ref=${SHOP.branch}`)).content))) } catch {}
  try {
    const r = await fetch('price.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' });
    if (!r.ok) return;
    usePrice(await r.json());
  } catch {}
}
const gh = (path, o = {}) => fetch('https://api.github.com/repos/' + SHOP.repo + path, { ...o, cache: 'no-store', headers: { Authorization: 'Bearer ' + (o.token || token()), Accept: 'application/vnd.github+json' } });
const why = s => s === 401 ? 'الرمز غلط أو انتهت مدته.' : s === 403 || s === 404 ? 'الرمز ما عنده صلاحية التعديل على ملفات الموقع.' : s === 409 || s === 422 ? 'أكو تعديل من جهاز ثاني بنفس الوقت. جرّب مرة ثانية.' : 'ما انحفظ. جرّب مرة ثانية.';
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
    const data = { sell: s || null, buy: b || null, updated: new Date().toISOString() };
    await commit('Update gold price', () => [['price.json', b64(JSON.stringify(data))]]);
    usePrice(data); sure = ''; msg('انحفظ السعر. يظهر للزبائن خلال دقائق.');
  } catch (e) { msg(oops(e)) }
  finally { btn.disabled = false }
}

// ===== الحفظ: كل الملفات بعملية وحدة =====
const b64 = t => { const u = new TextEncoder().encode(t); let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s) };
const un64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
const oops = e => e.status ? why(e.status) : 'ما قدرنا نوصل لخدمة الحفظ. تأكد من الإنترنت وجرّب مرة ثانية.';
async function api(path, method, body) {
  const r = await gh(path, method && { method, body: JSON.stringify(body) });
  if (!r.ok) throw Object.assign(new Error(path), { status: r.status });
  return r.json();
}
// make(قراءة ملف) يرجع قائمة [مسار، محتوى base64 أو null للحذف]
async function commit(message, make) {
  const blobs = new Map();
  for (let n = 0; ; n++) {
    const head = (await api('/git/ref/heads/' + SHOP.branch)).object.sha;
    const files = await make(async f => JSON.parse(un64((await api(`/contents/${SHOP.folder}${f}?ref=${head}`)).content)));
    const tree = [];
    for (const [f, c] of files) {
      if (c && !blobs.has(c)) blobs.set(c, (await api('/git/blobs', 'POST', { content: c, encoding: 'base64' })).sha);
      tree.push({ path: SHOP.folder + f, mode: '100644', type: 'blob', sha: c ? blobs.get(c) : null });
    }
    const send = t => api('/git/trees', 'POST', { base_tree: head, tree: t });
    // إذا الصورة المطلوب حذفها محذوفة من قبل، نكمل بدونها
    const t = await send(tree).catch(e => { if (e.status === 422 && tree.some(x => !x.sha)) return send(tree.filter(x => x.sha)); throw e });
    const c = await api('/git/commits', 'POST', { message, tree: t.sha, parents: [head] });
    try { return await api('/git/refs/heads/' + SHOP.branch, 'PATCH', { sha: c.sha }) }
    catch (e) { if (n > 1 || ![409, 422].includes(e.status)) throw e }
  }
}

// ===== القطع =====
let editing = null, shots = [];
const clean = l => l.filter(x => x && x.id && x.n).map(x => ({ ...x, c: x.c || [], imgs: x.imgs || [] }));
const listText = l => '[\n' + l.map(x => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n';
async function loadItems() {
  if (token()) try { ITEMS = clean(JSON.parse(un64((await api(`/contents/${SHOP.folder}items.json?ref=${SHOP.branch}`)).content))); return } catch {}
  const r = await fetch('items.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' });
  if (!r.ok) throw 0;
  ITEMS = clean(await r.json());
}
async function loadSettings() {
  const use = s => { settings = { ...s, look: s.look || {}, cats: Array.isArray(s.cats) ? s.cats : [], featured: Array.isArray(s.featured) ? s.featured : null } };
  if (token()) try { return use(JSON.parse(un64((await api(`/contents/${SHOP.folder}settings.json?ref=${SHOP.branch}`)).content))) } catch {}
  try { const r = await fetch('settings.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' }); if (r.ok) use(await r.json()) } catch {}
}

// ===== الأقسام والقطع المختارة =====
let rows = [];
const redraw = () => location.hash === '#cats' ? drawCats() : drawFeatured();
const moves = (i, t) => `<span class="moves"><button class="ic" data-move="-1" data-i="${i}" ${i ? '' : 'disabled'} aria-label="ارفع ${esc(t)}">${ic('up')}</button><button class="ic" data-move="1" data-i="${i}" ${i < rows.length - 1 ? '' : 'disabled'} aria-label="نزّل ${esc(t)}">${ic('down')}</button></span>`;
function drawCats() {
  $('#rows').innerHTML = rows.map((c, i) => { const k = ITEMS.filter(x => x.c.includes(c.o)).length;
    return `<div class="line-row"><label>${k ? k + ' قطعة' : 'بدون قطع'}<input data-name="${i}" id="c-n${i}" maxlength="24" autocomplete="off" value="${esc(c.n)}" placeholder="اسم القسم"></label>${moves(i, c.n)}<button class="btn line" data-cut="${i}" aria-label="احذف قسم ${esc(c.n)}">احذف</button></div>` }).join('');
}
function drawFeatured() {
  const row = (x, end) => `<div class="line-row"><span class="thumb">${x.imgs.length ? photo(x, x.imgs[0]) : ''}</span><span class="grow"><b>${esc(x.n)}</b><small>${weightText(x)}</small></span>${end}</div>`;
  $('#rows').innerHTML = rows.map((id, i) => { const x = ITEMS.find(y => y.id === id); return row(x, moves(i, x.n) + `<button class="btn line" data-cut="${i}" aria-label="شيل ${esc(x.n)}">شيل</button>`) }).join('') || '<p class="note">ما اخترت أي قطعة. إذا حفظت هكذا، ينشال هذا القسم من الصفحة الرئيسية.</p>';
  $('#rest').innerHTML = ITEMS.filter(x => !rows.includes(x.id)).map(x => row(x, `<button class="btn line" data-pick="${esc(x.id)}" aria-label="اختر ${esc(x.n)}">اختر</button>`)).join('') || '<p class="note">كل القطع مختارة.</p>';
}
async function saveSettings(btn, message, make, done) {
  const say = t => { if ($('#s-msg')) $('#s-msg').textContent = t }, at = location.hash;
  btn.disabled = true; say('جاري الحفظ');
  try { await commit(message, make); done(); toast('انحفظ. يظهر للزبائن خلال دقائق'); if (location.hash === at) location.hash = 'admin' }
  catch (e) { say(oops(e)); btn.disabled = false }
}
function saveCats() {
  const names = rows.map(c => c.n.trim()), say = t => { $('#s-msg').textContent = t };
  if (names.some(n => !n)) return say('أكو قسم بدون اسم. اكتب اسمه أو احذفه.');
  if (new Set(names).size < names.length) return say('أكو قسمين بنفس الاسم.');
  const gone = cats().filter(c => !rows.some(y => y.o === c)), used = gone.filter(c => ITEMS.some(x => x.c.includes(c)));
  if (used.length && !confirm(`تحذف قسم ${used.join('، ')}؟ القطع نفسها تبقى بالموقع.`)) return;
  const to = new Map([...rows.filter(c => c.o).map(c => [c.o, c.n.trim()]), ...gone.map(c => [c, null])]);
  let next, set;
  saveSettings($('#c-go'), 'Update categories', async read => {
    next = (await read('items.json')).map(x => ({ ...x, c: [...new Set((x.c || []).map(c => to.has(c) ? to.get(c) : c).filter(Boolean))] }));
    set = { ...await read('settings.json'), cats: names };
    return [['items.json', b64(listText(next))], ['settings.json', b64(JSON.stringify(set))]];
  }, () => { ITEMS = clean(next); settings.cats = names; cat = '' });
}
function saveFeatured() {
  const pick = [...rows];
  saveSettings($('#h-go'), 'Update featured items', async read => [['settings.json', b64(JSON.stringify({ ...await read('settings.json'), featured: pick }))]], () => { settings.featured = pick });
}
let looks = {}; // صورة جديدة (data URL) أو null لإرجاع الأصلية
function drawLook() {
  $('#l-pics').innerHTML = LOOK.map(([k, t, d]) => { const own = k in looks ? looks[k] : settings.look[k];
    return `<div class="group look"><b>${t}</b><div class="${k === 'hero' ? 'wide' : 'tall'}"><img src="${looks[k] || src(own || d)}" ${looks[k] ? '' : `data-f="${esc(own || d)}"`} alt="${t}"></div>
    <div class="row"><label class="btn line" for="l-${k}">غيّر الصورة</label><input id="l-${k}" data-look="${k}" class="hide" type="file" accept="image/*">${own ? `<button type="button" class="btn line" data-back="${k}">رجّع الأصلية</button>` : ''}</div></div>` }).join('');
}
async function pickLook(k, file) {
  const m = $('#s-msg'), b = $('#l-go'); if (!file) return;
  b.disabled = true; m.textContent = 'جاري تجهيز الصورة';
  try { const u = await shrink(file, k === 'hero' ? 2000 : 1200); if (!$('#l-pics')) return; looks[k] = u; drawLook(); m.textContent = 'الصورة جاهزة. اضغط احفظ الواجهة.' }
  catch { m.textContent = 'ما انفتحت الصورة. جرّب صورة JPG أو PNG.' }
  b.disabled = false;
}
function saveLook() {
  const t = $('#l-t').value.trim(), x = $('#l-x').value.trim(), y = $('#l-s').value.trim(), h = $('#l-h').value.trim(), stamp = Date.now().toString(36), mine = { ...looks }; let set, add;
  saveSettings($('#l-go'), 'Update home page look', async read => {
    set = { ...await read('settings.json') }; const old = set.look || {}, next = { ...old }, files = []; add = {};
    for (const [k, u] of Object.entries(mine)) {
      if (old[k]) files.push(['img/' + old[k], null]);
      delete next[k];
      if (u) { next[k] = `u-look-${k}-${stamp}.jpg`; add[next[k]] = u; files.push(['img/' + next[k], u.split(',')[1]]) }
    }
    set.look = next; delete set.heroTitle; delete set.heroText; delete set.storyText; delete set.storyTitle;
    if (t && t !== HERO.title) set.heroTitle = t;
    if (x && x !== HERO.text) set.heroText = x;
    if (y && y !== HERO.story) set.storyText = y;
    if (h && h !== HERO.storyTitle) set.storyTitle = h;
    return [['settings.json', b64(JSON.stringify(set))], ...files];
  }, () => { Object.assign(fresh, add); settings.look = set.look; settings.heroTitle = set.heroTitle; settings.heroText = set.heroText; settings.storyText = set.storyText; settings.storyTitle = set.storyTitle });
}
function drawShots() {
  $('#e-pics').innerHTML = shots.map((s, i) => `<div class="thumb big"><img src="${s.url || src(s.f)}" data-f="${esc(s.f || '')}" alt="صورة ${i + 1}">${demo(s) ? '' : s.mask ? `<button type="button" data-touch="${i}">عدّل القص</button><button type="button" data-orig="${i}">رجّع الخلفية</button>` : `<button type="button" data-clear="${i}">شيل الخلفية</button>`}${i ? `<button type="button" data-first="${i}">خليها الرئيسية</button>` : '<span>الرئيسية</span>'}<button type="button" data-drop="${i}">احذف</button></div>`).join('');
}
// تصغير الصورة قبل الرفع، وهذا هم يشيل معلومات الموقع الجغرافي منها
async function shrink(file, max = 1500) {
  const url = URL.createObjectURL(file), im = new Image();
  try {
    im.src = url; await im.decode();
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .84);
  } finally { URL.revokeObjectURL(url) }
}
// ===== إزالة الخلفية =====
let cutter; const cutLib = () => cutter ||= import('./cut.js?v=12').catch(e => { cutter = null; throw e });
const autoCut = () => store.get('mn-cut', true);
async function toCanvas(url) {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.src = url; await im.decode();
  const k = Math.min(1, 1500 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
  c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, c.width, c.height); return c;
}
// يرجع true إذا انشالت الخلفية. إذا ما نجحت، تبقى الصورة الأصلية
async function clearBack(s) {
  const lib = await cutLib(), from = s.orig || s.url || (fresh[s.f] || 'img/' + s.f);
  const im = await toCanvas(from).catch(e => { if (!s.f || s.url) throw e; return toCanvas(`https://raw.githubusercontent.com/${SHOP.repo}/${SHOP.branch}/${SHOP.folder}img/${encodeURIComponent(s.f)}`) });
  const mask = await lib.cut(im), url = mask && lib.place(im, mask); if (!url) return false;
  s.orig = s.url || im.toDataURL('image/jpeg', .9); s.was = s.f; s.f = null; s.url = url; s.mask = mask; return true;
}
async function clearOne(i) {
  const s = shots[i], msg = t => { if ($('#e-msg')) $('#e-msg').textContent = t }; $('#e-go').disabled = true; msg('جاري إزالة الخلفية. أول مرة تاخذ وقت أكثر.');
  try { msg(await clearBack(s) ? 'انشالت الخلفية. إذا نقص شي من القطعة اضغط عدّل القص.' : 'ما قدرت أفرّق القطعة عن الخلفية بهذه الصورة. جرّب صورة أقرب.') }
  catch { msg('ما اشتغلت إزالة الخلفية. تأكد من الإنترنت وجرّب مرة ثانية.') }
  if ($('#e-pics')) { drawShots(); $('#e-go').disabled = false }
}
function keepBack(i) { const s = shots[i]; if (s.was) { s.f = s.was; s.url = undefined } else s.url = s.orig; s.mask = s.orig = s.was = null; drawShots() }
// تعديل القص بالإصبع
let touch = null;
async function openTouch(i) {
  const s = shots[i], im = await toCanvas(s.orig), v = $('#cut-c'); v.width = im.width; v.height = im.height;
  touch = { s, im, mask: s.mask.slice(), back: [], mode: 'keep', last: null }; $('#cut').showModal(); setMode('keep'); paint();
}
const setMode = m => { touch.mode = m; document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)) };
function paint(x0 = 0, y0 = 0, x1 = touch.im.width, y1 = touch.im.height) {
  const { im, mask } = touch, g = $('#cut-c').getContext('2d'); x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(im.width, Math.ceil(x1)); y1 = Math.min(im.height, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return;
  const p = im.getContext('2d').getImageData(x0, y0, x1 - x0, y1 - y0), d = p.data;
  for (let j = y0, k = 0; j < y1; j++) for (let i = x0; i < x1; i++, k += 4) { const a = .2 + .8 * mask[j * im.width + i] / 255; d[k] = d[k] * a + 251 * (1 - a); d[k + 1] = d[k + 1] * a + 245 * (1 - a); d[k + 2] = d[k + 2] * a + 234 * (1 - a) }
  g.putImageData(p, x0, y0);
}
function stroke(e) {
  const v = $('#cut-c'), b = v.getBoundingClientRect(), k = v.width / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k, r = $('#cut-r').value * k, { im, mask, mode, last } = touch, W = im.width, to = mode === 'keep' ? 255 : 0;
  const [lx, ly] = last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / (r / 3)));
  for (let q = 0; q <= n; q++) { const cx = lx + (x - lx) * q / n, cy = ly + (y - ly) * q / n;
    for (let j = Math.max(0, Math.ceil(cy - r)); j < Math.min(im.height, cy + r); j++) for (let i = Math.max(0, Math.ceil(cx - r)); i < Math.min(W, cx + r); i++) {
      const f = Math.min(1, (r - Math.hypot(i - cx, j - cy)) / Math.max(1, r * .2)); if (f > 0) { const o = mask[j * W + i], t = to ? 255 * f : 255 * (1 - f); mask[j * W + i] = to ? Math.max(o, t) : Math.min(o, t) } } }
  paint(Math.min(x, lx) - r, Math.min(y, ly) - r, Math.max(x, lx) + r, Math.max(y, ly) + r); touch.last = [x, y];
}
$('#cut-c').onpointerdown = e => { e.preventDefault(); if (touch.last) return; e.target.setPointerCapture(e.pointerId); touch.back.push(touch.mask.slice()); if (touch.back.length > 8) touch.back.shift(); stroke(e) };
$('#cut-c').onpointermove = e => { if (touch?.last && e.isPrimary) stroke(e) };
$('#cut-c').onpointerup = $('#cut-c').onpointercancel = () => { if (touch) touch.last = null };
$('#cut').onclick = async e => {
  const { id, dataset: d } = e.target; if (d.mode) setMode(d.mode);
  if (id === 'cut-undo' && touch.back.length) { touch.mask = touch.back.pop(); paint() }
  if (id === 'cut-x') $('#cut').close();
  if (id === 'cut-ok') { const url = (await cutLib()).place(touch.im, touch.mask); if (!url) return toast('ما بقى شي من القطعة. اضغط تراجع'); touch.s.url = url; touch.s.mask = touch.mask; $('#cut').close(); drawShots() }
};
$('#cut').onclose = () => { touch = null };

async function addShots(files) {
  const msg = $('#e-msg'), auto = $('#e-auto').checked; let bad = 0, extra = 0, kept = 0, fail = 0;
  $('#e-go').disabled = true; msg.textContent = 'جاري تجهيز الصور';
  for (const f of files) {
    if (shots.filter(s => !demo(s)).length >= 6) { extra++; continue }
    try { const url = await shrink(f); if (editing?.demo) shots = shots.filter(s => !demo(s)); const s = { url }; shots.push(s); if (auto && !fail) { msg.textContent = 'جاري إزالة الخلفية. أول مرة تاخذ وقت أكثر.'; try { if (!await clearBack(s)) kept++ } catch { fail++ } if (!$('#e-pics')) return; drawShots() } } catch { bad++ }
  }
  if (!$('#e-pics')) return;
  drawShots(); $('#e-go').disabled = false;
  msg.textContent = bad ? 'أكو صورة ما انفتحت. جرّب صورة JPG أو PNG.' : extra ? 'الحد 6 صور لكل قطعة.' : fail ? 'انضافت الصورة، بس ما اشتغلت إزالة الخلفية. جرّب زر شيل الخلفية.' : kept ? 'أكو صورة ما قدرت أفرّق القطعة عن خلفيتها، فبقت مثل ما هي.' : auto ? 'انشالت الخلفية. إذا نقص شي من القطعة اضغط عدّل القص.' : '';
}
const demo = s => editing?.demo && s.f;
function readForm() {
  const v = i => $('#e-' + i).value.trim(), w = val(v('w')), m = val(v('m')), r = v('r');
  const reelId = r ? (r.match(/\/(?:reels?|p|tv)\/([\w-]+)/) || r.match(/^([\w-]{6,})$/) || [])[1] : '';
  const c = [...document.querySelectorAll('[name=cat]:checked')].map(e => e.value); if (v('c') && !c.includes(v('c'))) c.push(v('c'));
  const x = { id: editing?.id || 'p' + Date.now().toString(36), n: v('n'), w: w > 0 ? w : null, c };
  if (v('k')) x.k = +v('k');
  if (m > 0) { x.m = m; x.per = v('per') }
  if (reelId) x.reel = reelId;
  const err = !x.n ? 'اكتب اسم القطعة.' : v('w') && !(w > 0) ? 'الوزن لازم يكون رقم.' : w > 5000 ? 'الوزن كبير جداً. تأكد أنه بالغرام.' : v('m') && !(m > 0) ? 'الأجور لازم تكون رقم.' : r && !reelId ? 'رابط الفيديو مو صحيح. انسخه من إنستغرام مثل ما هو.' : '';
  return { x, err };
}
function editPreview() {
  const { x } = readForm(), t = total(x);
  $('#e-out').innerHTML = t ? `<b>${num(t, 0)} دينار</b>هذا السعر يظهر للزبون، ${x.m ? `منه ${num(making(x), 0)} أجور` : 'بدون أجور'}` : !x.w ? 'اكتب الوزن حتى ينحسب السعر.' : !price.sell ? 'اكتب سعر اليوم أولاً حتى ينحسب السعر.' : 'السعر ينحسب لعيار 21 فقط. لهذه القطعة يظهر للزبون: اسألنا.';
}
async function saveItem() {
  const msg = t => { if ($('#e-msg')) $('#e-msg').textContent = t }, { x, err } = readForm(), old = editing, mine = shots.map(({ f, url }) => ({ f, url }));
  if (err) return msg(err);
  if (!mine.length && !x.reel) return msg('أضف صورة أو رابط فيديو حتى يشوف الزبون القطعة.');
  const btn = $('#e-go'); btn.disabled = true; msg('جاري الحفظ. لا تغلق الصفحة.');
  try {
    mine.forEach((s, i) => { if (!s.f) s.f = `u-${x.id}-${Date.now().toString(36)}${i}.jpg` });
    x.imgs = mine.map(s => s.f); if (old?.demo && mine.some(s => !s.url)) x.demo = true;
    let next;
    await commit((old ? 'Edit item ' : 'Add item ') + x.id, async read => {
      const l = await read('items.json'), i = l.findIndex(y => y.id === x.id);
      next = i < 0 ? [x, ...l] : l.map(y => y.id === x.id ? { ...x, ...(y.sold && { sold: true }) } : y);
      return [['items.json', b64(listText(next))], ...mine.filter(s => s.url).map(s => ['img/' + s.f, s.url.split(',')[1]]),
        ...(old?.imgs || []).filter(f => f.startsWith('u-') && !x.imgs.includes(f)).map(f => ['img/' + f, null])];
    });
    mine.forEach(s => { if (s.url) fresh[s.f] = s.url });
    ITEMS = clean(next); toast(old ? 'انحفظ التعديل' : 'انضافت القطعة. تظهر للزبائن خلال دقائق'); if (/^#edit-/.test(location.hash)) location.hash = 'admin';
  } catch (e) { msg(oops(e)); btn.disabled = false }
}
async function removeItem() {
  const x = editing; if (!x || !confirm(`تحذف "${x.n}" من الموقع؟`)) return;
  const btn = $('#e-del'), msg = $('#e-msg'); btn.disabled = $('#e-go').disabled = true; msg.textContent = 'جاري الحذف';
  try {
    let next;
    await commit('Remove item ' + x.id, async read => { next = (await read('items.json')).filter(y => y.id !== x.id); return [['items.json', b64(listText(next))], ...x.imgs.filter(f => f.startsWith('u-')).map(f => ['img/' + f, null])] });
    ITEMS = clean(next); favs = favs.filter(i => i !== x.id); store.set('mn-favs', favs); favCount(); toast('انحذفت القطعة'); location.hash = 'admin';
  } catch (e) { msg.textContent = oops(e); btn.disabled = $('#e-go').disabled = false }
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
  const h = location.hash.slice(1), x = h.startsWith('item-') && ITEMS.find(i => 'item-' + i.id === h), ed = h.startsWith('edit-') && (h === 'edit-new' ? 'new' : ITEMS.find(i => 'edit-' + i.id === h)), name = x ? 'item' : ed ? 'edit' : h.startsWith('edit-') ? 'admin' : h !== 'item' && h !== 'edit' && Object.hasOwn(pages, h) ? h : 'home';
  editing = ed && ed !== 'new' ? ed : null; app.innerHTML = pages[name](x || editing); $('#menu').close(); $('#insta').close();
  document.querySelectorAll('#menu nav a').forEach(a => a.hash === '#' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (name === 'jewellery') list();
  if (name === 'gold-price') { calc(); spot() }
  if (name === 'admin' && token()) preview();
  if (name === 'look' && token()) { looks = {}; drawLook() }
  if (name === 'cats' && token()) { rows = cats().map(c => ({ o: c, n: c })); drawCats() }
  if (name === 'featured' && token()) { rows = featured().map(x => x.id); drawFeatured() }
  if (name === 'edit' && token()) { shots = (editing?.imgs || []).map(f => ({ f })); drawShots(); editPreview() }
  $('#chat-btn').hidden = !!token() && ['admin', 'edit', 'look', 'cats', 'featured'].includes(name); if ($('#chat-btn').hidden) $('#chat').close();
  scrollTo(0, 0); if (first !== true) app.focus({ preventScroll: true });
}
let tm; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 2200) };

$('#foot').innerHTML = `<div class="cols"><div><div class="brand">${SHOP.name}</div><p>${SHOP.full} للمجوهرات</p></div>
<nav aria-label="روابط الموقع">${$('#menu nav').innerHTML}</nav>
<div>${SHOP.contacts.map(c => `<p><a href="tel:${c.phone}">${esc(c.name)} <bdi dir="ltr">${c.phone}</bdi></a></p>`).join('')}<p>${SHOP.address}</p><p><a href="${insta}" ${ext} data-insta aria-haspopup="dialog"><bdi dir="ltr">@${SHOP.instagram}</bdi> على إنستغرام</a></p><p><a href="#admin">دخول صاحب المحل</a></p></div></div>`;

document.addEventListener('click', e => {
  const t = e.target.closest('[data-cat],[data-fav],[data-rail],[data-copy]'); if (!t) return;
  if ('cat' in t.dataset) { cat = t.dataset.cat; weight = q = '' }
  if (t.dataset.fav) {
    const id = t.dataset.fav, on = !favs.includes(id); favs = on ? [...favs, id] : favs.filter(i => i !== id); store.set('mn-favs', favs); favCount();
    document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => b.setAttribute('aria-pressed', on)); toast(on ? 'انحفظت بالمفضلة' : 'انحذفت من المفضلة');
    if (location.hash === '#favorites') route();
  }
  if (t.dataset.rail) { const r = $('.rail'); r.scrollBy({ left: t.dataset.rail * r.clientWidth * .8, behavior: 'smooth' }) }
  if (t.dataset.copy) navigator.clipboard.writeText(t.dataset.copy).then(() => toast('انتسخ الرابط'), () => toast('ما انتسخ الرابط. انسخه من شريط المتصفح'));
});
app.addEventListener('input', e => {
  const i = e.target.id, v = e.target.value;
  if (e.target.dataset.name) rows[e.target.dataset.name].n = v;
  if (i === 'f-cat') cat = v; if (i === 'f-w') weight = v; if (i === 'f-q') q = v;
  if (i.startsWith('f-')) list();
  if (i.startsWith('k-')) calc();
  if (i === 'p-s' || i === 'p-b') preview();
  if (/^e-[wkm]$|^e-per$/.test(i)) editPreview();
  if (i.startsWith('a-')) $('#a-go').href = wa(`السلام عليكم${$('#a-n').value ? '، أنا ' + $('#a-n').value : ''}\n${$('#a-q').value}`);
});
app.addEventListener('submit', e => { e.preventDefault(); ({ ask: () => $('#a-go').click(), 'p-form': savePrice, 't-form': login, 'e-form': saveItem, 'l-form': saveLook })[e.target.id]?.() });
app.addEventListener('change', e => { if (e.target.dataset.look) return pickLook(e.target.dataset.look, e.target.files[0]); if (e.target.id === 'e-auto') store.set('mn-cut', e.target.checked); if (e.target.id === 'e-file') { const l = [...e.target.files]; e.target.value = ''; addShots(l) } });
app.addEventListener('click', e => {
  const { id, dataset: d } = e.target;
  if (id === 'p-exit') { store.set('mn-admin', ''); route() }
  if (id === 'e-del') removeItem();
  const up = e.target.closest('[data-move]')?.dataset;
  if (up) { const i = +up.i, j = i + +up.move; [rows[i], rows[j]] = [rows[j], rows[i]]; redraw(); (document.querySelector(`[data-i="${j}"][data-move="${up.move}"]:not(:disabled)`) || document.querySelector(`[data-i="${j}"][data-move]:not(:disabled)`))?.focus() }
  if (d.back) { looks[d.back] = null; drawLook() }
  if (d.cut) { rows.splice(d.cut, 1); redraw() }
  if (d.pick) { rows.push(d.pick); redraw() }
  if (id === 'c-add') { rows.push({ o: null, n: '' }); redraw(); $('#rows').lastElementChild.querySelector('input').focus() }
  if (id === 'c-go') saveCats();
  if (id === 'h-go') saveFeatured();
  if (d.sold) markSold(e.target, d.sold);
  if (d.drop) { shots.splice(d.drop, 1); drawShots() }
  if (d.clear) clearOne(+d.clear);
  if (d.orig) keepBack(+d.orig);
  if (d.touch) openTouch(+d.touch);
  if (d.first) { shots.unshift(...shots.splice(d.first, 1)); drawShots() }
});
// الصورة الجديدة تحتاج دقائق حتى توصل للموقع، فنجيبها من المصدر
document.addEventListener('error', e => { const i = e.target, f = i.dataset?.f; if (f && !i.dataset.r) { i.dataset.r = 1; i.src = `https://raw.githubusercontent.com/${SHOP.repo}/${SHOP.branch}/${SHOP.folder}img/${encodeURIComponent(f)}` } }, true);
$('#insta-list').innerHTML = SHOP.instagrams.map(u => `<a href="https://www.instagram.com/${encodeURIComponent(u)}/" ${ext}>${ic('insta')}<bdi dir="ltr">@${esc(u)}</bdi></a>`).join('');
document.addEventListener('click', e => { if (e.target.closest('[data-insta]')) { e.preventDefault(); $('#insta').showModal() } });
$('#insta-x').onclick = () => $('#insta').close();
$('#insta').onclick = e => { if (e.target.id === 'insta' || e.target.closest('#insta-list a')) $('#insta').close() };
// ===== مساعد المحل =====
const chat = $('#chat'), log = $('#chat-log');
const bubble = (html, me) => { const e = document.createElement('div'); e.className = me ? 'me' : 'bot'; e.innerHTML = html; log.append(e); return e };
function answer(text) {
  const r = shopReply(text, { items: ITEMS, sell: price.sell, buy: price.buy, total, shop: SHOP, map });
  const row = x => `<a class="hit" href="#item-${esc(x.id)}"><span class="thumb">${x.imgs.length ? photo(x, x.imgs[0]) : ''}</span><span><b>${esc(x.n)}</b><small>${x.sold ? 'انباعت' : weightText(x) + (total(x) ? `، ${num(total(x), 0)} دينار${x.m ? '' : ' بدون الأجور'}` : '')}</small></span></a>`;
  return r.t.map(t => `<p>${esc(t)}</p>`).join('') + r.items.map(row).join('')
    + (r.links.length || r.wa ? `<div class="row">${r.links.map(l => `<a class="btn line" href="${esc(l.href)}" ${l.out || l.insta ? ext : ''} ${l.insta ? 'data-insta' : ''}>${esc(l.label)}</a>`).join('')}${r.wa ? `<a class="btn wa" ${ext} href="${esc(wa('السلام عليكم، ' + text))}">${ic('wa')}اسأل بواتساب</a>` : ''}</div>` : '');
}
function send(text) {
  text = text.trim(); if (!text) return;
  bubble(`<p>${esc(text)}</p>`, 1); const e = bubble(answer(text)); $('#chat-in').value = '';
  log.scrollTo({ top: e.previousElementSibling.offsetTop - log.offsetTop - 12, behavior: 'smooth' });
}
$('#chat-btn').onclick = () => {
  if (!log.children.length) bubble(`<p>أهلاً بيك ب${SHOP.full}. أني مساعد تلقائي، اسألني عن الأسعار والقطع والمحل.</p><div class="row">${['شكد سعر الذهب اليوم؟', 'شنو القطع المتوفرة؟', 'وين المحل؟', 'عدكم توصيل؟'].map(q => `<button class="btn line" data-q="${q}">${q}</button>`).join('')}</div>`);
  chat.show(); $('#chat-btn').classList.add('off'); if (matchMedia('(hover:hover)').matches) $('#chat-in').focus();
};
chat.onclose = () => { $('#chat-btn').classList.remove('off'); $('#chat-btn').focus({ preventScroll: true }) };
chat.onkeydown = e => { if (e.key === 'Escape') chat.close() };
chat.onclick = e => { const t = e.target.closest('[data-q],a'); if (e.target.closest('#chat-x')) return chat.close(); if (t?.dataset.q) send(t.dataset.q); else if (t?.getAttribute('href').startsWith('#') && innerWidth <= 560) chat.close() };
$('#chat-form').onsubmit = e => { e.preventDefault(); send($('#chat-in').value) };
// لوحة المفاتيح بالموبايل ما تغطي خانة الكتابة
const fit = () => { const v = visualViewport; chat.style.setProperty('--kb', Math.max(0, innerHeight - v.height - v.offsetTop) + 'px'); chat.style.setProperty('--vh', v.height + 'px') };
if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); fit() }
$('#menu-btn').onclick = () => $('#menu').showModal();
$('#menu-x').onclick = () => $('#menu').close();
$('#menu').onclick = e => { if (e.target.id === 'menu' || e.target.closest('a')) $('#menu').close() };
$('#theme-btn').onclick = () => { const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; store.set('mn-theme', t) };
const saved = store.get('mn-theme'); if (saved) document.documentElement.dataset.theme = saved;
async function boot() {
  app.innerHTML = '<p class="page lead">جاري التحميل</p>';
  try { await Promise.all([loadItems(), loadPrice(), loadSettings()]) }
  catch { app.innerHTML = `<div class="page"><div class="empty"><p>ما انفتحت قائمة القطع. تأكد من الإنترنت وجرّب مرة ثانية.</p><button class="btn" id="again">جرّب مرة ثانية</button><a class="btn wa" ${ext} href="${wa('السلام عليكم')}">${ic('wa')}راسلنا واتساب</a></div></div>`; $('#again').onclick = boot; return }
  favs = favs.filter(i => ITEMS.some(x => x.id === i)); favCount(); addEventListener('hashchange', route); route(true);
}
boot();
}
