// ===== مساعد المحل: أجوبة تلقائية من معلومات الموقع، بدون ذكاء اصطناعي =====
// shopReply(السؤال، المعلومات) يرجع { t: أسطر الجواب، items، links، wa }
const shopNorm = s => String(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ىی]/g, 'ي').replace(/ة/g, 'ه').replace(/[گک]/g, 'ك').replace(/چ/g, 'ج')
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/(\d)[,،٬](?=\d{3}(?!\d))/g, '$1').replace(/[^\p{L}\p{N}.]+/gu, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
// كل نوع ومرادفاته، حتى "محبس" و"خاتم" يطلعون نفس النتيجة
const SHOP_KINDS = [['أطقم', /طقم|طقوم|اطقم|سيت|عقد و سوار/], ['أساور', /سوار|اساور|معضد|معاضد/], ['قلادات', /قلاد|سلسل|سلاسل|عقد/], ['محابس', /محبس|محابس|خاتم|خواتم|حلقه/], ['تراجي', /تراجي|ترجيه|تراكي|اقراط/], ['بتوت', /بتوت|(^| )(ال)?بته?( |$)/], ['خلاخل', /خلخال|خلاخل|حجول/], ['ساعات', /ساعه (ذهب|رولكس|نسائ|رجال)|رولكس/], ['ليرات وسبائك', /ليره|ليرات|سبيك|سبائك|اونص/]];
function shopReply(text, { items, sell, buy, total, shop, map }) {
  const s = shopNorm(text), has = r => r.test(s), n = (v, d = 2) => v.toLocaleString('en-US', { maximumFractionDigits: d });
  const D = '(\\d+(?:\\.\\d+)?)', get = r => { const m = s.match(new RegExp(r)); return m ? +m[1] : 0 };
  const half = has(/مليون(ين)? ونص|ملايين ونص|مثقال(ين)? ونص|غرام ونص/) ? .5 : 0;
  const mith = has(/مثقالين/) ? 2 + half : get(D + ' ?(?:مثقال|مثاقيل)') ? get(D + ' ?(?:مثقال|مثاقيل)') + half : has(/نص مثقال/) ? .5 : has(/مثقال ونص/) ? 1.5 : 0;
  const grams = mith * 5 || get(D + ' ?(?:غم|غرام|كرام|جرام|غ(?: |$)|g)') + (has(/غرام ونص/) ? half : 0);
  const money = has(/مليونين/) ? (2 + half) * 1e6 : get(D + ' ?(?:مليون|ملايين)') ? (get(D + ' ?(?:مليون|ملايين)') + half) * 1e6 : has(/(^| )[بل]?ال?مليون/) ? (1 + half) * 1e6 : get(D + ' ?الف') * 1e3 || get('(?:^| )(\\d{6,9})(?: |$)');
  const asksPrice = has(/سعر|اسعار|شكد|شكثر|بيش|بكم|بجم|(^| )(كم|جم)( |$)|يطلع|يسوي|احسب|يكلف/);
  const say = (t, o = {}) => ({ t: [].concat(t), items: [], links: [], ...o });
  const guide = { label: 'دليل الذهب', href: '#guide' }, calcLink = { label: 'حاسبة السعر', href: '#gold-price' };
  const noPrice = 'سعر اليوم بعده ما منزل بالموقع. راسلنا واتساب ونعطيك السعر هسه.';
  if (!s) return say('اكتب سؤالك، مثلاً: شكد سعر الذهب اليوم؟');

  // أشياء يحددها المحل، فما نخمّن بيها
  if (has(/قسط|تقسيط|اقساط|ارجاع|ارجع|ترجيع|استرجاع|ابدل|تبديل|استبدال|ضمان|عربون|(^| )(ال)?دفع|فيزا|ماستر|كي كارد|زين كاش|خصم|تخفيض|حجز|احجز|صلح|تصليح|نقش|حفر|فاتوره|تفصيل|جمله/)) return say('هذا الموضوع يجاوبك عليه المحل مباشرة، حتى تاخذ جواب أكيد. اضغط واتساب وسؤالك يوصل جاهز.', { wa: true });

  const kinds = SHOP_KINDS.filter(k => k[1].test(s)), hay = x => shopNorm(x.n + ' ' + x.c.join(' '));
  const bare = w => w.replace(/^(وال|بال|لل|ال)/, ''), words = s.split(' ').map(bare);
  const dull = /^(ذهب|عيار|غرام|قطعه|سعر|مثقال|شركه|محل|مع|او|و|من)$/, hits = x => new Set(hay(x).split(' ').map(bare).filter(w => w.length > 2 && !dull.test(w) && words.includes(w))).size;

  // معلومات المحل، ويمكن الزبون يسأل عن أكثر من وحدة بسؤال واحد
  const t = [], links = [], karat = has(/عيار|قيراط/);
  const delivery = has(/توصيل|توصل|يوصل|شحن|دليفري|دلفري/), late = has(/يمته|يمتى|شوكت|اي ساعه|يا ساعه/);
  if (delivery) t.push(shop.delivery ? `إي، عدنا ${shop.delivery}.${asksPrice || late ? ' الأجور والوقت يأكدلك ياهم المحل بواتساب.' : ''}` : 'اسألنا بواتساب عن التوصيل لمنطقتك.');
  if (!karat && !delivery && !kinds.length && has(/وين|عنوان|موقعكم|مكانكم|مكان المحل|موقع المحل|لوكيشن|خريطه|اجيكم/) || has(/عنوان|لوكيشن|وين (ال)?محل|وين محلكم|وينكم|مكانكم/)) { t.push(`عنواننا: ${shop.address}.`); links.push({ label: 'افتح الخريطة', href: map, out: 1 }, { label: 'فيديو الوصول للمحل', href: shop.addressReel, out: 1 }) }
  if (has(/دوام|تفتح|فاتح|مفتوح|تسد|تعزل|تغلق/) || late && !delivery) t.push(`دوامنا ${shop.hours}.`);
  if (has(/رقم|ارقام|اتصل|اتصال|تلفون|موبايل|هاتف|تواصل|واتس/)) { t.push('هذه أرقامنا:'); shop.contacts.forEach(c => links.push({ label: `${c.name} ${c.phone}`, href: 'tel:' + c.phone })) }
  if (has(/انست|فيديوهات|بيجكم|البيج|صفحتكم/)) { t.push('صفحاتنا على إنستغرام بيها فيديوهات القطع.'); links.push({ label: 'صفحات إنستغرام', href: `https://www.instagram.com/${shop.instagram}/`, insta: 1 }) }
  if (t.length) return say(t, { links, wa: delivery });

  if (has(/ابيع|تشترون|تشتري|سعر (ال)?شراء|كسر|مستعمل|ذهب قديم/)) return buy ? say([`سعر الشراء اليوم لعيار 21: ${n(buy, 0)} دينار للمثقال، يعني ${n(buy / 5, 0)} للغرام.`, grams ? `${n(grams)} غم حوالي ${n(grams / 5 * buy, 0)} دينار.` : '', 'السعر النهائي بالمحل بعد فحص القطعة ووزنها.'].filter(Boolean), { wa: true }) : say(noPrice, { wa: true });
  const other = s.match(/(?:^| )(24|22|18)(?: |$)/);
  if (other && (karat || asksPrice) && !grams && asksPrice) return say(`السعر المنزل بالموقع لعيار 21 فقط. لعيار ${other[1]} اسألنا بواتساب ونعطيك السعر.`, { wa: true });
  if (has(/اجور|مصنعيه|صياغ/) && !kinds.length) return say(['الأجور تختلف حسب شغل كل موديل، وتنضاف على سعر الذهب.', 'القطع اللي أجورها محددة، سعرها بالموقع يشمل الأجور.'], { links: [guide], wa: true });
  if ((karat || has(/(^| )(875|750)( |$)/)) && !asksPrice && !kinds.length) return say(['العيار يبيّن نسبة الذهب الصافي: عيار 24 حوالي 99.9%، وعيار 21 يعني 87.5%، وعيار 18 يعني 75%.', 'ينختم عادةً على القطعة: 875 لعيار 21، و750 لعيار 18.'], { links: [guide] });
  if (has(/مثقال/) && has(/(كم|جم|شكد) ?(غرام|كرام)|يساوي|غرامات/) && !has(/سعر/)) return say(`المثقال يساوي 5 غرامات.${mith ? ` يعني ${n(mith)} مثقال = ${n(mith * 5)} غم.` : ''}`, { links: [calcLink] });

  // البحث بالقطع
  const top = Math.max(0, ...items.map(hits)), cheap = has(/ارخص|رخيص|اقل سعر/), light = has(/خفيف|اخف|اقل وزن/), under = has(/تحت|اقل من|ما يعبر|لحد|حد/), over = has(/فوق|اكثر من/);
  const browse = has(/قطع|موديل|متوفر|عدكم|عندكم|هديه|عروس|خطوبه|زواج|مهر|جديد|مجوهرات|شنو اكو|ميزاني/) || cheap || light || money > 0 && !has(/مثقال/);
  if (kinds.length || top || browse && !(has(/ذهب/) && asksPrice && !money)) {
    const label = kinds.map(k => k[0]).join(' و');
    let l = items.filter(x => (!kinds.length || kinds.some(k => k[1].test(hay(x)))) && (!top || kinds.length || hits(x) === top));
    if (kinds.length && l.length) { const best = Math.max(...l.map(hits)); if (best > 1) l = l.filter(x => hits(x) === best) }
    const gone = l.filter(x => x.sold); l = l.filter(x => !x.sold); const all = l;
    if (grams) l = l.filter(x => x.w && (under ? x.w <= grams : over ? x.w >= grams : Math.abs(x.w - grams) <= grams * .2));
    if (money) l = l.filter(x => total(x) && (over ? total(x) >= money : total(x) <= money));
    if (cheap) l = l.filter(total).sort((a, b) => total(a) - total(b)); else if (light) l = l.filter(x => x.w).sort((a, b) => a.w - b.w);
    if (l.length) return say([l.length === 1 ? 'لقيت لك هذه القطعة:' : l.length === 2 ? 'لقيت لك قطعتين:' : `لقيت لك ${l.length} ${l.length > 10 ? 'قطعة' : 'قطع'}${l.length > 4 ? '، هذه أول 4' : ''}:`, l.some(total) ? 'الأسعار تقريبية حسب سعر اليوم.' : ''].filter(Boolean), { items: l.slice(0, 4), links: l.length > 4 ? [{ label: 'كل المجوهرات', href: '#jewellery' }] : [], wa: true });
    if (all.length) return say(['ما لقيت بالموقع قطعة بهذا الوزن أو المبلغ. هذه أقرب القطع الموجودة، واسألنا يمكن تكون متوفرة بالمحل:'], { items: all.slice(0, 3), wa: true });
    if (gone.length) return say('هذه القطعة انباعت. راسلنا إذا تريد مثلها.', { items: gone.slice(0, 2), wa: true });
    return say(`حالياً ما منزلين ${label || 'قطع'} بالموقع، ويمكن متوفرة بالمحل. اسألنا بواتساب ونجاوبك.`, { wa: true, links: [{ label: 'كل المجوهرات', href: '#jewellery' }] });
  }
  if (grams && !other) return sell ? say([`${n(grams)} غم = ${n(grams / 5)} مثقال، وسعره اليوم حوالي ${n(grams / 5 * sell, 0)} دينار لعيار 21.`, 'هذا سعر الذهب فقط، بدون أجور الصياغة.'], { links: [calcLink], wa: true }) : say(noPrice, { wa: true });
  if (other && grams) return say(`السعر المنزل بالموقع لعيار 21 فقط. لعيار ${other[1]} اسألنا بواتساب ونعطيك السعر.`, { wa: true });
  if (asksPrice || has(/ذهب|مثقال/)) return sell ? say([`سعر البيع اليوم لعيار 21: ${n(sell, 0)} دينار للمثقال، يعني ${n(sell / 5, 0)} للغرام.`, buy ? `سعر الشراء: ${n(buy, 0)} دينار للمثقال.` : '', 'أجور الصياغة تنضاف حسب الموديل.'].filter(Boolean), { links: [calcLink] }) : say(noPrice, { wa: true });
  if (has(/روبوت|ذكاء|(^| )بوت|منو انت|انت منو|انسان/)) return say('أني مساعد تلقائي، أجاوب من معلومات الموقع. إذا تريد تحچي ويه المحل، اضغط واتساب.', { wa: true });
  if (has(/شكرا|مشكور|تسلم|ممنون|يعطيك العافيه|رحم الله/)) return say('تدلل، بخدمتك.');
  if (has(/^(ال)?سلام|مرحبا|هلو|هلا|صباح|مساء|شلونك|اهلا|هاي/)) return say('وعليكم السلام، أهلاً بيك. شنو تحب تعرف؟');
  return say('ما فهمت سؤالك زين. جرّب تكتبه بشكل ثاني، أو اضغط واتساب والمحل يجاوبك.', { wa: true });
}
if (typeof module !== 'undefined') module.exports = { shopReply };
