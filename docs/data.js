// ===== معلومات المحل: عدّلها من هنا =====
const SHOP = {
  name: 'مدينة النجوم',
  full: 'شركة مدينة النجوم',
  owner: 'محمد علي الصائغ',
  phone: '07832127509',
  whatsapp: '9647832127509',
  instagram: 'b6.vi',
  address: 'النجف الأشرف - السوق الكبير - قيصرية عبد علي ناجي',
  hours: 'من الساعة 11:00 صباحاً إلى 8:30 مساءً',
  delivery: 'توصيل لجميع محافظات العراق', // اكتب '' لإخفائه
  addressReel: 'https://www.instagram.com/reel/DXb583fDNYp/',
  // السعر ينكتب من صفحة صاحب المحل داخل الموقع (#admin) وينحفظ بملف price.json
  priceMaxDays: 2, // إذا صار السعر أقدم من هذا العدد من الأيام يرجع الموقع يكتب "اتصل بنا"
  repo: 'B6vi/Gold', branch: 'main', priceFile: 'docs/price.json'
};

const CATS = ['أطقم', 'أساور', 'قلادات', 'بتوت', 'دوريكا', 'إيطالي', 'إماراتي'];

// ===== القطع =====
// w = الوزن بالغرام (null إذا غير محدد) ، img = اسم الصورة داخل مجلد img ، reel = رمز فيديو إنستغرام
// real: true إذا كانت الصورة صورة القطعة الحقيقية (تختفي عبارة "صورة توضيحية")
const ITEMS = [
  { id: 'set-italian-42', n: 'سيت إيطالي', w: 42, c: ['أطقم', 'إيطالي'], img: 'set.webp', reel: 'DhK9WNWI9He' },
  { id: 'dorica-set-53', n: 'طقم دوريكا', w: 52.95, c: ['أطقم', 'دوريكا', 'إيطالي'], img: 'neck.webp', reel: 'DfSVoyhoDRu' },
  { id: 'three-colors', n: 'ثلاث ألوان إيطالي', w: null, c: ['إيطالي'], img: 'tri.webp', reel: 'Dg-CdUvoVD0' },
  { id: 'dorica-bangle-ring', n: 'سوار ثابت وخاتم دوريكا', w: null, c: ['أساور', 'دوريكا', 'إيطالي'], img: 'cuff.webp', reel: 'DfM3tOiooT-' },
  { id: 'mortaesha', n: 'مرتعشة إماراتي', w: 25.78, c: ['قلادات', 'إماراتي'], img: 'choker.webp', reel: 'DeHKvkao8YL' },
  { id: 'italian-bracelets', n: 'أساور إيطالية', w: null, c: ['أساور', 'إيطالي'], img: 'trio.webp', reel: 'DTAivBkDLjx' },
  { id: 'batut-italian', n: 'بتوت إيطالية', w: null, c: ['بتوت', 'إيطالي'], img: 'band.webp', reel: 'DgIgUQAocYb' },
  { id: 'dorica-monaco', n: 'دوريكا وموناكو', w: 39.74, c: ['دوريكا', 'إيطالي'], img: 'balls.webp', reel: 'DeCzLt8oF30' },
  { id: 'dorica-102', n: 'دوريكا', w: 102.15, c: ['دوريكا', 'إيطالي'], img: null, reel: 'DfR3vacIGBe' },
  { id: 'dorica-50', n: 'دوريكا', w: 49.64, c: ['دوريكا', 'إيطالي'], img: null, reel: 'Dfb36Ljo7w7' },
  { id: 'kursi-jaber', n: 'كرسي جابر إماراتي', w: null, c: ['إماراتي'], img: null, reel: 'DeHM1Ivohs6' },
  { id: 'taj', n: 'تاج إماراتي', w: null, c: ['إماراتي'], img: null, reel: 'DeHONo-oKF8' }
];
